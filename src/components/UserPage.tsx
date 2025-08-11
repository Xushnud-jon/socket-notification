import React, { useState, useEffect, useCallback } from 'react';
import { type Notification } from '../types';
import { webSocketService } from '../services/websocket';
import { firebaseService } from '../services/firebase';
import { apiService } from '../services/api';
import { NotificationList } from './NotificationList';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent,} from './ui/card';
import { 
  Bell, 
  LogOut, 
  Wifi, 
  WifiOff, 
  Smartphone, 
  PhoneOff,
  AlertCircle
} from 'lucide-react';

interface UserPageProps {
  userId: string;
  onLogout: () => void;
}

export const UserPage: React.FC<UserPageProps> = ({ userId, onLogout }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [wsConnected, setWsConnected] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(false);
const [, setFcmToken] = useState<string | null>(null);

  const [isMockMode, setIsMockMode] = useState(false);

  const handleNewNotification = useCallback((notification: Notification) => {
    setNotifications(prev => [notification, ...prev]);
    
    // Brauzer bildirishnomasi ko'rsatish
    if (pushEnabled && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.body,
        icon: '/favicon.ico',
      });
    }
  }, [pushEnabled]);

  const handleMarkAsRead = (notificationId: string) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === notificationId ? { ...notif, isRead: true } : notif
      )
    );
  };

  const setupPushNotifications = async () => {
    try {
      const hasPermission = await firebaseService.requestPermission();
      if (!hasPermission) {
        alert('Brauzer bildirishnomalariga ruxsat berilmadi');
        return;
      }

      const token = await firebaseService.getToken();
      if (!token) {
        alert('FCM token olishda xatolik');
        return;
      }

      // Tokenni serverga yuborish
      try {
        await apiService.setFirebaseToken(token, parseInt(userId));
        console.log('FCM token sent to server successfully');
      } catch (error) {
        console.warn('Failed to send FCM token to server, continuing with mock mode');
      }

      setFcmToken(token);
      setPushEnabled(true);

      // Incoming xabarlarni tinglash
      firebaseService.onMessage((payload) => {
        console.log('Foreground message received:', payload);
        
        if (payload.notification) {
          const notification: Notification = {
            id: Date.now().toString(),
            userId: userId,
            title: payload.notification.title || 'Yangi bildirishnoma',
            body: payload.notification.body || '',
            createdAt: new Date().toISOString(),
          };
          handleNewNotification(notification);
        }
      });

      // Test notification
      firebaseService.showTestNotification(
        'Push bildirishnomalar yoqildi!',
        'Endi barcha bildirishnomalarni olasiz'
      );

      alert('Push bildirishnomalar muvaffaqiyatli yoqildi!');
    } catch (error) {
      console.error('Error setting up push notifications:', error);
      alert('Push bildirishnomalarni sozlashda xatolik yuz berdi');
    }
  };

  useEffect(() => {
    // WebSocket ulanish
    webSocketService.connect(userId, (notification) => {
      handleNewNotification(notification);
      setWsConnected(true);
    });

    // Ulanish holatini tekshirish
    const checkConnection = setInterval(() => {
      const state = webSocketService.getConnectionState();
      const mockMode = webSocketService.isInMockMode();
      
      setWsConnected(state === WebSocket.OPEN);
      setIsMockMode(mockMode);
    }, 2000);

    return () => {
      clearInterval(checkConnection);
      webSocketService.disconnect();
    };
  }, [userId, handleNewNotification]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Bell className="h-8 w-8" />
              Bildirishnomalar
            </h1>
            <p className="text-gray-600 mt-2">
              User ID: {userId}
              {unreadCount > 0 && (
                <Badge variant="destructive" className="ml-2">
                  {unreadCount} ta yangi
                </Badge>
              )}
            </p>
          </div>
          <Button variant="outline" onClick={onLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Chiqish
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                {wsConnected ? (
                  <Wifi className="h-6 w-6 text-green-500" />
                ) : (
                  <WifiOff className="h-6 w-6 text-red-500" />
                )}
                <div>
                  <p className="font-medium">WebSocket</p>
                  <p className={`text-sm ${wsConnected ? 'text-green-600' : 'text-red-600'}`}>
                    {wsConnected ? (isMockMode ? 'Mock rejim' : 'Ulangan') : 'Uzilgan'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                {pushEnabled ? (
                  <Smartphone className="h-6 w-6 text-green-500" />
                ) : (
                  <PhoneOff className="h-6 w-6 text-gray-400" />
                )}
                <div>
                  <p className="font-medium">Push</p>
                  <p className={`text-sm ${pushEnabled ? 'text-green-600' : 'text-gray-600'}`}>
                    {pushEnabled ? 'Yoqilgan' : 'O\'chirilgan'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Bell className="h-6 w-6 text-blue-500" />
                <div>
                  <p className="font-medium">Jami</p>
                  <p className="text-sm text-blue-600">
                    {notifications.length} ta
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Mock mode warning */}
        {isMockMode && (
          <Card className="mb-8 border-orange-200 bg-orange-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <AlertCircle className="h-5 w-5 text-orange-500" />
                <div>
                  <h3 className="font-medium text-orange-900">
                    Mock rejim faol
                  </h3>
                  <p className="text-sm text-orange-700 mt-1">
                    Real backend bilan ulanish amalga oshmadi. Demo bildirishnomalar ko'rsatilmoqda.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {!pushEnabled && (
          <Card className="mb-8 border-blue-200 bg-blue-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-blue-900">
                    Push bildirishnomalarni yoqing
                  </h3>
                  <p className="text-sm text-blue-700 mt-1">
                    Brauzer yopiq bo'lganda ham bildirishnomalar oling
                  </p>
                </div>
                <Button onClick={setupPushNotifications} size="sm">
                  Yoqish
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <NotificationList
          notifications={notifications}
          onMarkAsRead={handleMarkAsRead}
        />
      </div>
    </div>
  );
};