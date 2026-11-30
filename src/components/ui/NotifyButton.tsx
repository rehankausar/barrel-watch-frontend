import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Bell, BellRing, Loader2 } from 'lucide-react'
import { apiService } from '../../services/apiService'
import {
  ALERT_CHANGED_EVENT,
  getPushToken,
  readStoredAlert,
  writeStoredAlert,
  type StoredAlert,
} from '../../services/push'
import { isLanguage } from '../../i18n/languages'

interface NotifyButtonProps {
  countryCode: string
  product: string
  /** Required by the API even for update alerts — clamped to its 10–300 range. */
  barrelPrice: number
}

/**
 * One-tap replacement for the old Alerts screen: subscribes the device to
 * "official price changed" pushes for the country/product currently on screen.
 * Works on Android/iOS (native FCM) and web; see services/push.ts. Firebase is
 * imported lazily so a visitor who never taps this never pays for the SDK, and
 * is never prompted for notification permission.
 */
export const NotifyButton = ({ countryCode, product, barrelPrice }: NotifyButtonProps) => {
  const { t, i18n } = useTranslation()
  const [alert, setAlert] = useState<StoredAlert | null>(readStoredAlert)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(null), 3500)
    return () => clearTimeout(timer)
  }, [message])

  // Token rotation can re-register the alert in the background (services/push.ts).
  useEffect(() => {
    const sync = () => setAlert(readStoredAlert())
    window.addEventListener(ALERT_CHANGED_EVENT, sync)
    return () => window.removeEventListener(ALERT_CHANGED_EVENT, sync)
  }, [])

  const handleClick = async () => {
    if (busy) return
    setBusy(true)
    try {
      if (alert) {
        await apiService.deleteAlert(alert.id, alert.delete_token)
        writeStoredAlert(null)
        setAlert(null)
        setMessage(t('notify.off'))
        return
      }

      const result = await getPushToken({ prompt: true })
      if (result.status !== 'ok') {
        setMessage(t(result.status === 'denied' ? 'notify.denied' : 'notify.unavailable'))
        return
      }
      const token = result.token

      const { alert: created, delete_token } = await apiService.createAlert({
        fcm_token: token,
        barrel_threshold: Math.min(300, Math.max(10, Number(barrelPrice.toFixed(2)) || 100)),
        product,
        country_code: countryCode,
        alert_type: 'ogra_update',
        locale: i18n.language,
      })
      const stored: StoredAlert = {
        id: (created as { id: number }).id,
        delete_token,
        product,
        country_code: countryCode,
        fcm_token: token,
        locale: isLanguage(i18n.language) ? i18n.language : 'en',
      }
      writeStoredAlert(stored)
      setAlert(stored)
      setMessage(t('notify.on'))
    } catch {
      setMessage(t('notify.error'))
    } finally {
      setBusy(false)
    }
  }

  const Icon = busy ? Loader2 : alert ? BellRing : Bell

  return (
    <>
      <button
        onClick={handleClick}
        aria-label={alert ? t('notify.turn_off') : t('notify.turn_on')}
        aria-pressed={!!alert}
        className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
          alert ? 'bg-red-600 text-white' : 'bg-white/10 text-slate-200 active:bg-white/20'
        }`}
      >
        <Icon className={`w-4 h-4 ${busy ? 'animate-spin' : ''}`} />
      </button>

      {message && (
        <div className="fixed inset-x-0 bottom-6 z-50 flex justify-center px-6 pointer-events-none">
          <p className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium px-3.5 py-2.5 rounded-xl shadow-soft-lg max-w-xs text-center">
            {message}
          </p>
        </div>
      )}
    </>
  )
}
