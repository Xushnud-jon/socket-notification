import React, { useState } from 'react';
import { type User } from '../types';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Send, Loader2 } from 'lucide-react';

interface SendNotificationFormProps {
  users: User[];
  onSendNotification: (data: {
    title: string;
    body: string;
    userId: string;
  }) => Promise<void>;
}

export const SendNotificationForm: React.FC<SendNotificationFormProps> = ({
  users,
  onSendNotification
}) => {
  const [formData, setFormData] = useState({
    title: '',
    body: '',
    userId: '',
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.body || !formData.userId) {
      alert('Iltimos, barcha maydonlarni to\'ldiring');
      return;
    }

    setIsLoading(true);
    try {
      await onSendNotification(formData);
      setFormData({ title: '', body: '', userId: '' });
      alert('Bildirishnoma muvaffaqiyatli yuborildi!');
    } catch (error) {
      console.error('Error sending notification:', error);
      alert('Bildirishnoma yuborishda xatolik yuz berdi');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Send className="h-5 w-5" />
          Bildirishnoma yuborish
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="user" className='mb-2'>Foydalanuvchi</Label>
            <Select 
              value={formData.userId} 
              onValueChange={(value:any) => setFormData(prev => ({ ...prev, userId: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Foydalanuvchini tanlang" />
              </SelectTrigger>
              <SelectContent>
                {users.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name || user.email || `User ${user.id}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="title" className='mb-2'>Sarlavha</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Bildirishnoma sarlavhasini kiriting"
              required
            />
          </div>

          <div>
            <Label htmlFor="body" className='mb-2'>Matn</Label>
            <Textarea
              id="body"
              value={formData.body}
              onChange={(e) => setFormData(prev => ({ ...prev, body: e.target.value }))}
              placeholder="Bildirishnoma matnini kiriting"
              rows={4}
              required
            />
          </div>

          <Button type="submit" disabled={isLoading} className="w-full">
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Yuborilmoqda...
              </>
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Yuborish
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};