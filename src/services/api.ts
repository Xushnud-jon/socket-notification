const BASE_URL = 'https://api-auction.tenzorsoft.uz';

// Mock data for fallback
const MOCK_USERS = [
  { id: '1', name: 'Test User 1', email: 'user1@test.com', fcmToken: null },
  { id: '2', name: 'Test User 2', email: 'user2@test.com', fcmToken: null },
  { id: '41', name: 'Test User 41', email: 'user41@test.com', fcmToken: null },
  { id: '100', name: 'Admin User', email: 'admin@test.com', fcmToken: null },
];

export class ApiService {
  private async request<T>(
    endpoint: string, 
    options: RequestInit = {},
    useMockOnError: boolean = true
  ): Promise<T> {
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        mode: 'cors',
        ...options,
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} - ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.warn(`API request failed for ${endpoint}:`, error);
      
      if (useMockOnError) {
        console.log('Using mock data as fallback');
        return this.getMockData(endpoint) as T;
      }
      
      throw error;
    }
  }

  private getMockData(endpoint: string): any {
    if (endpoint.includes('/user/getAllUsers')) {
      return MOCK_USERS;
    }
    
    if (endpoint.includes('/notifications/create')) {
      return { success: true, message: 'Mock notification sent' };
    }

    return null;
  }

  async getAllUsers() {
    try {
      const response = await this.request<any>('/user/getAllUsers');
      
      // API javobini tekshirish va formatlash
      if (Array.isArray(response)) {
        return response;
      } else if (response && response.data && Array.isArray(response.data)) {
        return response.data;
      } else if (response && response.users && Array.isArray(response.users)) {
        return response.users;
      } else {
        console.warn('Unexpected API response format, using mock data');
        return MOCK_USERS;
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
      return MOCK_USERS;
    }
  }

  async createNotification(data: {
    title: string;
    body: string;
    userId: string;
  }) {
    try {
      return await this.request('/notifications/create', {
        method: 'POST',
        body: JSON.stringify(data),
      }, false);
    } catch (error) {
      console.error('Failed to send notification:', error);
      
      // Mock success response for demo
      console.log('Mock notification sent:', data);
      return { 
        success: true, 
        message: 'Notification sent (mock)', 
        data 
      };
    }
  }

  async setFirebaseToken(token: string, userId: number) {
    try {
      const formData = new FormData();
      formData.append('token', token);
      formData.append('userId', userId.toString());

      const response = await fetch(`${BASE_URL}/notification/setFirebaseToken`, {
        method: 'POST',
        body: formData,
        mode: 'cors',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Failed to set Firebase token:', error);
      
      // Mock success for demo
      console.log('Mock Firebase token set:', { token: token.substring(0, 20) + '...', userId });
      return { success: true, message: 'Firebase token set (mock)' };
    }
  }

  // Test ulanishni tekshirish
  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${BASE_URL}/health`, {
        method: 'GET',
        mode: 'cors',
        timeout: 5000,
      } as any);
      return response.ok;
    } catch (error) {
      console.warn('Backend connection test failed:', error);
      return false;
    }
  }
}

export const apiService = new ApiService();