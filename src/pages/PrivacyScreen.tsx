import { useTranslation } from 'react-i18next'
import { useAppStore } from '../hooks/useAppStore'
import { isRtlLanguage } from '../i18n/languages'
import { ScreenHeader } from '../components/ui/ScreenHeader'

const LAST_UPDATED = 'July 2026'

export const PrivacyScreen = () => {
  const { t } = useTranslation()
  const { language } = useAppStore()
  const isRTL = isRtlLanguage(language)

  return (
    <div className={`pb-24 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <ScreenHeader
        title="Privacy Policy"
        subtitle={`Last updated: ${LAST_UPDATED}`}
        backTo="/"
        backLabel={t('common.back')}
      />

      <div className="p-4 space-y-4 max-w-2xl">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-soft">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">What BarrelWatch collects</h2>
          <div className="text-slate-700 dark:text-slate-300 space-y-3 text-sm">
            <p>
              BarrelWatch does not require an account, and does not collect your name, email address, or any
              other personally identifying information.
            </p>
            <p>The only data BarrelWatch stores about you is tied to the optional Price Alerts feature:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>
                A Firebase Cloud Messaging (FCM) push token — a device-level identifier used only to deliver
                the alert you asked for, if you enable notifications.
              </li>
              <li>
                The alert itself: the barrel-price threshold or update type you chose, the product, and the
                country — nothing else.
              </li>
            </ul>
            <p>
              If you never turn on notifications, no data is ever sent from your device to BarrelWatch's
              servers. Prices and the cost breakdown are read-only and work without any data collection.
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-soft">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">What stays on your device</h2>
          <div className="text-slate-700 dark:text-slate-300 space-y-3 text-sm">
            <p>
              Your language, theme, currency display, and selected country are stored only in your browser's
              or app's local storage. They are never transmitted to BarrelWatch's servers.
            </p>
            <p>
              The alert deletion key (used to let you remove an alert you created) is also stored locally on
              your device only — BarrelWatch has no login system that could recover it if lost.
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-soft">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">How alert data is used</h2>
          <p className="text-slate-700 dark:text-slate-300 text-sm">
            Your FCM token and alert thresholds are used solely to send you the push notification you
            configured — a barrel-price drop or a new official price update. They are never sold, shared with
            advertisers, or used for any purpose beyond delivering that notification. Deleting an alert removes
            the associated data.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-soft">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Third parties</h2>
          <p className="text-slate-700 dark:text-slate-300 text-sm">
            Push delivery is handled by Google Firebase Cloud Messaging, which receives only the push token and
            notification content described above, under Google's own privacy terms.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-soft">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Your choices</h2>
          <p className="text-slate-700 dark:text-slate-300 text-sm">
            You can deny or revoke notification permission at any time in your device or browser settings, and
            turn notifications off with the bell button on the main screen — both stop further data use
            immediately.
          </p>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-6 shadow-soft text-sm text-slate-600 dark:text-slate-300">
          <p>Questions about this policy can be sent to the contact address listed on the BarrelWatch app store listing.</p>
        </div>
      </div>
    </div>
  )
}
