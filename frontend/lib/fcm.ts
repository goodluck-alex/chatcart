'use client';
// Firebase Cloud Messaging – web v9 modular (client only)
// Install: pnpm add firebase
// Env: NEXT_PUBLIC_FIREBASE_* + NEXT_PUBLIC_FCM_VAPID_KEY

let messaging: any = null;

export async function initFCM(){
  if (typeof window === 'undefined' || !('Notification' in window)) return null;
  try {
    const { initializeApp, getApps } = await import('firebase/app');
    const { getMessaging, getToken, onMessage, isSupported } = await import('firebase/messaging');

    if(!(await isSupported())) return null;

    const firebaseConfig = {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_SENDER_ID,
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    };

    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    messaging = getMessaging(app);

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return null;

    const token = await getToken(messaging, {
      vapidKey: process.env.NEXT_PUBLIC_FCM_VAPID_KEY,
    });

    // send token to backend: POST /api/notifications/register
    if (token) {
      // await fetch(`${process.env.NEXT_PUBLIC_API_URL}/notifications/register`, { method:'POST', body: JSON.stringify({token}) })
      console.log('[ChatCart FCM] token', token.slice(0,20)+'…');
    }

    onMessage(messaging, (payload:any)=>{
      console.log('FCM foreground', payload);
      // show in-app toast
      if (payload.notification) {
        new Notification(payload.notification.title, {
          body: payload.notification.body,
          icon: '/icon-192.png'
        });
      }
    });

    return token;
  } catch(e){
    console.warn('FCM init failed', e);
    return null;
  }
}

export function useFCM(){
  // React hook wrapper – call in a client component useEffect
  return { initFCM };
}
