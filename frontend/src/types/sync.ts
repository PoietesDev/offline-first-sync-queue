export type ActionType = 'CREATE_ORDER' | 'UPDATE_ORDER';
export type PaymentStatus = 'PAID' | 'PENDING' | 'VOID';

export interface OutboxEvent {
  idempotencyKey: string;
  actionType: ActionType;
  orderCode: string;
  customerName: string;
  itemsSummary: string;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  clientVersion: number;
  clientCreatedAt: string;
}

export interface BatchResultItem {
  idempotencyKey: string;
  orderCode: string;
  status: 'SYNCED' | 'DUPLICATE_IGNORED' | 'CONFLICT' | 'REJECTED';
  reason?: string;
  serverVersion?: number;
}

export interface OrderRecord {
  id: number;
  orderCode: string;
  customerName: string;
  itemsSummary: string;
  totalAmount: string | number;
  paymentStatus: PaymentStatus;
  version: number;
  lastDeviceId: string;
  updatedAt: string;
}

export interface SyncEventRecord {
  id: number;
  idempotencyKey: string;
  deviceId: string;
  actionType: ActionType;
  orderCode: string;
  clientVersion: number;
  status: 'SYNCED' | 'CONFLICT' | 'REJECTED';
  conflictReason: string | null;
  createdAt: string;
}