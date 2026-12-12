import { createFileRoute } from "@tanstack/react-router"

import { appStoreUrl } from "../../components/marketing/store-links"
import { ArticlePage } from "../../pages/article-page"

const title = "5 Best Read-It-Later Apps in 2026"
const description = "Compare Sleevy, Instapaper, Readwise Reader, Safari Reading List and wallabag by price, reading habits and where you save links."
const url = "https://sleevy.app/articles/best-read-it-later-apps"
const updated = "2026-12-12"

export const Route = createFileRoute("/_marketing/articles_/best-read-it-later-apps")({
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
      schema={{ url, datePublished: "2026-09-09" }}
      eyebrow="Read later"
      title={title}
      description={description}
      updatedAt={{ dateTime: updated, label: "Updated December 12, 2026" }}
      primaryAction={{ href: appStoreUrl, label: "Get Sleevy for iPhone" }}
      secondaryAction={{ href: "/ios-app", label: "How to save from iPhone", openInNewTab: false }}
      callout={{
        title: "What do you want to do on your next train ride?",
        body: "For a few pages saved in Safari, use Reading List. For a newsletter and a PDF with notes to review, try Reader. For an article you left open in Chrome at work, try Sleevy.",
      }}
      comparison={{
        title: "Five ways to get back to a saved article",
        note: "We build Sleevy. This comparison draws on the product guides linked below. Prices are in US dollars.",
        columns: ["App", "Choose it for", "Cost and trade-off"],
        rows: [
          { label: "Safari Reading List", values: ["Reading saved pages offline on Apple devices", "Included with Safari. Set up offline saving before you leave Wi-Fi."] },
          { label: "Sleevy", values: ["One Inbox for links from Chrome, iPhone, Raycast and scripts", "Free to start. Cross-device access needs an account. Some pages open on the original site."] },
          { label: "Instapaper", values: ["A quiet article reader with an optional permanent archive", "Free tier. Full-text search and permanent copies require Premium at $5.99 a month."] },
          { label: "Readwise Reader", values: ["Highlighting PDFs, articles and newsletters together", "Reader alone costs $7.99 a month billed annually. Check the bundle if you also want highlight review."] },
          { label: "wallabag", values: ["Keeping a reading archive on your own server", "Free to self-host. You maintain the server and backups, or pay for hosting."] },
        ],
      }}
      sections={[
        {
          title: "For the commute",
          paragraphs: [
            "If you already browse in Safari on both devices, add a page to Reading List and save it offline. Open it in airplane mode before your trip. That quick check matters more than the length of a feature list.",
            "If you read long articles and often remember just one phrase months later, compare Instapaper’s Premium search with the cost of keeping a permanent article archive yourself in wallabag.",
          ],
        },
        {
          title: "For a pile of research",
          paragraphs: [
            "Choose Reader if the work continues after you finish reading. A highlight in a PDF and a paragraph from a newsletter can live in the same research workflow. If you already pay for Readwise, check whether your plan includes Reader.",
            "Choose wallabag if deciding where the extracted articles live matters most. Before importing a large collection, make a backup and practice restoring it.",
          ],
        },
        {
          title: "For a desktop full of open tabs",
          paragraphs: [
            "Sleevy lets you save a page from Chrome and open it on iPhone. The preview helps you decide which link deserves the next ten minutes. Open an article to read it in Reader View when available. It stays in Inbox and Library after you open it.",
            "For a fair trial, save the same three links in two apps. Include a long article, a page from a site you sign in to and a video. Tomorrow, find each one on the device where you actually read. Check whether the sign-in still works and whether you can find the article again after opening it.",
          ],
        },
      ]}
      questions={[
        { question: "Which read-it-later app should I try first for free?", answer: "If you use Safari throughout the day, start with Reading List. For a dedicated article reader, try Instapaper. For Chrome and iPhone together, try Sleevy." },
        { question: "Which app can I use without a hosted account?", answer: "You can keep a local Reading List in Safari. To manage your own server and login, consider wallabag." },
        { question: "Will a saved link survive if the page disappears?", answer: "A link alone cannot guarantee that. Instapaper Premium offers permanent copies. If you need a specific page, check the saved text and images before relying on the copy." },
      ]}
      relatedLinks={[
        { href: "/articles/best-bookmark-manager-chrome", label: "Compare Chrome bookmark managers", openInNewTab: false },
        { href: "/articles/safari-reading-list", label: "Set up Safari Reading List", openInNewTab: false },
        { href: "/pocket-alternative", label: "Moving from Pocket", openInNewTab: false },
        { href: "https://www.instapaper.com/premium", label: "Instapaper plans" },
        { href: "https://readwise.io/pricing", label: "Readwise plans" },
        { href: "https://wallabag.org/self-hosting/", label: "Hosting wallabag" },
        { href: "https://support.apple.com/guide/iphone/iph1a4721132/ios", label: "Apple’s Reading List guide" },
      ]}
      closing={{ title: "Read your next save on iPhone", body: "Start with one article you have open right now." }}
    />
  ),
})
