import { WS_URL } from '@constants/urls';

type Message = {
  type: string;
  [key: string]: any;
};

type MessageListener = (message: Message) => void;
type ConnectionListener = (connected: boolean) => void;

class WebSocketManager {
  private static instance: WebSocketManager;
  private ws: WebSocket | null = null;
  private messageListeners: Set<MessageListener> = new Set();
  private connectionListeners: Set<ConnectionListener> = new Set();
  private connected = false;
  private messageQueue: Message[] = [];

  private constructor() {
    this.connect();
  }

  static getInstance(): WebSocketManager {
    if (!WebSocketManager.instance) {
      WebSocketManager.instance = new WebSocketManager();
    }
    return WebSocketManager.instance;
  }

  private connect() {
    this.ws = new WebSocket(WS_URL);

    this.ws.onopen = () => {
      this.connected = true;
      console.log('WebSocket connected');
      this.notifyConnectionListeners(true);

      // Send any queued messages
      this.flushMessageQueue();
    };

    this.ws.onmessage = (event) => {
      const message = JSON.parse(event.data) as Message;
      this.notifyMessageListeners(message);
    };

    this.ws.onclose = () => {
      this.connected = false;
      console.log('WebSocket disconnected');
      this.notifyConnectionListeners(false);

      // Attempt reconnection after 3 seconds
      setTimeout(() => this.connect(), 3000);
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
  }

  private notifyMessageListeners(message: Message) {
    this.messageListeners.forEach((listener) => {
      try {
        listener(message);
      } catch (error) {
        console.error('Error in message listener:', error);
      }
    });
  }

  private notifyConnectionListeners(connected: boolean) {
    this.connectionListeners.forEach((listener) => {
      try {
        listener(connected);
      } catch (error) {
        console.error('Error in connection listener:', error);
      }
    });
  }

  private flushMessageQueue() {
    while (this.messageQueue.length > 0 && this.connected) {
      const message = this.messageQueue.shift();
      if (message) {
        this.sendMessage(message);
      }
    }
  }

  addMessageListener(listener: MessageListener) {
    this.messageListeners.add(listener);
    return () => this.messageListeners.delete(listener);
  }

  addConnectionListener(listener: ConnectionListener) {
    this.connectionListeners.add(listener);
    return () => this.connectionListeners.delete(listener);
  }

  sendMessage(message: Message) {
    if (this.connected && this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      // Queue message for when connection is restored
      this.messageQueue.push(message);
      console.warn('WebSocket not open - message queued');
    }
  }

  getConnectionStatus() {
    return this.connected;
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
      this.connected = false;
    }
  }
}

export const websocketManager = WebSocketManager.getInstance();
