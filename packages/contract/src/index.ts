// @sleevy/contract — the canonical wire shape of the Sleevy REST API.
//
// This is the single source of truth for the API contract. The schemas defined
// here are imported by apps/api (which uses them directly in HttpApiEndpoint
// route definitions) and by TypeScript clients (apps/web, apps/chrome-extension,
// and vendored into apps/raycast-plugin), which use them as type-only imports
// to derive plain wire types.
//
// For non-Effect consumers, each Schema.Class exposes a merged namespace with
// an `Encoded` type alias representing the JSON wire shape:
//
//   import type { SavedItemDto } from "@sleevy/contract"
//   const items: SavedItemDto.Encoded[] = await response.json()
//
// IDs cross the wire as plain strings. Dates cross as ISO 8601 strings.

import { Schema } from "effect"

// ─── Enum vocabularies ──────────────────────────────────────────────────────

export const linkTypes = [
  "article",
  "video",
  "website",
  "repository",
  // A short message on a social platform, where the Link Metadata title holds
  // the words themselves rather than a headline for them. A client shows a post
  // as the message it is; see the Post entry in CONTEXT.md.
  "post",
] as const
export const LinkType = Schema.Literals(linkTypes)
export type LinkType = typeof LinkType.Type

export const topics = [
  "ai",
  "tools",
  "typescript",
  "security",
  "design",
  "backend",
  "front-end",
] as const
export const Topic = Schema.Literals(topics)
export type Topic = typeof Topic.Type

export const captureChannels = [
  "chrome-extension",
  "ios-app",
  "ios-share-extension",
  "raycast",
  "web-companion",
  "api",
  "public-profile",
] as const
export const CaptureChannel = Schema.Literals(captureChannels)
export type CaptureChannel = typeof CaptureChannel.Type

export const enrichmentStatuses = ["pending", "enriched", "failed"] as const
export const EnrichmentStatus = Schema.Literals(enrichmentStatuses)
export type EnrichmentStatus = typeof EnrichmentStatus.Type

export const profileVisibilities = ["private", "public"] as const
export const ProfileVisibility = Schema.Literals(profileVisibilities)
export type ProfileVisibility = typeof ProfileVisibility.Type

export const savedItemSorts = ["newest", "oldest", "title", "unread"] as const
export const SavedItemSort = Schema.Literals(savedItemSorts)
export type SavedItemSort = typeof SavedItemSort.Type

// ─── Success DTOs ───────────────────────────────────────────────────────────

export class SavedItemDto extends Schema.Class<SavedItemDto>("SavedItemDto")({
  id: Schema.String,
  originalUrl: Schema.String,
  normalizedUrl: Schema.String,
  host: Schema.String,
  title: Schema.optional(Schema.String),
  description: Schema.optional(Schema.String),
  siteName: Schema.optional(Schema.String),
  faviconUrl: Schema.optional(Schema.String),
  faviconLightUrl: Schema.optional(Schema.String),
  faviconDarkUrl: Schema.optional(Schema.String),
  imageUrl: Schema.optional(Schema.String),
  canonicalUrl: Schema.optional(Schema.String),
  // The Link Author, known for a post and absent for most other Links.
  authorName: Schema.optional(Schema.String),
  authorHandle: Schema.optional(Schema.String),
  authorAvatarUrl: Schema.optional(Schema.String),
  previewSummary: Schema.optional(Schema.String),
  type: LinkType,
  tags: Schema.Array(Topic),
  enrichmentStatus: EnrichmentStatus,
  sourceName: Schema.optional(Schema.String),
  captureChannel: Schema.optional(CaptureChannel),
  folder: Schema.NullOr(Schema.suspend(() => FolderDto)),
  isRead: Schema.Boolean,
  // Whether this Saved Item has a Reader View. The Readable Content itself is
  // never in a list response: it is read through its own request, so a list
  // costs the same whether or not an article was extracted.
  hasReadableContent: Schema.Boolean,
  lastSavedAt: Schema.DateFromString,
  createdAt: Schema.DateFromString,
  updatedAt: Schema.DateFromString,
}) {}
export namespace SavedItemDto {
  export type Encoded = Schema.Codec.Encoded<typeof SavedItemDto>
}

// One Saved Item's Readable Content, for the Reader View.
//
// The Markdown form only. The article HTML is stored so a better conversion can
// be run later without fetching the page again, and serving it would put an
// HTML sanitizer on both clients; leaving it out of this class is what keeps
// that a deliberate future change rather than an accident.
//
// The Original URL travels with it because the Reader View always offers it:
// extraction loses tables, embeds, and figure captions.
export class ReadableContentDto extends Schema.Class<ReadableContentDto>("ReadableContentDto")({
  savedItemId: Schema.String,
  originalUrl: Schema.String,
  title: Schema.optional(Schema.String),
  markdown: Schema.String,
  extractedAt: Schema.DateFromString,
}) {}
export namespace ReadableContentDto {
  export type Encoded = Schema.Codec.Encoded<typeof ReadableContentDto>
}

export class SavedItemsResponse extends Schema.Class<SavedItemsResponse>("SavedItemsResponse")({
  savedItems: Schema.Array(SavedItemDto),
  // The token for the next page, or null on the last one. Optional so a client
  // built against the unpaged response still decodes this one.
  nextCursor: Schema.optional(Schema.NullOr(Schema.String)),
}) {}
export namespace SavedItemsResponse {
  export type Encoded = Schema.Codec.Encoded<typeof SavedItemsResponse>
}

export class FolderDto extends Schema.Class<FolderDto>("FolderDto")({
  id: Schema.String,
  name: Schema.String,
  emoji: Schema.NullOr(Schema.String),
  color: Schema.NullOr(Schema.String),
  // A Published Folder shows every Saved Item inside it on the Public Profile,
  // once Profile Visibility is public. Nothing else publishes a Saved Item.
  isPublished: Schema.Boolean,
}) {}
export namespace FolderDto {
  export type Encoded = Schema.Codec.Encoded<typeof FolderDto>
}

export class FoldersResponse extends Schema.Class<FoldersResponse>("FoldersResponse")({
  folders: Schema.Array(FolderDto),
}) {}
export namespace FoldersResponse {
  export type Encoded = Schema.Codec.Encoded<typeof FoldersResponse>
}

// The private half of a Public Profile: the Handle an Account claimed and the
// Profile Visibility that decides whether that Handle resolves publicly.
export class ProfileDto extends Schema.Class<ProfileDto>("ProfileDto")({
  handle: Schema.String,
  visibility: ProfileVisibility,
  createdAt: Schema.DateFromString,
  updatedAt: Schema.DateFromString,
}) {}
export namespace ProfileDto {
  export type Encoded = Schema.Codec.Encoded<typeof ProfileDto>
}

export class HandleAvailabilityResponse extends Schema.Class<HandleAvailabilityResponse>(
  "HandleAvailabilityResponse",
)({
  handle: Schema.String,
  available: Schema.Boolean,
}) {}
export namespace HandleAvailabilityResponse {
  export type Encoded = Schema.Codec.Encoded<typeof HandleAvailabilityResponse>
}

// The public half of a Public Profile: everything an anonymous visitor may read
// for a Handle. Identity is the Handle alone — no display name, no biography,
// and no avatar. `isIndexable` carries the search-indexing decision as a value
// the API computed, so the web layer renders a robots directive from a boolean
// and owns no part of the rule.
export class PublicProfileDto extends Schema.Class<PublicProfileDto>("PublicProfileDto")({
  handle: Schema.String,
  joinedAt: Schema.DateFromString,
  publicSavedItemCount: Schema.Number,
  isIndexable: Schema.Boolean,
}) {}
export namespace PublicProfileDto {
  export type Encoded = Schema.Codec.Encoded<typeof PublicProfileDto>
}

// One day of Reading Activity: how many first captures the Account made on that
// UTC calendar day. The day crosses the wire as a plain `YYYY-MM-DD` string and
// not as a timestamp, because the bucket is a UTC day for every visitor alike
// and a timestamp would invite a client to re-bucket it in a local timezone.
export class ReadingActivityDay extends Schema.Class<ReadingActivityDay>("ReadingActivityDay")({
  date: Schema.String,
  count: Schema.Number,
}) {}
export namespace ReadingActivityDay {
  export type Encoded = Schema.Codec.Encoded<typeof ReadingActivityDay>
}

// Reading Activity for one Public Profile over a rolling 52 weeks. `from` and
// `to` are the inclusive UTC bounds of that window, so the grid knows which
// cells to draw; `days` carries only the days inside it that have at least one
// save, and a day absent from `days` has none. Counts are first captures only,
// and they include Saved Items the item list withholds — see ADR 0016.
export class ReadingActivityResponse extends Schema.Class<ReadingActivityResponse>(
  "ReadingActivityResponse",
)({
  handle: Schema.String,
  from: Schema.String,
  to: Schema.String,
  days: Schema.Array(ReadingActivityDay),
}) {}
export namespace ReadingActivityResponse {
  export type Encoded = Schema.Codec.Encoded<typeof ReadingActivityResponse>
}

// One published Saved Item, defined as an allow-list instead of a projection of
// SavedItemDto. Only these properties may reach an anonymous visitor: Original
// URL, host, title, favicon variants, image, Link Author, Type, Tags, Preview
// Summary, and the save date. The Folder, the Source name, the Capture Channel,
// the Read State, the Saved Item identifier, and the update timestamps are
// withheld.
// Reusing SavedItemDto is rejected on purpose: the private representation keeps
// growing, and every field added to it later would publish itself by default.
// The contract test asserts this property list exactly, so widening it can only
// happen deliberately.
export class PublicSavedItemDto extends Schema.Class<PublicSavedItemDto>("PublicSavedItemDto")({
  originalUrl: Schema.String,
  host: Schema.String,
  title: Schema.optional(Schema.String),
  faviconUrl: Schema.optional(Schema.String),
  faviconLightUrl: Schema.optional(Schema.String),
  faviconDarkUrl: Schema.optional(Schema.String),
  imageUrl: Schema.optional(Schema.String),
  // The Link Author. A post is written by somebody, and the writer is the first
  // thing a reader needs in order to place it, so these three travel with the
  // published item. The avatar is hotlinked from the platform that serves it,
  // which is why it is a URL here and not a stored image.
  authorName: Schema.optional(Schema.String),
  authorHandle: Schema.optional(Schema.String),
  authorAvatarUrl: Schema.optional(Schema.String),
  type: LinkType,
  tags: Schema.Array(Topic),
  previewSummary: Schema.optional(Schema.String),
  // The Saved Item creation time, not Last Saved At: a Duplicate Save must not
  // reorder a published page.
  savedAt: Schema.DateFromString,
}) {}
export namespace PublicSavedItemDto {
  export type Encoded = Schema.Codec.Encoded<typeof PublicSavedItemDto>
}

// One page of a Public Profile's Saved Items. Pages carry their own number and
// the total, because a Public Profile is addressed by page number rather than by
// cursor: every page must be a real URL a crawler can reach.
export class PublicSavedItemsResponse extends Schema.Class<PublicSavedItemsResponse>(
  "PublicSavedItemsResponse",
)({
  savedItems: Schema.Array(PublicSavedItemDto),
  page: Schema.Number,
  pageSize: Schema.Number,
  totalPages: Schema.Number,
}) {}
export namespace PublicSavedItemsResponse {
  export type Encoded = Schema.Codec.Encoded<typeof PublicSavedItemsResponse>
}

export class PublicSavedItemsQuery extends Schema.Class<PublicSavedItemsQuery>(
  "PublicSavedItemsQuery",
)({
  // Omitted means the first page.
  page: Schema.optional(Schema.FiniteFromString),
}) {}
export namespace PublicSavedItemsQuery {
  export type Encoded = Schema.Codec.Encoded<typeof PublicSavedItemsQuery>
}

// One Public Profile a search engine may be offered. The Handle is the whole
// address — a Public Profile lives at /u/{handle} — and `lastModifiedAt` is when
// that page last changed, which is the creation time of the newest Saved Item it
// publishes. `savedItemPageCount` is how many numbered pages of published Saved
// Items the profile has, so a caller can list `/u/{handle}?page=2` and onward
// as well. A profile that is public but not yet indexable is absent, so a
// caller lists what it finds here and decides nothing itself.
export class IndexableProfileDto extends Schema.Class<IndexableProfileDto>(
  "IndexableProfileDto",
)({
  handle: Schema.String,
  lastModifiedAt: Schema.DateFromString,
  savedItemPageCount: Schema.Number,
}) {}
export namespace IndexableProfileDto {
  export type Encoded = Schema.Codec.Encoded<typeof IndexableProfileDto>
}

// One page of indexable Handles. Paged like the published Saved Items of a
// single Handle, and for the same reason: the caller is a crawler-facing
// document builder that must be able to walk the whole list by number.
export class IndexableProfilesResponse extends Schema.Class<IndexableProfilesResponse>(
  "IndexableProfilesResponse",
)({
  profiles: Schema.Array(IndexableProfileDto),
  page: Schema.Number,
  pageSize: Schema.Number,
  totalPages: Schema.Number,
}) {}
export namespace IndexableProfilesResponse {
  export type Encoded = Schema.Codec.Encoded<typeof IndexableProfilesResponse>
}

export class IndexableProfilesQuery extends Schema.Class<IndexableProfilesQuery>(
  "IndexableProfilesQuery",
)({
  // Omitted means the first page.
  page: Schema.optional(Schema.FiniteFromString),
}) {}
export namespace IndexableProfilesQuery {
  export type Encoded = Schema.Codec.Encoded<typeof IndexableProfilesQuery>
}

export class CaptureCreated extends Schema.Class<CaptureCreated>("CaptureCreated")({
  savedItem: SavedItemDto,
  captureResult: Schema.Literal("created"),
}, { httpApiStatus: 201 }) {}
export namespace CaptureCreated {
  export type Encoded = Schema.Codec.Encoded<typeof CaptureCreated>
}

export class CaptureUpdated extends Schema.Class<CaptureUpdated>("CaptureUpdated")({
  savedItem: SavedItemDto,
  captureResult: Schema.Literal("updated"),
}, { httpApiStatus: 200 }) {}
export namespace CaptureUpdated {
  export type Encoded = Schema.Codec.Encoded<typeof CaptureUpdated>
}

export type CaptureResponseEncoded = CaptureCreated.Encoded | CaptureUpdated.Encoded

export class HealthResponse extends Schema.Class<HealthResponse>("HealthResponse")({
  ok: Schema.Boolean,
}) {}
export namespace HealthResponse {
  export type Encoded = Schema.Codec.Encoded<typeof HealthResponse>
}

// ─── Request payloads ───────────────────────────────────────────────────────

export class CapturePayload extends Schema.Class<CapturePayload>("CapturePayload")({
  url: Schema.String,
  sourceName: Schema.optional(Schema.String),
  captureChannel: Schema.optional(CaptureChannel),
  tags: Schema.optional(Schema.Array(Topic)),
  folderId: Schema.optional(Schema.NullOr(Schema.String)),
}) {}
export namespace CapturePayload {
  export type Encoded = Schema.Codec.Encoded<typeof CapturePayload>
}

export class SavedItemReadStatePayload extends Schema.Class<SavedItemReadStatePayload>(
  "SavedItemReadStatePayload",
)({
  isRead: Schema.Boolean,
}) {}
export namespace SavedItemReadStatePayload {
  export type Encoded = Schema.Codec.Encoded<typeof SavedItemReadStatePayload>
}

// `limit` and `cursor` are what make this list pageable, and both are optional
// so a caller that wants the whole list keeps asking for it exactly as before.
// Sending `limit` opts into a page; `cursor` is the opaque token the previous
// page returned as `nextCursor`, and it is only meaningful against the same
// `sort` and `folder` it was produced under.
// The largest number of URLs one batch may carry. Small enough that a batch
// stays a single request with a predictable cost, large enough that an agent
// clearing a reading list does not have to loop.
export const BATCH_CAPTURE_LIMIT = 50

// A batch of captures, applied one by one.
//
// The batch is deliberately not a transaction: an agent saving twenty links
// wants the nineteen good ones saved even if one URL is malformed, so a failing
// entry is reported in its own result rather than rolling the others back.
export class BatchCapturePayload extends Schema.Class<BatchCapturePayload>("BatchCapturePayload")({
  captures: Schema.Array(CapturePayload).check(
    Schema.isMinLength(1),
    Schema.isMaxLength(BATCH_CAPTURE_LIMIT),
  ),
}) {}
export namespace BatchCapturePayload {
  export type Encoded = Schema.Codec.Encoded<typeof BatchCapturePayload>
}

// One entry's outcome. `index` is the position in the request array, so a
// caller can line results up with what it sent without matching on URL.
export class BatchCaptureResult extends Schema.Class<BatchCaptureResult>("BatchCaptureResult")({
  index: Schema.Number,
  url: Schema.String,
  outcome: Schema.Literals(["created", "updated", "failed"] as const),
  savedItem: Schema.optional(Schema.NullOr(SavedItemDto)),
  // Present only when `outcome` is "failed", carrying the same `code` and
  // `message` the single-capture endpoint would have answered with.
  code: Schema.optional(Schema.String),
  message: Schema.optional(Schema.String),
}) {}
export namespace BatchCaptureResult {
  export type Encoded = Schema.Codec.Encoded<typeof BatchCaptureResult>
}

export class BatchCaptureResponse extends Schema.Class<BatchCaptureResponse>("BatchCaptureResponse")({
  results: Schema.Array(BatchCaptureResult),
  created: Schema.Number,
  updated: Schema.Number,
  failed: Schema.Number,
}) {}
export namespace BatchCaptureResponse {
  export type Encoded = Schema.Codec.Encoded<typeof BatchCaptureResponse>
}

// The most a Local Library import may carry in one request. A reader's Local
// Library can be larger than one request; the client sends it in parts, and the
// import is idempotent by Normalized URL and Folder name, so a part sent twice
// does no harm.
export const LOCAL_LIBRARY_IMPORT_ITEM_LIMIT = 500
export const LOCAL_LIBRARY_IMPORT_FOLDER_LIMIT = 50

// One Folder of a Local Library. It is matched to a Folder of the Account by
// name, case-insensitively, and created when the Account has none by that name.
export class LocalLibraryFolderPayload extends Schema.Class<LocalLibraryFolderPayload>(
  "LocalLibraryFolderPayload",
)({
  name: Schema.String,
  emoji: Schema.NullOr(Schema.String),
  color: Schema.NullOr(Schema.String),
}) {}
export namespace LocalLibraryFolderPayload {
  export type Encoded = Schema.Codec.Encoded<typeof LocalLibraryFolderPayload>
}

// One Saved Item of a Local Library, with what the device enriched it with.
// The server keeps these fields as sent and does not enrich the item again.
export class LocalLibraryItemPayload extends Schema.Class<LocalLibraryItemPayload>(
  "LocalLibraryItemPayload",
)({
  url: Schema.String,
  title: Schema.NullOr(Schema.String),
  description: Schema.NullOr(Schema.String),
  siteName: Schema.NullOr(Schema.String),
  faviconUrl: Schema.NullOr(Schema.String),
  previewSummary: Schema.NullOr(Schema.String),
  // Free strings, so a client with a Tag this server does not know still
  // imports. Tags outside the closed vocabulary are dropped on import.
  tags: Schema.Array(Schema.String),
  isRead: Schema.Boolean,
  savedAt: Schema.DateFromString.check(Schema.isDateValid()),
  // The name of a Folder in this request or of a Folder the Account has.
  folderName: Schema.NullOr(Schema.String),
}) {}
export namespace LocalLibraryItemPayload {
  export type Encoded = Schema.Codec.Encoded<typeof LocalLibraryItemPayload>
}

export class LocalLibraryImportPayload extends Schema.Class<LocalLibraryImportPayload>(
  "LocalLibraryImportPayload",
)({
  folders: Schema.Array(LocalLibraryFolderPayload).check(
    Schema.isMaxLength(LOCAL_LIBRARY_IMPORT_FOLDER_LIMIT),
  ),
  items: Schema.Array(LocalLibraryItemPayload).check(
    Schema.isMaxLength(LOCAL_LIBRARY_IMPORT_ITEM_LIMIT),
  ),
}) {}
export namespace LocalLibraryImportPayload {
  export type Encoded = Schema.Codec.Encoded<typeof LocalLibraryImportPayload>
}

// One Saved Item per imported item, in request order.
export class LocalLibraryImportResponse extends Schema.Class<LocalLibraryImportResponse>(
  "LocalLibraryImportResponse",
)({
  savedItems: Schema.Array(SavedItemDto),
}) {}
export namespace LocalLibraryImportResponse {
  export type Encoded = Schema.Codec.Encoded<typeof LocalLibraryImportResponse>
}

export class SavedItemsQuery extends Schema.Class<SavedItemsQuery>("SavedItemsQuery")({
  sort: Schema.optional(SavedItemSort),
  folder: Schema.optional(Schema.String),
  limit: Schema.optional(Schema.FiniteFromString),
  cursor: Schema.optional(Schema.String),
}) {}
export namespace SavedItemsQuery {
  export type Encoded = Schema.Codec.Encoded<typeof SavedItemsQuery>
}

export class FolderNamePayload extends Schema.Class<FolderNamePayload>("FolderNamePayload")({
  name: Schema.String,
  emoji: Schema.optional(Schema.NullOr(Schema.String)),
  color: Schema.optional(Schema.NullOr(Schema.String)),
}) {}
export namespace FolderNamePayload {
  export type Encoded = Schema.Codec.Encoded<typeof FolderNamePayload>
}

// The Folder update payload. A Folder is a resource with fields, so it takes a
// widened PATCH instead of one endpoint per field. Every field is optional, so
// a name-only caller keeps working unchanged and an omitted field is left as it
// is. Creating a Folder keeps FolderNamePayload, where a name is required.
export class FolderUpdatePayload extends Schema.Class<FolderUpdatePayload>("FolderUpdatePayload")({
  name: Schema.optional(Schema.String),
  emoji: Schema.optional(Schema.NullOr(Schema.String)),
  color: Schema.optional(Schema.NullOr(Schema.String)),
  isPublished: Schema.optional(Schema.Boolean),
}) {}
export namespace FolderUpdatePayload {
  export type Encoded = Schema.Codec.Encoded<typeof FolderUpdatePayload>
}

export class FolderAssignmentPayload extends Schema.Class<FolderAssignmentPayload>("FolderAssignmentPayload")({
  folderId: Schema.NullOr(Schema.String),
}) {}
export namespace FolderAssignmentPayload {
  export type Encoded = Schema.Codec.Encoded<typeof FolderAssignmentPayload>
}

export class HandlePayload extends Schema.Class<HandlePayload>("HandlePayload")({
  handle: Schema.String,
}) {}
export namespace HandlePayload {
  export type Encoded = Schema.Codec.Encoded<typeof HandlePayload>
}

export class ProfileVisibilityPayload extends Schema.Class<ProfileVisibilityPayload>(
  "ProfileVisibilityPayload",
)({
  visibility: ProfileVisibility,
}) {}
export namespace ProfileVisibilityPayload {
  export type Encoded = Schema.Codec.Encoded<typeof ProfileVisibilityPayload>
}

// What one Account has done with the Web Companion's first-run help: the
// Getting Started Card and the iPhone Card. Kept on the Account, so putting a
// card away on one computer puts it away on every other one too. Every flag
// starts false and records only that the thing happened.
export class OnboardingDto extends Schema.Class<OnboardingDto>("OnboardingDto")({
  gettingStartedDismissed: Schema.Boolean,
  commandPaletteOpened: Schema.Boolean,
  iphoneHandOffSeen: Schema.Boolean,
  iphoneCardDismissed: Schema.Boolean,
}) {}
export namespace OnboardingDto {
  export type Encoded = Schema.Codec.Encoded<typeof OnboardingDto>
}

// A change to some of those flags. A flag that is left out keeps its value.
export class OnboardingPayload extends Schema.Class<OnboardingPayload>("OnboardingPayload")({
  gettingStartedDismissed: Schema.optional(Schema.Boolean),
  commandPaletteOpened: Schema.optional(Schema.Boolean),
  iphoneHandOffSeen: Schema.optional(Schema.Boolean),
  iphoneCardDismissed: Schema.optional(Schema.Boolean),
}) {}
export namespace OnboardingPayload {
  export type Encoded = Schema.Codec.Encoded<typeof OnboardingPayload>
}

// The Account settings that follow the person to every device. Auto-Filing
// puts a new Saved Item that arrives without a Folder into the one existing
// Folder that clearly fits it, and leaves it unfiled when none does. It never
// creates a Folder. On for new Accounts.
//
// The Weekly Recap resurfaces the oldest unread saves from the previous local
// calendar week above the Inbox. It is on unless the person turns it off.
// `weeklyRecapHiddenWeek` is the Monday (a local `YYYY-MM-DD` date) of the one
// week it is hidden for; the client compares it with the Monday of its own
// week, because only the client knows the person's time zone.
export const WeekKey = Schema.String.check(Schema.isPattern(/^\d{4}-\d{2}-\d{2}$/))

export class AccountSettingsDto extends Schema.Class<AccountSettingsDto>("AccountSettingsDto")({
  autoFiling: Schema.Boolean,
  weeklyRecap: Schema.Boolean,
  weeklyRecapHiddenWeek: Schema.NullOr(WeekKey),
}) {}
export namespace AccountSettingsDto {
  export type Encoded = Schema.Codec.Encoded<typeof AccountSettingsDto>
}

// A change to some of those settings. A setting that is left out keeps its value.
export class AccountSettingsPayload extends Schema.Class<AccountSettingsPayload>("AccountSettingsPayload")({
  autoFiling: Schema.optional(Schema.Boolean),
  weeklyRecap: Schema.optional(Schema.Boolean),
  weeklyRecapHiddenWeek: Schema.optional(Schema.NullOr(WeekKey)),
}) {}
export namespace AccountSettingsPayload {
  export type Encoded = Schema.Codec.Encoded<typeof AccountSettingsPayload>
}

// Organize: every unfiled Saved Item, sorted into the Account's Folders and
// into new Folders proposed in the style of those. It runs in the background in
// batches and ends in a plan; the plan changes nothing until the person applies
// the part they keep.

// A Folder that Organize proposes and that does not exist yet. `key` only ties
// the moves to it inside one plan.
export class OrganizeNewFolder extends Schema.Class<OrganizeNewFolder>("OrganizeNewFolder")({
  key: Schema.String,
  name: Schema.String,
  emoji: Schema.NullOr(Schema.String),
  color: Schema.NullOr(Schema.String),
}) {}
export namespace OrganizeNewFolder {
  export type Encoded = Schema.Codec.Encoded<typeof OrganizeNewFolder>
}

// One unfiled Saved Item and where it goes: an existing Folder (`folderId`) or
// a proposed one (`newFolderKey`). Exactly one of the two is set.
export class OrganizeMove extends Schema.Class<OrganizeMove>("OrganizeMove")({
  savedItemId: Schema.String,
  title: Schema.NullOr(Schema.String),
  url: Schema.String,
  folderId: Schema.NullOr(Schema.String),
  newFolderKey: Schema.NullOr(Schema.String),
}) {}
export namespace OrganizeMove {
  export type Encoded = Schema.Codec.Encoded<typeof OrganizeMove>
}

export class OrganizePlanDto extends Schema.Class<OrganizePlanDto>("OrganizePlanDto")({
  newFolders: Schema.Array(OrganizeNewFolder),
  moves: Schema.Array(OrganizeMove),
  // How many unfiled Saved Items the run looked at. A Saved Item it looked at
  // without a move fits no Folder, existing or proposed.
  considered: Schema.Number,
}) {}
export namespace OrganizePlanDto {
  export type Encoded = Schema.Codec.Encoded<typeof OrganizePlanDto>
}

// The Account's Organize run. `idle` when there is none. While `running`,
// `phase` and `done`/`total` give the progress: first new Folders are proposed
// batch by batch, then every Saved Item is filed. `plan` is set once `ready`.
export class OrganizeRunDto extends Schema.Class<OrganizeRunDto>("OrganizeRunDto")({
  status: Schema.Literals(["idle", "running", "ready", "failed"]),
  phase: Schema.NullOr(Schema.Literals(["proposing", "filing"])),
  done: Schema.Number,
  total: Schema.Number,
  plan: Schema.NullOr(OrganizePlanDto),
}) {}
export namespace OrganizeRunDto {
  export type Encoded = Schema.Codec.Encoded<typeof OrganizeRunDto>
}

export class OrganizeApplyMove extends Schema.Class<OrganizeApplyMove>("OrganizeApplyMove")({
  savedItemId: Schema.String,
  folderId: Schema.NullOr(Schema.String),
  newFolderKey: Schema.NullOr(Schema.String),
}) {}
export namespace OrganizeApplyMove {
  export type Encoded = Schema.Codec.Encoded<typeof OrganizeApplyMove>
}

// The part of a plan the person kept. A new Folder is only made when at least
// one kept move goes into it.
export class OrganizeApplyPayload extends Schema.Class<OrganizeApplyPayload>("OrganizeApplyPayload")({
  newFolders: Schema.Array(OrganizeNewFolder),
  moves: Schema.Array(OrganizeApplyMove),
}) {}
export namespace OrganizeApplyPayload {
  export type Encoded = Schema.Codec.Encoded<typeof OrganizeApplyPayload>
}

export class OrganizeResultDto extends Schema.Class<OrganizeResultDto>("OrganizeResultDto")({
  filed: Schema.Number,
  foldersCreated: Schema.Number,
}) {}
export namespace OrganizeResultDto {
  export type Encoded = Schema.Codec.Encoded<typeof OrganizeResultDto>
}

export class OrganizeUnavailableError extends Schema.ErrorClass<OrganizeUnavailableError>("OrganizeUnavailableError")({
  _tag: Schema.tag("OrganizeUnavailableError"),
  message: Schema.String,
}, { httpApiStatus: 503 }) {}
export namespace OrganizeUnavailableError {
  export type Encoded = Schema.Codec.Encoded<typeof OrganizeUnavailableError>
}

export class HandleAvailabilityQuery extends Schema.Class<HandleAvailabilityQuery>(
  "HandleAvailabilityQuery",
)({
  handle: Schema.String,
}) {}
export namespace HandleAvailabilityQuery {
  export type Encoded = Schema.Codec.Encoded<typeof HandleAvailabilityQuery>
}

// Bulk-reassigns a set of saved items to a source (found or created by name).
// Used by the sidebar's "Move items to" action, which merges one source group
// into another. The client sends the exact item IDs because source "groups" are
// derived client-side (from sourceName or a synthetic capture-channel label).
export class SourceAssignmentPayload extends Schema.Class<SourceAssignmentPayload>("SourceAssignmentPayload")({
  itemIds: Schema.Array(Schema.String),
  sourceName: Schema.String,
}) {}
export namespace SourceAssignmentPayload {
  export type Encoded = Schema.Codec.Encoded<typeof SourceAssignmentPayload>
}

// ─── Error shapes ───────────────────────────────────────────────────────────

export class Unauthorized extends Schema.ErrorClass<Unauthorized>("Unauthorized")({
  _tag: Schema.tag("Unauthorized"),
  message: Schema.String,
}, { httpApiStatus: 401 }) {}
export namespace Unauthorized {
  export type Encoded = Schema.Codec.Encoded<typeof Unauthorized>
}

export class RateLimitExceeded extends Schema.ErrorClass<RateLimitExceeded>("RateLimitExceeded")({
  _tag: Schema.tag("RateLimitExceeded"),
  message: Schema.String,
}, { httpApiStatus: 429 }) {}
export namespace RateLimitExceeded {
  export type Encoded = Schema.Codec.Encoded<typeof RateLimitExceeded>
}

export class InvalidUrlError extends Schema.ErrorClass<InvalidUrlError>("InvalidUrlError")({
  _tag: Schema.tag("InvalidUrlError"),
  message: Schema.String,
  url: Schema.String,
}, { httpApiStatus: 400 }) {}
export namespace InvalidUrlError {
  export type Encoded = Schema.Codec.Encoded<typeof InvalidUrlError>
}

export class SavedItemNotFoundError extends Schema.ErrorClass<SavedItemNotFoundError>(
  "SavedItemNotFoundError",
)({
  _tag: Schema.tag("SavedItemNotFoundError"),
  message: Schema.String,
  savedItemId: Schema.String,
}, { httpApiStatus: 404 }) {}
export namespace SavedItemNotFoundError {
  export type Encoded = Schema.Codec.Encoded<typeof SavedItemNotFoundError>
}

export class InvalidFolderNameError extends Schema.ErrorClass<InvalidFolderNameError>("InvalidFolderNameError")({
  _tag: Schema.tag("InvalidFolderNameError"),
  message: Schema.String,
}, { httpApiStatus: 400 }) {}
export namespace InvalidFolderNameError {
  export type Encoded = Schema.Codec.Encoded<typeof InvalidFolderNameError>
}

export class FolderNotFoundError extends Schema.ErrorClass<FolderNotFoundError>("FolderNotFoundError")({
  _tag: Schema.tag("FolderNotFoundError"),
  message: Schema.String,
  folderId: Schema.String,
}, { httpApiStatus: 404 }) {}
export namespace FolderNotFoundError {
  export type Encoded = Schema.Codec.Encoded<typeof FolderNotFoundError>
}

export class FolderNameConflictError extends Schema.ErrorClass<FolderNameConflictError>("FolderNameConflictError")({
  _tag: Schema.tag("FolderNameConflictError"),
  message: Schema.String,
}, { httpApiStatus: 409 }) {}
export namespace FolderNameConflictError {
  export type Encoded = Schema.Codec.Encoded<typeof FolderNameConflictError>
}

export class InvalidHandleError extends Schema.ErrorClass<InvalidHandleError>("InvalidHandleError")({
  _tag: Schema.tag("InvalidHandleError"),
  message: Schema.String,
}, { httpApiStatus: 400 }) {}
export namespace InvalidHandleError {
  export type Encoded = Schema.Codec.Encoded<typeof InvalidHandleError>
}

export class HandleConflictError extends Schema.ErrorClass<HandleConflictError>("HandleConflictError")({
  _tag: Schema.tag("HandleConflictError"),
  message: Schema.String,
}, { httpApiStatus: 409 }) {}
export namespace HandleConflictError {
  export type Encoded = Schema.Codec.Encoded<typeof HandleConflictError>
}

export class ProfileNotFoundError extends Schema.ErrorClass<ProfileNotFoundError>("ProfileNotFoundError")({
  _tag: Schema.tag("ProfileNotFoundError"),
  message: Schema.String,
}, { httpApiStatus: 404 }) {}
export namespace ProfileNotFoundError {
  export type Encoded = Schema.Codec.Encoded<typeof ProfileNotFoundError>
}

// The single not-found answer of the public group. An unknown Handle and a
// Handle whose Profile Visibility is private both get this exact response, so
// the API never discloses which Handles exist. It carries no Handle field for
// the same reason: the body must not vary with the request.
export class PublicProfileNotFoundError extends Schema.ErrorClass<PublicProfileNotFoundError>(
  "PublicProfileNotFoundError",
)({
  _tag: Schema.tag("PublicProfileNotFoundError"),
  message: Schema.String,
}, { httpApiStatus: 404 }) {}
export namespace PublicProfileNotFoundError {
  export type Encoded = Schema.Codec.Encoded<typeof PublicProfileNotFoundError>
}

export type ApiErrorEncoded =
  | Unauthorized.Encoded
  | RateLimitExceeded.Encoded
  | InvalidUrlError.Encoded
  | SavedItemNotFoundError.Encoded
  | InvalidFolderNameError.Encoded
  | FolderNotFoundError.Encoded
  | FolderNameConflictError.Encoded
  | InvalidHandleError.Encoded
  | HandleConflictError.Encoded
  | ProfileNotFoundError.Encoded
  | PublicProfileNotFoundError.Encoded
