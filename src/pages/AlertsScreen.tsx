import { useState, useEffect } from 'react'
import { Bell, Trash2, AlertCircle } from 'lucide-react'
import { useAppStore } from '../hooks/useAppStore'
import { apiService } from '../services/apiService'
import { ScreenHeader } from '../components/ui/ScreenHeader'

interface LocalAlert {
  id: number
  barrel_threshold: number
  product: string
  country_code: string
  alert_type: string
  delete_token: string
}

const FCM_TOKEN_KEY = 'barrelwatch_fcm_token'
const ALERTS_KEY = 'barrelwatch_alerts'

export const AlertsScreen = () => {
  const { currentCountry, selectedProduct, language } = useAppStore()

  const [threshold, setThreshold] = useState<number | null>(null)
  const [alertType, setAlertType] = useState<'barrel_drop' | 'ogra_update'>('barrel_drop')
  const [alerts, setAlerts] = useState<LocalAlert[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(ALERTS_KEY) ?? '[]')
    } catch {
      return []
    }
  })
  const [fcmToken, setFcmToken] = useState<string | null>(null)
  const [fcmError, setFcmError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const isRTL = language === 'ur'

  // Persist alerts list to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts))
  }, [alerts])

  // Initialize FCM token on mount
  useEffect(() => {
    const stored = localStorage.getItem(FCM_TOKEN_KEY)
    if (stored) {
      setFcmToken(stored)
      return
    }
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
      } catch {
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
      const { alert, delete_token } = await apiService.createAlert({
        fcm_token: token,
        barrel_threshold: threshold,
        product: selectedProduct,
        country_code: currentCountry.code,
        alert_type: alertType,
      })
      setAlerts((prev) => [
        ...prev,
        {
          id: (alert as any).id,
          barrel_threshold: threshold,
          product: selectedProduct,
          country_code: currentCountry.code,
          alert_type: alertType,
          delete_token,
        },
      ])
      setThreshold(null)
    } catch (e) {
      console.error('Failed to create alert', e)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number, deleteToken: string) => {
    try {
      await apiService.deleteAlert(id, deleteToken)
      setAlerts((prev) => prev.filter((a) => a.id !== id))
    } catch (e) {
      console.error('Failed to delete alert', e)
    }
  }

  return (
    <div className={`pb-24 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <ScreenHeader title="Price Alerts" subtitle="Get notified when price thresholds are crossed" />

      <div className="p-4 space-y-4">
        {fcmError && (
          <div className="bg-yellow-50 dark:bg-yellow-950 border-l-4 border-yellow-500 p-3 rounded-r-lg flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
            <p className="text-yellow-800 dark:text-yellow-200 text-xs">{fcmError}</p>
          </div>
        )}

        {/* FR-28: Set barrel threshold */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-soft space-y-3">
          <label className="block text-slate-600 dark:text-slate-400 text-sm font-medium">
            Barrel Price Threshold (USD)
          </label>
          <input type="number" placeholder="e.g. 70" step="0.5" min="10" max="300"
            value={threshold ?? ''}
            onChange={(e) => setThreshold(e.target.value ? parseFloat(e.target.value) : null)}
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm min-h-[44px]"
          />
          <div className="flex gap-2">
            <button onClick={() => setAlertType('barrel_drop')}
              className={`flex-1 py-2 rounded-xl text-sm font-medium min-h-[44px] transition-all ${alertType === 'barrel_drop' ? 'bg-red-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-white'}`}>
              Barrel Drop
            </button>
            <button onClick={() => setAlertType('ogra_update')}
              className={`flex-1 py-2 rounded-xl text-sm font-medium min-h-[44px] transition-all ${alertType === 'ogra_update' ? 'bg-red-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-white'}`}>
              OGRA Update
            </button>
          </div>
          <button onClick={handleCreate} disabled={!threshold || saving}
            className="w-full py-3 bg-red-600 text-white rounded-xl font-medium min-h-[44px] hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
            {saving ? 'Saving...' : 'Create Alert'}
          </button>
        </div>

        {/* Alert list */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-soft">
          <h2 className="font-bold text-slate-900 dark:text-white mb-3 text-sm">Active Alerts</h2>
          {alerts.length === 0 ? (
            <p className="text-slate-400 text-center py-6 text-sm">No alerts set. Add one above.</p>
          ) : (
            <div className="space-y-2">
              {alerts.map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950 flex items-center justify-center flex-shrink-0">
                      <Bell className="w-4 h-4 text-red-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {alert.product} @ ${alert.barrel_threshold}
                      </p>
                      <p className="text-xs text-slate-400">{alert.country_code} · {alert.alert_type}</p>
                    </div>
                  </div>
                  <button onClick={() => handleDelete(alert.id, alert.delete_token)}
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
