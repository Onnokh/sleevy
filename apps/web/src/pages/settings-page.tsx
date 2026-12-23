import { useState } from "react"

import { AccountPanel, DeleteAccountControl } from "../components/account/account"
import { ApiKeysPanel } from "../components/api-keys/api-keys"
import { AutoFilingPanel } from "../components/auto-filing/auto-filing-setting"
import { ConnectedAppsPanel } from "../components/connected-apps/connected-apps"
import { PublicProfilePanel } from "../components/public-profile/public-profile"
import { ReaderViewPanel } from "../components/reader-view/reader-view-setting"
import { SourceNamePanel } from "../components/source-name/source-name"
import { PageTitleBar } from "../components/ui/page-title-bar/page-title-bar"
import { WeeklyRecapPanel } from "../components/weekly-recap/weekly-recap-setting"

/// Settings wears the Library's chrome rather than a hero of its own: the same
/// flush page header, the same collapsing title, and a column of cards where
/// the Library keeps its Folder cards and Saved Item rows.
export function SettingsPage() {
  const [titleEl, setTitleEl] = useState<HTMLHeadingElement | null>(null)

  return (
    <>
      <PageTitleBar title="Settings" watch={titleEl} />

      <div className="page-header">
        <div className="page-heading">
          <h1 className="page-title" ref={setTitleEl}>Settings</h1>
          <p className="page-subtitle">Make Sleevy yours, everywhere you save.</p>
        </div>
      </div>

      <div className="page-sections">
        <section className="settings-section">
          <div className="section-header">
            <div>
              <h2 className="section-title">Account</h2>
              <p className="section-description">The identity your saves belong to</p>
            </div>
          </div>
          <AccountPanel />
        </section>
        <ReaderViewPanel />
        <WeeklyRecapPanel />
        <AutoFilingPanel />
        <SourceNamePanel />
        <PublicProfilePanel />
        <ConnectedAppsPanel />
        <ApiKeysPanel />
      </div>

      <div className="settings-delete-account">
        <DeleteAccountControl />
      </div>
    </>
  )
}
