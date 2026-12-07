import { Layer } from "effect";

import { Analytics } from "../modules/analytics/Analytics.js";
import { AutoFiling } from "../modules/auto-filing/AutoFiling.js";
import { Organizer } from "../modules/organize/Organizer.js";
import { AuthHandler } from "../modules/auth/AuthHandler.js";
import { BetterAuth } from "../modules/auth/BetterAuth.js";
import { CaptureService } from "../modules/capture/CaptureService.js";
import { ConnectCodeRepository } from "../modules/connect/ConnectCodeRepository.js";
import { LinkContentRepository } from "../modules/content/LinkContentRepository.js";
import { EnrichmentWorkflow } from "../modules/enrichment/EnrichmentWorkflow.js";
import { FolderRepository } from "../modules/folders/FolderRepository.js";
import { IdempotencyStore } from "../modules/idempotency/IdempotencyStore.js";
import { LocalLibraryImport } from "../modules/local-library/LocalLibraryImport.js";
import { ImageRecheck } from "../modules/metadata/ImageRecheck.js";
import { McpTools } from "../modules/mcp/McpTools.js";
import { OnboardingRepository } from "../modules/onboarding/OnboardingRepository.js";
import { ProfileRepository } from "../modules/profiles/ProfileRepository.js";
import { PublicProfileCachePurger } from "../modules/profiles/PublicProfileCachePurger.js";
import { PublicProfileRepository } from "../modules/profiles/PublicProfileRepository.js";
import { AnonymousRateLimiter } from "../modules/rate-limit/AnonymousRateLimiter.js";
import { ApiKeyRateLimiter } from "../modules/rate-limit/ApiKeyRateLimiter.js";
import { BearerRateLimiter } from "../modules/rate-limit/BearerRateLimiter.js";
import { ConnectAuthorizeRateLimiter } from "../modules/rate-limit/ConnectAuthorizeRateLimiter.js";
import { ConnectExchangeRateLimiter } from "../modules/rate-limit/ConnectExchangeRateLimiter.js";
import { PublicProfileRateLimiter } from "../modules/rate-limit/PublicProfileRateLimiter.js";
import { AccountSettingsRepository } from "../modules/settings/AccountSettingsRepository.js";
import { SavedItemRepository } from "../modules/saved-items/SavedItemRepository.js";
import { ContentPassageWorker } from "../modules/search/ContentPassageWorker.js";
import { HybridSearch } from "../modules/search/HybridSearch.js";
import { AppConfig } from "./Config.js";

// Each service exposes a self-contained `defaultLayer` that provides its own
// dependencies, so this root is an order-independent merge — adding or
// reordering services never breaks wiring. Shared dependencies (AppConfig,
// PostgresClient/SharedPool) are memoized by layer identity within the single
// runtime build, so exactly one instance of each is created and reused across
// every service that depends on it.
//
// Only services consumed outside their own dependents are listed here; internal
// dependencies (PostgresClient, SavedItemIntake, CaptureServiceStore, the
// fetchers, etc.) stay encapsulated inside the `defaultLayer`s above.
export const appLayer = Layer.mergeAll(
  AppConfig.layer,
  Analytics.defaultLayer,
  AnonymousRateLimiter.defaultLayer,
  ApiKeyRateLimiter.defaultLayer,
  AuthHandler.defaultLayer,
  AutoFiling.defaultLayer,
  Organizer.defaultLayer,
  AccountSettingsRepository.defaultLayer,
  BearerRateLimiter.defaultLayer,
  BetterAuth.defaultLayer,
  CaptureService.defaultLayer,
  ConnectAuthorizeRateLimiter.defaultLayer,
  ConnectCodeRepository.defaultLayer,
  ConnectExchangeRateLimiter.defaultLayer,
  EnrichmentWorkflow.defaultLayer,
  LinkContentRepository.defaultLayer,
  FolderRepository.defaultLayer,
  IdempotencyStore.defaultLayer,
  LocalLibraryImport.defaultLayer,
  ImageRecheck.defaultLayer,
  McpTools.defaultLayer,
  OnboardingRepository.defaultLayer,
  ProfileRepository.defaultLayer,
  PublicProfileCachePurger.defaultLayer,
  PublicProfileRateLimiter.defaultLayer,
  PublicProfileRepository.defaultLayer,
  SavedItemRepository.defaultLayer,
  ContentPassageWorker.defaultLayer,
  HybridSearch.defaultLayer,
);
