import React from 'react';
import { type Notification } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Bell, CheckCircle } from 'lucide-react';

interface NotificationListProps {
  notifications: Notification[];
  onMarkAsRead?: (id: string) => void;
}

export const NotificationList: React.FC<NotificationListProps> = ({
  notifications,
  onMarkAsRead
}) => {
  const formatTime = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleString('uz-UZ');
    } catch {
      return dateString;
    }
  };

  if (notifications.length === 0) {
    return (
      <Card className="text-center py-8">
        <CardContent>
          <Bell className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <p className="text-gray-500">Hozircha bildirishnomalar yo'q</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {notifications.map((notification) => (
        <Card 
          key={notification.id} 
          className={`transition-all hover:shadow-md ${
            !notification.isRead ? 'border-l-4 border-l-blue-500 bg-blue-50' : ''
          }`}
        >
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">{notification.title}</CardTitle>
              <div className="flex items-center gap-2">
                {!notification.isRead && (
                  <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                    Yangi
                  </Badge>
                )}
                {onMarkAsRead && !notification.isRead && (
                  <button
                    onClick={() => onMarkAsRead(notification.id)}
                    className="text-green-600 hover:text-green-800"
                    title="O'qilgan deb belgilash"
                  >
                    <CheckCircle className="h-5 w-5" />
                  </button>
                )}
              </div>
            </div>
            <p className="text-sm text-gray-500">
              {formatTime(notification.createdAt)}
            </p>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700">{notification.body}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};