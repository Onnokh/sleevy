import { authClient } from "../../auth"
import { useWeeklyRecapPreference } from "../../sleevy/weekly-recap"
import { Switch } from "../ui/switch/switch"

/**
 * The Weekly Recap, on by default, so the switch is the way to turn it off.
 * Turning it on again also shows it this week if it was hidden.
 */
export function WeeklyRecapPanel() {
  const accountId = authClient.useSession().data?.user.id
  const recap = useWeeklyRecapPreference(accountId)

  return (
    <section className="settings-section">
      <div className="section-header">
        <h2 className="section-title">Recents</h2>
        <p className="section-description">Applies to Sleevy on the web, on every computer.</p>
      </div>

      {recap.isLoaded ? (
        <Switch
          label="Show a weekly recap"
          description="The three oldest saves from last week that you have not read, at the top of Recents."
          checked={recap.enabled}
          onChange={(checked) => {
            recap.setEnabled(checked)
            if (checked && recap.hiddenWeek) recap.showAgain()
          }}
        />
      ) : null}
    </section>
  )
}
