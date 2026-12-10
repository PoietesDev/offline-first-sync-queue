import type { BatchResultItem, OrderRecord, OutboxEvent, SyncEventRecord } from '../types/sync';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000/api/v1';

export const sendBatchSync = async (
  deviceId: string,
  events: OutboxEvent[]
): Promise<{ success: boolean; results: BatchResultItem[] }> => {
  const res = await fetch(`${API_BASE}/sync/batch`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-device-id': deviceId
    },
    body: JSON.stringify({ deviceId, events })
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Gagal menyinkronkan batch ke server');
  }
  return data;
};

export const fetchOrders = async (): Promise<OrderRecord[]> => {
  const res = await fetch(`${API_BASE}/sync/orders`);
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Gagal mengambil data order');
  }
  return data.orders;
};

export const fetchSyncStatus = async (): Promise<SyncEventRecord[]> => {
  const res = await fetch(`${API_BASE}/sync/status`);
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Gagal mengambil log sinkronisasi');
  }
  return data.events;
};