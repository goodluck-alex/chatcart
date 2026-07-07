import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.chatcart.app',
  appName: 'ChatCart',
  webDir: '../frontend/out',
  bundledWebRuntime: false,
  server: {
    // prod PWA
    url: 'https://chatcart.com',
    cleartext: false,
    androidScheme: 'https'
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: '#0b1b1a',
      showSpinner: false
    },
    PushNotifications: {
      presentationOptions: ['badge','sound','alert']
    },
    FirebaseMessaging: {},
    App: {},
    Browser: {},
    // Camera for listing photos
    Camera: {},
    // Geolocation – nearby listings
    Geolocation: {}
  },
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false
  },
  ios: {
    contentInset: 'automatic',
    scrollEnabled: true,
    backgroundColor: '#f7f8f7'
  }
};

export default config;

// Build:
// cd frontend && pnpm build && pnpm export
// npx cap sync android
// npx cap open android
// npx cap sync ios
// npx cap open ios
