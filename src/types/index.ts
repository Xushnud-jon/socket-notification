export interface User {
  id: string;
  name?: string;
  email?: string;
  fcmToken?: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  createdAt: string;
  isRead?: boolean;
}

export interface CreateNotificationRequest {
  title: string;
  body: string;
  userId: string;
}

export interface FirebaseTokenRequest {
  token: string;
  userId: number;
}

export type UserRole = 'admin' | 'user';

export interface AuthState {
  role: UserRole | null;
  userId: string | null;
}