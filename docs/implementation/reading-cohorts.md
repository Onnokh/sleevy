# Reading cohorts and Weekly Recap

Run `bun scripts/reading-cohorts.ts` from `apps/api` with the existing Rybbit API URL, site ID and a read-enabled API key in the environment. The script reads [Rybbit events](https://rybbit.com/docs/api/events/list) with cursor pagination. Only aggregate counts and rates go to stdout. Never commit keys or event exports.

## Baseline

Compare the two consecutive 28-day signup groups in chronological order. Each Account gets seven full days of observation. Today and the seven most recent complete UTC days are excluded from signup eligibility. The denominator is distinct identified Accounts with an account_created event in the group. Missing rates mean there were no eligible signups.

- First save counts a created capture within seven days. Saving an existing item again does not qualify.
- Open counts any item_opened in the first 24 hours after signup. It cannot establish that the person finished reading.
- Return counts login, capture, open, move or Folder creation between hour 24 inclusive and hour 168 exclusive. Passive visits are invisible.
- Two paired clients requires two distinct client_connected values. Only Chrome and Raycast currently pair this way. Two observed clients also counts captures from known clients, grouping the iPhone app and share extension together and public profile captures with web. Reconnecting the same client never counts twice.

## Weekly Recap experiment

The Web Companion shows the Weekly Recap card after onboarding when the loaded Inbox contains unread saves from the previous Monday through Sunday. It is on by default (changed from an opt-in checkbox on 2026-12-23). The close button hides it until next Monday, and the line left in its place offers Undo and Turn off. A Settings switch and a Command Palette action also turn it off or on. Both are Account settings (`weeklyRecap`, `weeklyRecapHiddenWeek` on `/v1/settings`). A browser that still holds "off" from the checkbox sends it to the Account once and removes it. Selection uses lastSavedAt and prioritizes older items. Opening one follows the normal Open Action and the next eligible item can take its place. Only the current list page is considered. No message is sent.

Compare the baseline with cohorts whose signup windows fall fully after rollout. Inspect recapLast28Days for opens and distinct Accounts across all ages using the optional weekly-recap source on item_opened. Record the deployment date before evaluating those 28 days. Turning it off is self-selected, so this measures usage and cannot establish a causal effect or an opt-out rate. Opens from before and after 2026-12-23 are not comparable, because the recap changed from opt-in to on by default.
