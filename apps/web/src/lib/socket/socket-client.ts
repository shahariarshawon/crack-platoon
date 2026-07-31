import { io, Socket } from 'socket.io-client';

let socketInstance: Socket | null = null;

export function getSocketClient(token?: string): Socket | null {
  if (typeof window === 'undefined') return null;

  const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000';

  if (!socketInstance) {
    socketInstance = io(socketUrl, {
      autoConnect: false,
      auth: token ? { token } : undefined,
      withCredentials: true,
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });
  } else if (token) {
    socketInstance.auth = { token };
  }

  return socketInstance;
}

export function connectSocketClient(token: string): Socket | null {
  const socket = getSocketClient(token);
  if (socket) {
    socket.auth = { token };
    if (!socket.connected) {
      socket.connect();
    }
  }
  return socket;
}

export function disconnectSocketClient() {
  if (socketInstance) {
    if (socketInstance.connected) {
      socketInstance.disconnect();
    }
  }
}
