import { Capacitor } from '@capacitor/core'
import type { FirebaseMessagingPlugin } from '@capacitor-firebase/messaging'
import { apiService } from './apiService'
import { storedLanguage, type Language } from '../i18n/languages'

/**
 * Push notifications for every platform BarrelWatch ships on:
 * - Android/iOS (Capacitor): native FCM via @capacitor-firebase/messaging,
 *   which returns a real FCM token on iOS too (not a raw APNs token).
 * - Web/PWA: the same plugin's web implementation on top of the Firebase JS SDK
 *   and the build-generated firebase-messaging-sw.js.
 *
 * Everything is imported lazily so a visitor who never taps the bell never
 * downloads Firebase and is never asked for notification permission.
 */

const ALERTS_KEY = 'barrelwatch_alerts'
const LEGACY_TOKEN_KEY = 'barrelwatch_fcm_token'
export const ALERT_CHANGED_EVENT = 'barrelwatch:alert-changed'

const isNative = Capacitor.isNativePlatform()

const ANDROID_CHANNEL_ID = 'price_updates'
const CHANNEL_NAMES: Record<Language, string> = {
  en: 'Price updates',
  roman: 'Rate updates',
  ur: 'ریٹ اپڈیٹس',
}

export interface StoredAlert {
  id: number
  delete_token: string
  product: string
  country_code: string
  /** Token the alert was registered with — compared on launch to catch FCM token rotation. */
  fcm_token?: string
  /** Language the server writes this alert's pushes in. */
  locale?: Language
}

export interface PushMessage {
  title?: string
  body?: string
  data: Record<string, unknown>
}

// ── Stored subscription ─────────────────────────────────────────────────────

export const readStoredAlert = (): StoredAlert | null => {
  try {
    const list = JSON.parse(localStorage.getItem(ALERTS_KEY) ?? '[]')
    return Array.isArray(list) && list.length > 0 ? list[0] : null
  } catch {
    return null
  }
}

export const writeStoredAlert = (alert: StoredAlert | null) => {
  localStorage.setItem(ALERTS_KEY, JSON.stringify(alert ? [alert] : []))
  localStorage.removeItem(LEGACY_TOKEN_KEY)
  window.dispatchEvent(new Event(ALERT_CHANGED_EVENT))
}

// ── Firebase Messaging ──────────────────────────────────────────────────────

// The plugin is wrapped, never resolved directly: a Capacitor plugin is a
// Proxy that throws on any unknown method — including the `.then` a Promise
// probes when it resolves — so `return FirebaseMessaging` from an async
// function rejects with '"FirebaseMessaging.then()" is not implemented'.
let messagingPromise: Promise<{ plugin: FirebaseMessagingPlugin } | null> | null = null

const loadMessaging = (): Promise<{ plugin: FirebaseMessagingPlugin } | null> => {
  messagingPromise ??= (async () => {
    if (!isNative) {
      // The plugin's web implementation calls getMessaging() on the default
      // Firebase app, so it must exist before the plugin is first touched.
      const config = JSON.parse(import.meta.env.VITE_FIREBASE_CONFIG || '{}')
      if (!config.apiKey) return null
      const { getApps, initializeApp } = await import('firebase/app')
      if (getApps().length === 0) initializeApp(config)
    }

    const { FirebaseMessaging, Importance } = await import('@capacitor-firebase/messaging')
    const { isSupported } = await FirebaseMessaging.isSupported()
    if (!isSupported) return null

    if (Capacitor.getPlatform() === 'android') {
      // Own channel instead of FCM's "Miscellaneous" fallback, so a price
      // change pops up (High importance) and users can manage it by name.
      // Must match AndroidManifest's default_notification_channel_id and
      // the backend's channel_id. Re-creating with the same id only renames.
      await FirebaseMessaging.createChannel({
        id: ANDROID_CHANNEL_ID,
        name: CHANNEL_NAMES[storedLanguage()],
        importance: Importance.High,
      }).catch(() => undefined)
    }

    return { plugin: FirebaseMessaging }
  })().catch(() => null)

  return messagingPromise
}

export type TokenResult =
  | { status: 'ok'; token: string }
  | { status: 'denied' }
  | { status: 'unavailable' }

/**
 * Returns this device's FCM token. With `prompt: false` it never shows the OS
 * permission dialog (used on app launch); with `prompt: true` it asks once.
 */
export const getPushToken = async ({ prompt }: { prompt: boolean }): Promise<TokenResult> => {
  const messaging = (await loadMessaging())?.plugin
  if (!messaging) return { status: 'unavailable' }

  let { receive } = await messaging.checkPermissions()
  if (receive !== 'granted' && prompt) {
    receive = (await messaging.requestPermissions()).receive
  }
  if (receive !== 'granted') return { status: 'denied' }

  // getToken can hang forever when the push service is unreachable (no Google
  // Play services, blocked network) — don't leave the bell spinning.
  const token = await Promise.race([
    messaging
      .getToken(isNative ? undefined : { vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY })
      .then((result) => result.token),
    new Promise<null>((resolve) => setTimeout(() => resolve(null), 20_000)),
  ])
  return token ? { status: 'ok', token } : { status: 'unavailable' }
}

/**
 * FCM rotates tokens (reinstall, restore, periodic refresh). An alert still
 * holding the old token is dead — the server deactivates it on first send.
 * Re-register under the new token so the subscriber keeps getting pushes.
 */
const syncAlertToken = async (token: string) => {
  const alert = readStoredAlert()
  const knownToken = alert?.fcm_token ?? localStorage.getItem(LEGACY_TOKEN_KEY)
  if (!alert || knownToken === token) return

  try {
    const { alert: created, delete_token } = await apiService.createAlert({
      fcm_token: token,
      barrel_threshold: 100, // required by the API; unused for ogra_update alerts
      product: alert.product,
      country_code: alert.country_code,
      alert_type: 'ogra_update',
      locale: storedLanguage(),
    })
    writeStoredAlert({
      id: (created as { id: number }).id,
      delete_token,
      product: alert.product,
      country_code: alert.country_code,
      fcm_token: token,
      locale: storedLanguage(),
    })
    await apiService.deleteAlert(alert.id, alert.delete_token).catch(() => undefined)
  } catch {
    // Offline or rate-limited — the next launch retries.
  }
}

/**
 * Keep the server-side push language in step with the app's language, so a
 * user who switches to Roman/Urdu gets their next price push in it too.
 * Alerts created before languages were stored count as English.
 */
export const syncAlertLocale = async (lang: Language) => {
  const alert = readStoredAlert()
  if (!alert || (alert.locale ?? 'en') === lang) return

  try {
    await apiService.updateAlertLocale(alert.id, alert.delete_token, lang)
    writeStoredAlert({ ...alert, locale: lang })
  } catch {
    // Offline or rate-limited — retried on the next launch / language switch.
  }
}

let initialized = false

/**
 * Call once at app start. Wires up foreground/tap handlers and token-rotation
 * sync — but only for devices that have subscribed, so nobody else loads
 * Firebase or sees a permission prompt.
 *
 * @param onPriceChange fired when a price-change push arrives or is tapped —
 *   refresh data here so the screen matches the notification.
 * @param onForegroundMessage fired for pushes received while the app is open
 *   (the OS doesn't show those on Android/web) — show an in-app banner here.
 */
export const initPush = async (
  onPriceChange: () => void,
  onForegroundMessage: (message: PushMessage) => void,
) => {
  if (initialized || !readStoredAlert()) return
  initialized = true

  const messaging = (await loadMessaging())?.plugin
  if (!messaging) return

  const isPriceChange = (data: unknown) =>
    (data as Record<string, unknown> | undefined)?.type === 'price_change'

  await messaging.addListener('notificationReceived', ({ notification }) => {
    const data = (notification.data ?? {}) as Record<string, unknown>
    if (isPriceChange(data)) onPriceChange()
    onForegroundMessage({ title: notification.title, body: notification.body, data })
  })

  // Native: user tapped a notification (also fires on cold start from a tap).
  await messaging.addListener('notificationActionPerformed', ({ notification }) => {
    if (isPriceChange(notification.data)) onPriceChange()
  })

  if (isNative) {
    await messaging.addListener('tokenReceived', ({ token }) => void syncAlertToken(token))
  } else if ('serviceWorker' in navigator) {
    // Web: firebase-messaging-sw.js posts this when a background notification is clicked.
    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data?.type === 'barrelwatch:notification-click' && isPriceChange(event.data.data)) {
        onPriceChange()
      }
    })
  }

  const result = await getPushToken({ prompt: false }).catch(() => null)
  if (result?.status === 'ok') await syncAlertToken(result.token)
}
