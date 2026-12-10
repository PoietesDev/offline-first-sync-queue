import { useCallback, useEffect, useState } from 'react';
import { fetchOrders, fetchSyncStatus, sendBatchSync } from '../services/api';
import type { BatchResultItem, OrderRecord, OutboxEvent, SyncEventRecord } from '../types/sync';

const STORAGE_KEY = 'arca_offline_outbox_v1';
const DEVICE_ID = 'POS-KASIR-01';

export const useOfflineQueue = () => {
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [outbox, setOutbox] = useState<OutboxEvent[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [syncLogs, setSyncLogs] = useState<SyncEventRecord[]>([]);
  const [lastResults, setLastResults] = useState<BatchResultItem[]>([]);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(outbox));
  }, [outbox]);

  const refreshServerData = useCallback(async () => {
    try {
      const [orderList, logList] = await Promise.all([fetchOrders(), fetchSyncStatus()]);
      setOrders(orderList);
      setSyncLogs(logList);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat data server');
    }
  }, []);

  const flushQueue = useCallback(
    async (customEvents?: OutboxEvent[], removeSentFromOutbox = true) => {
      if (!isOnline) return;
      const queueToSend = customEvents ?? outbox;
      if (queueToSend.length === 0) return;

      setIsSyncing(true);
      setErrorMsg(null);
      try {
        const res = await sendBatchSync(DEVICE_ID, queueToSend);
        setLastResults(res.results);

        if (removeSentFromOutbox && !customEvents) {
          setOutbox([]);
        }
        await refreshServerData();
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Sinkronisasi gagal');
      } finally {
        setIsSyncing(false);
      }
    },
    [isOnline, outbox, refreshServerData]
  );

  useEffect(() => {
    if (isOnline) {
      refreshServerData();
      if (outbox.length > 0) {
        flushQueue();
      }
    }
  }, [isOnline]);

  const enqueueEvent = useCallback(
    async (draft: Omit<OutboxEvent, 'idempotencyKey' | 'clientCreatedAt'>) => {
      const newEvent: OutboxEvent = {
        ...draft,
        idempotencyKey: `idem-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        clientCreatedAt: new Date().toISOString()
      };

      if (!isOnline) {
        setOutbox((prev) => [...prev, newEvent]);
        return;
      }

      await flushQueue([newEvent], false);
    },
    [isOnline, flushQueue]
  );

  const replayLastEventAsDuplicate = useCallback(async () => {
    const latestLog = syncLogs[0];
    if (!latestLog || !isOnline) return;

    const duplicatePayload: OutboxEvent = {
      idempotencyKey: latestLog.idempotencyKey,
      actionType: latestLog.actionType,
      orderCode: latestLog.orderCode,
      customerName: 'Replay Test',
      itemsSummary: 'Replay duplicate payload',
      totalAmount: 25000,
      paymentStatus: 'PAID',
      clientVersion: latestLog.clientVersion,
      clientCreatedAt: latestLog.createdAt
    };

    await flushQueue([duplicatePayload], false);
  }, [syncLogs, isOnline, flushQueue]);

  return {
    deviceId: DEVICE_ID,
    isOnline,
    setIsOnline,
    outbox,
    orders,
    syncLogs,
    lastResults,
    isSyncing,
    errorMsg,
    enqueueEvent,
    flushQueue: () => flushQueue(),
    replayLastEventAsDuplicate,
    refreshServerData
  };
};