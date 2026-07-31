import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function getSocket(token?: string): Socket | null {
  if (typeof window === 'undefined') return null;

  const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000';

  if (!socket) {
    socket = io(socketUrl, {
      autoConnect: false,
      auth: { token },
      transports: ['websocket', 'polling'],
    });
  } else if (token) {
    socket.auth = { token };
  }

  return socket;
}

export function connectSocket(token: string) {
  const s = getSocket(token);
  if (s && !s.connected) {
    s.connect();
  }
  return s;
}

export function disconnectSocket() {
  if (socket && socket.connected) {
    socket.disconnect();
  }
}
