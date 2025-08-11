import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: "AIzaSyBRfSRHUszwxuoQuDNfWgpakrMS6IWOmMA",
  authDomain: "auction-e9696.firebaseapp.com",
  projectId: "auction-e9696",
  storageBucket: "auction-e9696.firebasestorage.app",
  messagingSenderId: "714963113012",
  appId: "1:714963113012:web:4abf85c9bebbefdf8f2661",
  measurementId: "G-F45ME0EVE6"
};

const VAPID_KEY = "BND5ym5-wvp3EIYvvOpdiDxDle9Wbp3mZhlqZvEwjSSxIPzWZ-MIFN61skPhmUVTRHkBjfBj7AkahbYDDNP9arU";

let app: any = null;

try {
  app = initializeApp(firebaseConfig);
} catch (error) {
  console.error('Firebase initialization error:', error);
}

export class FirebaseService {
  private messaging: any = null;
  private isSupported: boolean = false;

  constructor() {
    this.initializeMessaging();
  }

  private async initializeMessaging() {
    try {
      // Brauzer va Firebase qo'llab-quvvatlashini tekshirish
      if (!app) {
        console.warn('Firebase app not initialized');
        return;
      }

      if (!('serviceWorker' in navigator)) {
        console.warn('Service Worker not supported');
        return;
      }

      if (!('Notification' in window)) {
        console.warn('Notifications not supported');
        return;
      }

      // Service Worker ro'yxatdan o'tkazish
      await this.registerServiceWorker();

      this.messaging = getMessaging(app);
      this.isSupported = true;
      console.log('Firebase messaging initialized successfully');
    } catch (error) {
      console.error('Firebase messaging initialization error:', error);
      this.isSupported = false;
    }
  }

  private async registerServiceWorker(): Promise<void> {
    try {
      // Oddiy service worker yaratish
      const swCode = `
        self.addEventListener('push', function(event) {
          console.log('Push message received:', event);
          
          const options = {
            body: event.data ? event.data.text() : 'Yangi bildirishnoma',
            icon: '/favicon.ico',
            badge: '/favicon.ico',
            tag: 'notification-' + Date.now(),
            requireInteraction: false,
            actions: []
          };
          
          event.waitUntil(
            self.registration.showNotification('Bildirishnoma', options)
          );
        });

        self.addEventListener('notificationclick', function(event) {
          console.log('Notification clicked:', event);
          event.notification.close();
          
          event.waitUntil(
            clients.openWindow('/')
          );
        });
      `;

      const blob = new Blob([swCode], { type: 'application/javascript' });
      const swUrl = URL.createObjectURL(blob);

      const registration = await navigator.serviceWorker.register(swUrl);
      console.log('Service Worker registered:', registration);
    } catch (error) {
      console.error('Service Worker registration failed:', error);
    }
  }

  async requestPermission(): Promise<boolean> {
    try {
      if (!('Notification' in window)) {
        console.warn('Notifications not supported in this browser');
        return false;
      }

      let permission = Notification.permission;

      if (permission === 'default') {
        permission = await Notification.requestPermission();
      }

      const granted = permission === 'granted';
      console.log('Notification permission:', permission);
      return granted;
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  }

  async getToken(): Promise<string | null> {
    if (!this.isSupported || !this.messaging) {
      console.warn('Firebase messaging not supported or not initialized');
      
      // Mock token yaratish
      const mockToken = `mock_token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      console.log('Generated mock FCM token:', mockToken);
      return mockToken;
    }

    try {
      const currentToken = await getToken(this.messaging, {
        vapidKey: VAPID_KEY
      });

      if (currentToken) {
        console.log('FCM registration token:', currentToken.substring(0, 20) + '...');
        return currentToken;
      } else {
        console.log('No registration token available');
        
        // Mock token qaytarish
        const mockToken = `mock_token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        console.log('Generated mock FCM token:', mockToken);
        return mockToken;
      }
    } catch (error) {
      console.error('Error retrieving FCM token:', error);
      
      // Mock token qaytarish
      const mockToken = `mock_token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      console.log('Generated mock FCM token due to error:', mockToken);
      return mockToken;
    }
  }

  onMessage(callback: (payload: any) => void) {
    if (!this.isSupported || !this.messaging) {
      console.warn('Firebase messaging not available for onMessage');
      return;
    }

    try {
      onMessage(this.messaging, (payload:any) => {
        console.log('Foreground message received:', payload);
        callback(payload);
      });
    } catch (error) {
      console.error('Error setting up onMessage listener:', error);
    }
  }

  // Test bildirishnoma ko'rsatish
  showTestNotification(title: string, body: string) {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body: body,
        icon: '/favicon.ico',
      });
    }
  }
}

export const firebaseService = new FirebaseService();