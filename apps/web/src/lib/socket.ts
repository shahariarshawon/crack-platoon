import { connectSocketClient, disconnectSocketClient, getSocketClient } from './socket/socket-client';

export function getSocket(token?: string) {
  return getSocketClient(token);
}

export function connectSocket(token: string) {
  return connectSocketClient(token);
}

export function disconnectSocket() {
  disconnectSocketClient();
}
