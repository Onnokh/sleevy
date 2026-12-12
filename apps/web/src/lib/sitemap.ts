// The sitemap Sleevy serves at /sitemap.xml, which robots.txt names.
//
// It used to be a static file in public/, which cannot list Public Profiles:
// those come and go as Accounts turn Profile Visibility on and off, and the API
// decides which of them a search engine may be offered. So the document is built
// per request, and the twenty marketing and documentation URLs that were in the
// file are folded into it as data below rather than served from a second
// document.
//
// Folded into one document rather than split behind a sitemap index: twenty
// fixed URLs plus every indexable Public Profile stays far inside the 50,000
// URLs one sitemap file may hold, so an index would name two children that both
// fit in one file, and every crawler would fetch three documents instead of one.

export const SITE_ORIGIN = "https://sleevy.app"

// A sitemap file holds at most 50,000 URLs. The fixed entries take their share
// of that ceiling, and Public Profiles fill what is left.
const SITEMAP_URL_LIMIT = 50_000

export type SitemapUrl = {
  readonly loc: string
  // A W3C date. The fixed entries carry a day; a Public Profile carries the day
  // its newest published Saved Item was saved.
  readonly lastmod: string
  readonly changefreq?: string
  readonly priority?: string
}

// The URLs that do not depend on any Account. These were the contents of the
// former public/sitemap.xml, moved here unchanged so the document that replaces
// it cannot lose them, and so they are still served when the API is unreachable.
export const staticSitemapUrls: ReadonlyArray<SitemapUrl> = [
  { loc: `${SITE_ORIGIN}/`, lastmod: "2026-07-17", changefreq: "weekly", priority: "1.0" },
  { loc: `${SITE_ORIGIN}/docs`, lastmod: "2026-12-12", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/docs/overview`, lastmod: "2026-08-25" },
  { loc: `${SITE_ORIGIN}/docs/getting-started`, lastmod: "2026-07-18", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/docs/concepts`, lastmod: "2026-07-18" },
  { loc: `${SITE_ORIGIN}/docs/authentication`, lastmod: "2026-07-18" },
  { loc: `${SITE_ORIGIN}/docs/errors`, lastmod: "2026-07-18" },
  { loc: `${SITE_ORIGIN}/docs/rate-limits`, lastmod: "2026-07-18" },
  { loc: `${SITE_ORIGIN}/docs/api-reference`, lastmod: "2026-07-18" },
  { loc: `${SITE_ORIGIN}/docs/mcp`, lastmod: "2026-12-12", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/docs/mcp-workflows`, lastmod: "2026-12-12", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/docs/guides`, lastmod: "2026-07-18", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/docs/reliability`, lastmod: "2026-08-25", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/docs/versioning`, lastmod: "2026-08-25", changefreq: "monthly", priority: "0.6" },
  { loc: `${SITE_ORIGIN}/about`, lastmod: "2026-08-25", changefreq: "yearly", priority: "0.6" },
  { loc: `${SITE_ORIGIN}/contact`, lastmod: "2026-08-25", changefreq: "yearly", priority: "0.6" },
  { loc: `${SITE_ORIGIN}/privacy`, lastmod: "2026-07-16", changefreq: "yearly", priority: "0.5" },
  { loc: `${SITE_ORIGIN}/support`, lastmod: "2026-07-16", changefreq: "monthly", priority: "0.6" },
  { loc: `${SITE_ORIGIN}/raycast`, lastmod: "2026-07-16", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/chrome-extension`, lastmod: "2026-07-16", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/ios-app`, lastmod: "2026-07-16", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/web-companion`, lastmod: "2026-07-16", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/pocket-alternative`, lastmod: "2026-07-17", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/safari-bookmark-manager`, lastmod: "2026-09-09", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/articles`, lastmod: "2026-07-17", changefreq: "weekly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/articles/save-links-with-raycast`, lastmod: "2026-07-17", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/articles/read-later-app-chrome-iphone`, lastmod: "2026-07-17", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/articles/bookmark-manager-for-developers`, lastmod: "2026-07-17", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/articles/how-to-organize-too-many-open-tabs`, lastmod: "2026-08-11", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/articles/best-read-it-later-apps`, lastmod: "2026-12-12", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/articles/best-bookmark-manager-chrome`, lastmod: "2026-12-12", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/articles/safari-reading-list`, lastmod: "2026-12-12", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/articles/where-are-my-bookmarks`, lastmod: "2026-09-11", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/articles/export-import-bookmarks`, lastmod: "2026-09-11", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/articles/how-to-organize-bookmarks-chrome`, lastmod: "2026-09-11", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/articles/chrome-bookmarks-bar`, lastmod: "2026-09-11", changefreq: "monthly", priority: "0.8" },
]

// The documentation pages the fixed list does not name yet, as sitemap entries.
// The docs source adds one API Reference page for each OpenAPI operation, so
// these come and go with the API Contract. They take the `lastmod` of the API
// Reference index, which changes when the generated reference does.
export const docsSitemapUrls = (docsPaths: ReadonlyArray<string>): ReadonlyArray<SitemapUrl> => {
  const listed = new Set(staticSitemapUrls.map((url) => url.loc))
  const apiReference = staticSitemapUrls.find((url) => url.loc === `${SITE_ORIGIN}/docs/api-reference`)
  const lastmod = apiReference?.lastmod ?? staticSitemapUrls[0].lastmod
  return [...new Set(docsPaths)]
    .map((path) => `${SITE_ORIGIN}${path}`)
    .filter((loc) => !listed.has(loc))
    .sort()
    .map((loc) => ({ loc, lastmod }))
}

// A Handle is 3 to 30 characters of a-z, 0-9, `-`, and `_`, so no Public Profile
// URL can carry a character XML has to escape. Escaping anyway costs nothing and
// keeps one malformed entry from breaking the whole document.
const escapeXml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")

// The day part of an ISO timestamp, which is the `lastmod` format sitemaps use
// for a page whose exact time of day tells a crawler nothing.
export const sitemapDay = (isoTimestamp: string) => isoTimestamp.slice(0, 10)

// Every numbered page of the Public Profile of one Handle, as sitemap entries:
// `/u/{handle}` for page 1 and `/u/{handle}?page={n}` after it, the same
// addresses the pages name as their canonical URL. `lastmod` is when the
// profile last changed, which the API reports as the creation time of the
// newest Saved Item it publishes; a new save moves every later item one place
// down, so every page changed at that moment.
//
// `savedItemPageCount` is optional so that a web server deployed before the API
// that reports it still lists page 1.
export const profileSitemapUrls = (profile: {
  readonly handle: string
  readonly lastModifiedAt: string
  readonly savedItemPageCount?: number | undefined
}): ReadonlyArray<SitemapUrl> => {
  const pages = Math.max(1, Math.trunc(profile.savedItemPageCount ?? 1))
  const lastmod = sitemapDay(profile.lastModifiedAt)
  const base = `${SITE_ORIGIN}/u/${profile.handle}`

  return Array.from({ length: pages }, (_, index) => ({
    loc: index === 0 ? base : `${base}?page=${index + 1}`,
    lastmod,
    // A Public Profile changes whenever its Account saves something.
    changefreq: "weekly",
    // Below every marketing page: these are pages Sleevy hosts, not pages
    // Sleevy wrote. A later page holds older saves, so it ranks below page 1.
    priority: index === 0 ? "0.5" : "0.3",
  }))
}

const renderUrl = (url: SitemapUrl) =>
  [
    "  <url>",
    `    <loc>${escapeXml(url.loc)}</loc>`,
    `    <lastmod>${escapeXml(url.lastmod)}</lastmod>`,
    ...(url.changefreq ? [`    <changefreq>${escapeXml(url.changefreq)}</changefreq>`] : []),
    ...(url.priority ? [`    <priority>${escapeXml(url.priority)}</priority>`] : []),
    "  </url>",
  ].join("\n")

export const renderSitemap = (urls: ReadonlyArray<SitemapUrl>) =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.slice(0, SITEMAP_URL_LIMIT).map(renderUrl),
    "</urlset>",
    "",
  ].join("\n")
