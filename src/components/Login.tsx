import React, { useState } from 'react';
import { type UserRole } from '../types';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { UserCheck, ShieldCheck, LogIn } from 'lucide-react';

interface LoginProps {
  onLogin: (role: UserRole, userId: string) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [userId, setUserId] = useState('');

  const handleLogin = () => {
    if (!selectedRole) {
      alert('Iltimos, rolni tanlang');
      return;
    }

    if (!userId.trim()) {
      alert('Iltimos, User ID ni kiriting');
      return;
    }

    onLogin(selectedRole, userId.trim());
  };

  const suggestedUserIds = [
    { id: '1', name: 'Test User 1' },
    { id: '2', name: 'Test User 2' },
    { id: '41', name: 'Test User 41' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">
            Bildirishnomalar Tizimi
          </CardTitle>
          <p className="text-gray-600">
            Rolni tanlang va User ID ni kiriting
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label>Rol tanlang</Label>
            <div className="flex gap-3 mt-2">
              <Button
                variant={selectedRole === 'admin' ? 'default' : 'outline'}
                onClick={() => setSelectedRole('admin')}
                className="flex-1"
              >
                <ShieldCheck className="mr-2 h-4 w-4" />
                Admin
              </Button>
              <Button
                variant={selectedRole === 'user' ? 'default' : 'outline'}
                onClick={() => setSelectedRole('user')}
                className="flex-1"
              >
                <UserCheck className="mr-2 h-4 w-4" />
                User
              </Button>
            </div>
          </div>

          <div>
            <Label htmlFor="userId">User ID</Label>
            <Input
              id="userId"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder="Masalan: 1, 2, 41"
              className="mt-2"
            />
            <div className="mt-2">
              <p className="text-sm text-gray-600 mb-2">Sinov uchun:</p>
              <div className="flex flex-wrap gap-2">
                {suggestedUserIds.map((user) => (
                  <Badge
                    key={user.id}
                    variant="outline"
                    className="cursor-pointer hover:bg-gray-100"
                    onClick={() => setUserId(user.id)}
                  >
                    {user.name} (ID: {user.id})
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <Button onClick={handleLogin} className="w-full">
            <LogIn className="mr-2 h-4 w-4" />
            Kirish
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};