import React from 'react';
import { type User } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Users, Smartphone, Mail, User as UserIcon } from 'lucide-react';

interface UsersListProps {
  users: User[];
}

export const UsersList: React.FC<UsersListProps> = ({ users }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Foydalanuvchilar ro'yxati
        </CardTitle>
        <p className="text-sm text-gray-600">
          Jami: {users.length} ta foydalanuvchi
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {users.map((user) => (
            <div 
              key={user.id} 
              className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <UserIcon className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3>
                      {user.name || `User ${user.id}`}
                    </h3>
                    <Badge variant="outline" className="text-xs">
                      ID: {user.id}
                    </Badge>
                  </div>
                  {user.email && (
                    <p className="text-sm text-gray-600 flex items-center gap-1">
                      <Mail className="h-3 w-3" />
                      {user.email}
                    </p>
                  )}
                </div>
              </div>
              <div>
                {user.fcmToken ? (
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    <Smartphone className="h-3 w-3 mr-1" />
                    Push aktiv
                  </Badge>
                ) : (
                  <Badge variant="outline">
                    Push o'chiq
                  </Badge>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};