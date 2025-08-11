import React, { useState, useEffect } from 'react';
import { type User } from '../types';
import { apiService } from '../services/api';
import { UsersList } from './UsersList';
import { SendNotificationForm } from './SendNotificationForm';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent } from './ui/card';
import { RefreshCw, LogOut, Wifi, WifiOff, AlertTriangle } from 'lucide-react';

interface AdminPageProps {
  onLogout: () => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({ onLogout }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking');
  const [error, setError] = useState<string | null>(null);

  const checkConnection = async () => {
    try {
      const isConnected = await apiService.testConnection();
      setConnectionStatus(isConnected ? 'connected' : 'disconnected');
    } catch (error) {
      setConnectionStatus('disconnected');
    }
  };

  const loadUsers = async () => {
    try {
      setRefreshing(true);
      setError(null);
      
      const response = await apiService.getAllUsers();
      
      // API javobini User interfeysiga moslashtiramiz
      const formattedUsers: User[] = response.map((user: any) => ({
        id: user.id?.toString() || Math.random().toString(),
        name: user.name || user.username || user.fullName || `User ${user.id}`,
        email: user.email,
        fcmToken: user.fcmToken,
      }));
      
      setUsers(formattedUsers);
      console.log(`Loaded ${formattedUsers.length} users`);
    } catch (error) {
      console.error('Error loading users:', error);
      setError('Foydalanuvchilarni yuklashda xatolik. Mock ma\'lumotlar ishlatilmoqda.');
      
      // Demo uchun test foydalanuvchilar
      setUsers([
        { id: '1', name: 'Test User 1', email: 'user1@test.com' },
        { id: '2', name: 'Test User 2', email: 'user2@test.com' },
        { id: '41', name: 'Test User 41', email: 'user41@test.com' },
        { id: '100', name: 'Admin User', email: 'admin@test.com' },
      ]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleSendNotification = async (data: {
    title: string;
    body: string;
    userId: string;
  }) => {
    try {
      await apiService.createNotification(data);
      console.log('Notification sent successfully');
    } catch (error) {
      console.error('Error sending notification:', error);
      // Xato holati SendNotificationForm ichida boshqariladi
      throw error;
    }
  };

  useEffect(() => {
    checkConnection();
    loadUsers();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Admin Panel</h1>
            <p className="text-gray-600 mt-2">
              Foydalanuvchilarni boshqaring va bildirishnomalar yuboring
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={loadUsers}
              disabled={refreshing}
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              Yangilash
            </Button>
            <Button variant="outline" onClick={onLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Chiqish
            </Button>
          </div>
        </div>

        {/* Connection Status */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {connectionStatus === 'connected' ? (
                  <>
                    <Wifi className="h-5 w-5 text-green-500" />
                    <span>Backend ulangan</span>
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      Online
                    </Badge>
                  </>
                ) : connectionStatus === 'disconnected' ? (
                  <>
                    <WifiOff className="h-5 w-5 text-red-500" />
                    <span>Backend ulanmagan - Mock rejim</span>
                    <Badge variant="outline" className="text-orange-600 border-orange-300">
                      Mock
                    </Badge>
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-5 w-5 animate-spin text-blue-500" />
                    <span>Ulanish tekshirilmoqda...</span>
                  </>
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={checkConnection}
                disabled={connectionStatus === 'checking'}
              >
                Tekshirish
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Error Alert */}
        {error && (
          <Card className="mb-6 border-orange-200 bg-orange-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-orange-500" />
                <p className="text-orange-800">{error}</p>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <UsersList users={users} />
          </div>
          <div>
            <SendNotificationForm
              users={users}
              onSendNotification={handleSendNotification}
            />
          </div>
        </div>
      </div>
    </div>
  );
};