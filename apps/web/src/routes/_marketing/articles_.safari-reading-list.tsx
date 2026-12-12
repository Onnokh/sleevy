import { createFileRoute } from "@tanstack/react-router"
import { ArrowRight, BookOpen, CircleEllipsis, Glasses, PanelLeft, Plus, PanelsTopLeft } from "lucide-react"
import styles from "./-reading-list-directions.module.scss"

import { appStoreUrl } from "../../components/marketing/store-links"
import { ArticlePage } from "../../pages/article-page"

const title = "Where Is Reading List in Safari? Find It on iPhone and Mac"
const description = "On iOS 27, open a new tab and tap Reading List on the start page. On iOS 26, tap More, then Bookmarks, then Reading List. On Mac, open the Safari sidebar and click Reading List."
const url = "https://sleevy.app/articles/safari-reading-list"
const updated = "2026-12-12"

function ReadingListDirections() {
  return (
    <figure className={styles.directions} aria-label="Safari toolbar paths">
      {([
        { device: "iOS 27 · Compact", steps: [[PanelsTopLeft, "Tabs"], [Plus, "New tab"], [Glasses, "Reading List"]] },
        { device: "iOS 26 · Compact", steps: [[CircleEllipsis, "More"], [BookOpen, "Bookmarks"], [Glasses, "Reading List"]] },
        { device: "iPhone · Top or Bottom", steps: [[BookOpen, "Bookmarks"], [Glasses, "Reading List"]] },
        { device: "Mac", steps: [[PanelLeft, "Sidebar"], [Glasses, "Reading List"]] },
      ] as const).map(({ device, steps }) => (
        <div key={device}>
          <strong>{device}</strong>
          <ol>
            {steps.map(([Icon, label], index) => (
              <li key={label}>
                {index > 0 && <ArrowRight size={14} aria-hidden />}
                <span><Icon size={24} aria-hidden />{label}</span>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </figure>
  )
}

export const Route = createFileRoute("/_marketing/articles_/safari-reading-list")({
  head: () => ({
    meta: [
      { title: title + " | Sleevy" },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "article" },
      { property: "og:url", content: url },
      { property: "article:modified_time", content: updated },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: url }],
  }),
  component: () => (
    <ArticlePage
      schema={{ url, datePublished: "2026-09-11" }}
      eyebrow="Safari guide"
      title={title}
      description={description}
      updatedAt={{ dateTime: updated, label: "Updated December 12, 2026" }}
      primaryAction={{ href: appStoreUrl, label: "Get Sleevy for iPhone" }}
      secondaryAction={{ href: "/ios-app", label: "How to save from iPhone", openInNewTab: false }}
      callout={{
        title: "No More button on iPhone?",
        body: "If your toolbar shows an open book, tap it to open Bookmarks directly. Choose the glasses icon to see the full Reading List.",
      }}
      illustration={<ReadingListDirections />}
      sections={[
        {
          title: "Find Reading List on iPhone",
          paragraphs: [
            "In Safari’s Compact layout on iOS 27, tap Tabs, then the plus button. Select Reading List on the start page. On iOS 26, tap the three dots, then Bookmarks. In the Top or Bottom layout, tap the book icon in the toolbar.",
            "In Bookmarks, the recent items at the top can include favorites and bookmarks too. Tap the glasses icon to open Reading List. Swipe left on a page to delete it.",
          ],
        },
        {
          title: "Open Reading List on Mac",
          paragraphs: [
            "Click the sidebar button at the top left of Safari, then click Reading List. If you’re looking at a folder of bookmarks, go back to the main sidebar first.",
            "To add the current page, click Share and choose Add to Reading List. To save a link on the page without opening it, hold Shift while clicking the link.",
          ],
        },
        {
          title: "Save a page for offline reading",
          paragraphs: [
            "In the Compact layout, open Page Menu on iOS 27 or More on iOS 26, then tap Share. If Share is visible in the toolbar, tap it directly. Choose Add to Reading List. You can also touch and hold a link and choose Add to Reading List.",
            "For automatic downloads, open Settings on iPhone, choose Apps, then Safari. Under Reading List, turn on Automatically Save Offline. On Mac, Control-click the page in Reading List and choose Save Offline.",
            "Before a flight, disconnect briefly and open the saved page. A video or an interactive map may still need a connection.",
          ],
        },
        {
          title: "When you use Chrome at work",
          paragraphs: [
            "If you want the same list in Safari on iPhone and Mac, check that both use the same Apple Account with Safari enabled in iCloud. If you switch to Chrome on another computer, you can instead share a page to Sleevy on iPhone and open it from the web Library.",
          ],
        },
      ]}
      questions={[
        { question: "Why do I see bookmarks instead of Reading List?", answer: "In the Compact layout on iOS 27, open a new tab and use Reading List on the start page. In layouts with Bookmarks, open that panel. Select the glasses icon. On Mac, select Reading List in the main sidebar." },
        { question: "How do I remove a page?", answer: "On iPhone, swipe left on the entry. On Mac, Control-click the entry and choose Delete." },
        { question: "Does Safari automatically download every page?", answer: "Check Automatically Save Offline in Safari settings. Seeing a title in the list does not guarantee that the page is available offline." },
      ]}
      relatedLinks={[
        { href: "https://support.apple.com/guide/iphone/iph1a4721132/ios", label: "Apple’s iPhone instructions" },
        { href: "https://support.apple.com/guide/safari/sfri35905/mac", label: "Apple’s Mac instructions" },
        { href: "/articles/best-read-it-later-apps", label: "Compare read-it-later apps", openInNewTab: false },
        { href: "/articles/read-later-app-chrome-iphone", label: "Save across Chrome and iPhone", openInNewTab: false },
        { href: "/safari-bookmark-manager", label: "Organize Safari links", openInNewTab: false },
      ]}
      closing={{ title: "Reading across browsers?", body: "Share a page to Sleevy on iPhone and open it on the web." }}
    />
  ),
})
