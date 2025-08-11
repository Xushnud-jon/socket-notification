import { type Notification } from '../types';

export class WebSocketService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 3;
  private reconnectDelay = 3000;
  private isConnecting = false;
  private mockInterval: NodeJS.Timeout | null = null;

  connect(userId: string, onMessage: (notification: Notification) => void) {
    if (this.isConnecting || (this.ws && this.ws.readyState === WebSocket.OPEN)) {
      return;
    }

    this.isConnecting = true;
    console.log(`Attempting to connect WebSocket for user ${userId}`);

    // Avval real WebSocket ulanishini sinab ko'ramiz
    this.connectReal(userId, onMessage);

    // Agar real ulanish muvaffaqiyatsiz bo'lsa, mock rejimga o'tamiz
    setTimeout(() => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
        console.log('Real WebSocket failed, starting mock mode');
        this.startMockMode(userId, onMessage);
      }
      this.isConnecting = false;
    }, 5000);
  }

  private connectReal(userId: string, onMessage: (notification: Notification) => void) {
    const wsUrls = [
      `wss://api-auction.tenzorsoft.uz/ws/topic/notification/getAllNotifications/${userId}`,
      `ws://api-auction.tenzorsoft.uz/ws/topic/notification/getAllNotifications/${userId}`,
    ];

    const tryConnection = (urlIndex: number = 0) => {
      if (urlIndex >= wsUrls.length) {
        console.warn('All WebSocket URLs failed');
        return;
      }

      const wsUrl = wsUrls[urlIndex];
      console.log(`Trying WebSocket URL: ${wsUrl}`);

      try {
        this.ws = new WebSocket(wsUrl);

        this.ws.onopen = () => {
          console.log('WebSocket connected successfully');
          this.reconnectAttempts = 0;
          this.isConnecting = false;
          
          // Test xabar yuborish
          setTimeout(() => {
            const testNotification: Notification = {
              id: 'test-' + Date.now(),
              userId: userId,
              title: 'WebSocket ulandi',
              body: 'Real vaqt bildirishnomalar faol',
              createdAt: new Date().toISOString(),
            };
            onMessage(testNotification);
          }, 1000);
        };

        this.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            console.log('WebSocket message received:', data);
            
            const notification: Notification = {
              id: data.id || Date.now().toString(),
              userId: data.userId || userId,
              title: data.title || 'Yangi bildirishnoma',
              body: data.body || data.message || '',
              createdAt: data.createdAt || new Date().toISOString(),
            };
            
            onMessage(notification);
          } catch (error) {
            console.error('Error parsing WebSocket message:', error);
          }
        };

        this.ws.onclose = (event) => {
          console.log('WebSocket disconnected:', event.code, event.reason);
          this.ws = null;
          
          if (!event.wasClean && this.reconnectAttempts < this.maxReconnectAttempts) {
            this.handleReconnect(userId, onMessage);
          }
        };

        this.ws.onerror = (error) => {
          console.error('WebSocket error:', error);
          
          // Keyingi URL bilan urinish
          setTimeout(() => {
            if (this.ws && this.ws.readyState !== WebSocket.OPEN) {
              this.ws.close();
              this.ws = null;
              tryConnection(urlIndex + 1);
            }
          }, 1000);
        };

      } catch (error) {
        console.error('Failed to create WebSocket:', error);
        tryConnection(urlIndex + 1);
      }
    };

    tryConnection();
  }

  private startMockMode(userId: string, onMessage: (notification: Notification) => void) {
    console.log('Starting mock WebSocket mode');
    
    // Dastlabki ulanish xabari
    const connectNotification: Notification = {
      id: 'mock-connect-' + Date.now(),
      userId: userId,
      title: 'Mock rejim faol',
      body: 'WebSocket mock rejimida ishlayapti. Real backend bilan ulanish amalga oshmadi.',
      createdAt: new Date().toISOString(),
    };
    onMessage(connectNotification);

    // Demo uchun vaqti-vaqti bilan test xabarlar yuborish
    let counter = 1;
    this.mockInterval = setInterval(() => {
      const mockNotification: Notification = {
        id: 'mock-' + Date.now(),
        userId: userId,
        title: `Test bildirishnoma #${counter}`,
        body: `Bu mock bildirishnoma. Real backend ulanganda ushbu xabarlar to'xtaydi. (${new Date().toLocaleTimeString()})`,
        createdAt: new Date().toISOString(),
      };
      onMessage(mockNotification);
      counter++;
    }, 30000); // Har 30 soniyada
  }

  private handleReconnect(userId: string, onMessage: (notification: Notification) => void) {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Attempting to reconnect WebSocket (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
      
      setTimeout(() => {
        this.connectReal(userId, onMessage);
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
      console.error('Max reconnection attempts reached, switching to mock mode');
      this.startMockMode(userId, onMessage);
    }
  }

  disconnect() {
    console.log('Disconnecting WebSocket...');
    
    if (this.mockInterval) {
      clearInterval(this.mockInterval);
      this.mockInterval = null;
    }
    
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    
    this.reconnectAttempts = 0;
    this.isConnecting = false;
  }

  getConnectionState(): number {
    if (this.mockInterval) {
      return WebSocket.OPEN; // Mock rejim faol
    }
    return this.ws?.readyState ?? WebSocket.CLOSED;
  }

  isInMockMode(): boolean {
    return this.mockInterval !== null;
  }
}

export const webSocketService = new WebSocketService();