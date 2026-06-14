import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Bell, Trash2, AlertCircle } from 'lucide-react'
import { useAppStore } from '../hooks/useAppStore'
import { useCountries } from '../hooks/useQueries'
import { apiService } from '../services/apiService'
import { Product } from '../types'

interface LocalAlert {
  id: number
  barrel_threshold: number
  product: string
  country_code: string
  alert_type: string
}

const FCM_TOKEN_KEY = 'barrelwatch_fcm_token'

export const AlertsScreen = () => {
  const { t } = useTranslation()
  const { currentCountry, selectedProduct, language } = useAppStore()
  const { data: countries } = useCountries()

  const [threshold, setThreshold] = useState<number | null>(null)
  const [alertType, setAlertType] = useState<'barrel_drop' | 'ogra_update'>('barrel_drop')
  const [alerts, setAlerts] = useState<LocalAlert[]>([])
  const [fcmToken, setFcmToken] = useState<string | null>(null)
  const [fcmError, setFcmError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const isRTL = language === 'ur'

  // Initialize FCM token on mount
  useEffect(() => {
    const stored = localStorage.getItem(FCM_TOKEN_KEY)
    if (stored) {
      setFcmToken(stored)
      return
    }
    // Request FCM token (requires Firebase to be configured)
    const initFCM = async () => {
      try {
        const { initializeApp } = await import('firebase/app')
        const { getMessaging, getToken } = await import('firebase/messaging')
        const firebaseConfig = JSON.parse(import.meta.env.VITE_FIREBASE_CONFIG || '{}')
        if (!firebaseConfig.apiKey) {
          setFcmError('Firebase not configured — push notifications disabled')
          return
        }
        const app = initializeApp(firebaseConfig)
        const messaging = getMessaging(app)
        const token = await getToken(messaging, {
          vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
        })
        localStorage.setItem(FCM_TOKEN_KEY, token)
        setFcmToken(token)
      } catch (e: any) {
        setFcmError('Notifications permission denied or not available')
      }
    }
    initFCM()
  }, [])

  const handleCreate = async () => {
    if (!threshold || !currentCountry) return
    setSaving(true)
    try {
      const token = fcmToken ?? `demo_token_${Date.now()}`
      const alert = await apiService.createAlert({
        fcm_token: token,
        barrel_threshold: threshold,
        product: selectedProduct,
        country_code: currentCountry.code,
        alert_type: alertType,
      })
      setAlerts((prev) => [...prev, {
        id: alert.id,
        barrel_threshold: threshold,
        product: selectedProduct,
        country_code: currentCountry.code,
        alert_type: alertType,
      }])
      setThreshold(null)
    } catch (e) {
      console.error('Failed to create alert', e)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await apiService.deleteAlert(id)
      setAlerts((prev) => prev.filter((a) => a.id !== id))
    } catch (e) {
      console.error('Failed to delete alert', e)
    }
  }

  return (
    <div className={`pb-24 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6">
        <h1 className="text-3xl font-bold">Price Alerts</h1>
        <p className="text-slate-400 text-sm mt-1">Get notified when price thresholds are crossed</p>
      </div>

      <div className="p-4 space-y-4">
        {fcmError && (
          <div className="bg-yellow-50 dark:bg-yellow-950 border-l-4 border-yellow-500 p-3 rounded-r-lg flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
            <p className="text-yellow-800 dark:text-yellow-200 text-xs">{fcmError}</p>
          </div>
        )}

        {/* FR-28: Set barrel threshold */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 space-y-3">
          <label className="block text-slate-600 dark:text-slate-400 text-sm font-medium">
            Barrel Price Threshold (USD)
          </label>
          <input type="number" placeholder="e.g. 70" step="0.5" min="10" max="300"
            value={threshold ?? ''}
            onChange={(e) => setThreshold(e.target.value ? parseFloat(e.target.value) : null)}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm min-h-[44px]"
          />
          <div className="flex gap-2">
            <button onClick={() => setAlertType('barrel_drop')}
              className={`flex-1 py-2 rounded-lg text-sm font-medium min-h-[44px] ${alertType === 'barrel_drop' ? 'bg-red-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-white'}`}>
              Barrel Drop
            </button>
            <button onClick={() => setAlertType('ogra_update')}
              className={`flex-1 py-2 rounded-lg text-sm font-medium min-h-[44px] ${alertType === 'ogra_update' ? 'bg-red-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-white'}`}>
              OGRA Update
            </button>
          </div>
          <button onClick={handleCreate} disabled={!threshold || saving}
            className="w-full py-3 bg-red-600 text-white rounded-lg font-medium min-h-[44px] hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed">
            {saving ? 'Saving...' : 'Create Alert'}
          </button>
        </div>

        {/* Alert list */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <h2 className="font-bold text-slate-900 dark:text-white mb-3 text-sm">Active Alerts</h2>
          {alerts.length === 0 ? (
            <p className="text-slate-400 text-center py-6 text-sm">No alerts set. Add one above.</p>
          ) : (
            <div className="space-y-2">
              {alerts.map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-red-600" />
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {alert.product} @ ${alert.barrel_threshold}
                      </p>
                      <p className="text-xs text-slate-400">{alert.country_code} · {alert.alert_type}</p>
                    </div>
                  </div>
                  <button onClick={() => handleDelete(alert.id)}
                    className="text-red-600 hover:text-red-700 p-2 min-h-[44px] min-w-[44px] flex items-center justify-center">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {fcmToken && (
          <p className="text-xs text-center text-slate-400">
            Notifications active · Token: ...{fcmToken.slice(-8)}
          </p>
        )}
      </div>
    </div>
  )
}
