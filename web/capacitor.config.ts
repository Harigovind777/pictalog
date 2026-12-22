import type { CapacitorConfig } from '@capacitor/cli'

// The mobile apps: the built web app (dist/) inside native iOS and Android shells (`npm run ios` / `npm run android`).
const config: CapacitorConfig = {
  appId: 'com.pictalog.app',
  appName: 'Pictalog',
  webDir: 'dist',
  // Rani pink behind the web view, matching the launch screen and the intro, so nothing white shows while it loads.
  backgroundColor: '#a8164c',
  ios: {
    // The pages pad themselves for the notch and home bar (pt-safe / pb-safe), so the web view fills the screen.
    contentInset: 'never',
  },
  android: {
    // Allows local development against http://10.0.2.2:8000 on the Android emulator.
    allowMixedContent: true,
  },
}

export default config
