/// <reference types="@capacitor-firebase/messaging" />
import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.barrelwatch.app',
  appName: 'BarrelWatch',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    // The header behind the status bar is always dark (bg-slate-950), so the
    // status bar text/icons must always be light — 'DARK' means "for a dark
    // background". DEFAULT would follow the phone theme and go invisible.
    SystemBars: {
      style: 'DARK',
    },
    // iOS foreground presentation. No 'alert': while the app is open, push.ts
    // shows an in-app banner instead (Android/web don't show one at all), so
    // a banner here would duplicate it.
    FirebaseMessaging: {
      presentationOptions: ['badge', 'sound'],
    },
  },
  experimental: {
    // Avoids a SwiftPM package-identity collision (plugin README, iOS → SPM).
    ios: {
      spm: {
        packageOptions: {
          '@capacitor-firebase/messaging': { symlink: true },
        },
      },
    },
  },
}

export default config
