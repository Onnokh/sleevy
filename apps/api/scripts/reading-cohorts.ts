// Run from apps/api with bun scripts/reading-cohorts.ts. Never persist raw events.
const day = 86_400_000

type Row = {
  timestamp: string
  type: string
  identified_user_id?: string
  event_name: string
  properties?: string
}

export function report(rows: Row[], end: number) {
  const groups = new Map<string, { at: number; name: string; client?: string }[]>()
  const recapReaders = new Set<string>()
  let recapOpens = 0
  for (const row of rows) {
    if (row.type !== "custom_event") continue
    const id = row.identified_user_id
    if (!id) {
      if (row.event_name === "account_created") throw Error("Missing identified account on signup")
      continue
    }
    const at = Date.parse(row.timestamp.replace(" ", "T").replace(/(\d{2}:\d{2}:\d{2}(?:\.\d+)?)$/, "$1Z"))
    if (!Number.isFinite(at)) throw Error("Invalid event time")
    if (at >= end) continue
    const events = groups.get(id) ?? []
    const properties = JSON.parse(row.properties || "{}") ?? {}
    if (at >= end - 28 * day && row.event_name === "item_opened" && properties.source === "weekly-recap") {
      recapReaders.add(id)
      recapOpens++
    }
    const capture = row.event_name === "capture"
    const channel = capture ? properties.channel : undefined
    const client = row.event_name === "client_connected" ? properties.client
      : channel === "ios-share-extension" ? "ios-app"
      : channel === "public-profile" ? "web-companion"
      : ["ios-app", "web-companion", "chrome-extension", "raycast"].includes(channel) ? channel : undefined
    events.push({ at, name: capture && properties.result !== "created" ? "resave" : row.event_name, client })
    groups.set(id, events)
  }

  // Compare two complete 28-day signup cohorts, allowing seven days for every account.
  const cohorts = [35, 7].map(lag => {
    const until = end - lag * day
    const from = until - 28 * day
    let accounts = 0, saved = 0, opened = 0, returned = 0, connected = 0, multiClient = 0
    for (const events of groups.values()) {
      events.sort((a, b) => a.at - b.at)
      const signup = events.find(e => e.name === "account_created")?.at
      if (signup === undefined || signup < from || signup >= until) continue
      accounts++
      const week = events.filter(e => e.at >= signup && e.at < signup + 7 * day)
      if (week.some(e => e.name === "capture")) saved++
      if (week.some(e => e.name === "item_opened" && e.at < signup + day)) opened++
      if (week.some(e => e.at >= signup + day && ["login", "item_opened", "capture", "resave", "item_moved", "folder_created"].includes(e.name))) returned++
      if (new Set(week.map(e => e.client).filter(Boolean)).size >= 2) multiClient++
      const clients = week.filter(e => e.name === "client_connected" && e.client).map(e => e.client)
      if (new Set(clients).size >= 2) connected++
    }
    const metric = (count: number) => ({ count, percent: accounts ? +(100 * count / accounts).toFixed(1) : null })
    return {
      from: new Date(from).toISOString(), untilExclusive: new Date(until).toISOString(), accounts,
      firstSave7d: metric(saved), opened24h: metric(opened),
      returned24hTo7d: metric(returned), twoPairedClients7d: metric(connected), twoObservedClients7d: metric(multiClient),
    }
  })
  return { cohorts, recapLast28Days: { opens: recapOpens, accounts: recapReaders.size } }
}

export async function fetchEvents(base: string, site: string, key: string, end: number) {
  const url = new URL("/api/sites/" + encodeURIComponent(site) + "/events", base)
  const date = (ms: number) => new Date(ms).toISOString().slice(0, 10)
  url.search = new URLSearchParams({
    start_date: date(end - 64 * day), end_date: date(end), page_size: "100", time_zone: "UTC",
  }).toString()
  const rows: Row[] = []
  const seen = new Set<string>()
  while (true) {
    const response = await fetch(url, {
      headers: { authorization: "Bearer " + key }, redirect: "error", signal: AbortSignal.timeout(15000),
    })
    if (!response.ok) throw Error("Rybbit events request failed with status " + response.status)
    const page = await response.json() as { data: Row[]; cursor: { hasMore: boolean; oldestCursor?: string } }
    if (typeof page.cursor?.hasMore !== "boolean") throw Error("Expected cursor pagination from Rybbit")
    rows.push(...page.data.filter(row => row.type === "custom_event"))
    if (!page.cursor.hasMore) return rows
    const cursor = page.cursor.oldestCursor
    if (!cursor || seen.has(cursor)) throw Error("Incomplete Rybbit pagination")
    seen.add(cursor)
    url.searchParams.set("before_cursor", cursor)
  }
}

if (import.meta.main) {
  const { RYBBIT_API_URL, RYBBIT_SITE_ID, RYBBIT_API_KEY } = process.env
  if (!RYBBIT_API_URL || !RYBBIT_SITE_ID || !RYBBIT_API_KEY) {
    throw Error("Set RYBBIT_API_URL, RYBBIT_SITE_ID and a read-enabled RYBBIT_API_KEY")
  }
  const end = Math.floor(Date.now() / day) * day
  const rows = await fetchEvents(RYBBIT_API_URL, RYBBIT_SITE_ID, RYBBIT_API_KEY, end)
  console.log(JSON.stringify(report(rows, end), null, 2))
}
