type TabSyncMessage =
  | { type: 'NOTIFICATION_READ'; id: string }
  | { type: 'AUTH_LOGOUT' };

let channel: BroadcastChannel | null = null;

export function getTabSyncChannel(): BroadcastChannel | null {
  if (typeof window === 'undefined') return null;
  if (!channel && 'BroadcastChannel' in window) {
    channel = new BroadcastChannel('smart_waste_tab_sync');
  }
  return channel;
}

export function broadcastTabMessage(msg: TabSyncMessage) {
  const ch = getTabSyncChannel();
  if (ch) {
    ch.postMessage(msg);
  }
}

export function listenTabMessages(callback: (msg: TabSyncMessage) => void) {
  const ch = getTabSyncChannel();
  if (!ch) return () => {};

  const handler = (event: MessageEvent<TabSyncMessage>) => {
    if (event.data) {
      callback(event.data);
    }
  };

  ch.addEventListener('message', handler);
  return () => {
    ch.removeEventListener('message', handler);
  };
}
