import { type FormEvent, useState } from 'react';
import { useOfflineQueue } from './hooks/useOfflineQueue';
import type { ActionType, PaymentStatus } from './types/sync';

export default function App() {
  const {
    deviceId,
    isOnline,
    setIsOnline,
    outbox,
    orders,
    syncLogs,
    lastResults,
    isSyncing,
    errorMsg,
    enqueueEvent,
    flushQueue,
    replayLastEventAsDuplicate,
    refreshServerData
  } = useOfflineQueue();

  const [actionType, setActionType] = useState<ActionType>('CREATE_ORDER');
  const [orderCode, setOrderCode] = useState('ORD-1001');
  const [customerName, setCustomerName] = useState('Pelanggan Kasir');
  const [itemsSummary, setItemsSummary] = useState('2x Kopi Susu, 1x Roti Bakar');
  const [totalAmount, setTotalAmount] = useState('45000');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('PAID');
  const [clientVersion, setClientVersion] = useState('1');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await enqueueEvent({
      actionType,
      orderCode: orderCode.trim(),
      customerName: customerName.trim() || 'Umum',
      itemsSummary: itemsSummary.trim(),
      totalAmount: Number(totalAmount) || 0,
      paymentStatus,
      clientVersion: Number(clientVersion) || 1
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header & Network Toggle */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Offline-First Sync Queue</h1>
            <p className="text-sm text-slate-400">
              Device: <span className="font-mono text-sky-400">{deviceId}</span> · Idempotency &amp; Optimistic Version Guard
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                isOnline ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
              }`}
            >
              {isOnline ? 'ONLINE' : 'OFFLINE (QUEUEING)'}
            </span>
            <button
              type="button"
              onClick={() => setIsOnline((prev) => !prev)}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-slate-800 hover:bg-slate-700 border border-slate-700 cursor-pointer"
            >
              {isOnline ? 'Simulasikan Offline' : 'Kembali Online & Sync'}
            </button>
          </div>
        </header>

        {errorMsg && (
          <div className="p-3 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-200 text-sm">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Form Input Transaksi */}
          <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-lg font-semibold">Input Transaksi / Event</h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Aksi</label>
                <select
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value as ActionType)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
                >
                  <option value="CREATE_ORDER">CREATE_ORDER</option>
                  <option value="UPDATE_ORDER">UPDATE_ORDER</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Kode Order</label>
                <input
                  type="text"
                  value={orderCode}
                  onChange={(e) => setOrderCode(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Pelanggan</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Client Version</label>
                <input
                  type="number"
                  min={1}
                  value={clientVersion}
                  onChange={(e) => setClientVersion(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Ringkasan Item</label>
              <input
                type="text"
                value={itemsSummary}
                onChange={(e) => setItemsSummary(e.target.value)}
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Total (Rp)</label>
                <input
                  type="number"
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Status Bayar</label>
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
                >
                  <option value="PAID">PAID</option>
                  <option value="PENDING">PENDING</option>
                  <option value="VOID">VOID</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSyncing}
              className="w-full py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-50 font-medium text-sm cursor-pointer"
            >
              {isOnline ? 'Kirim Langsung ke Server' : 'Simpan ke Outbox Lokal'}
            </button>
          </form>

          {/* Local Outbox & Quick Test Controls */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Local Outbox ({outbox.length})</h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => flushQueue()}
                  disabled={!isOnline || outbox.length === 0 || isSyncing}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 cursor-pointer"
                >
                  {isSyncing ? 'Syncing...' : 'Flush Queue'}
                </button>
                <button
                  type="button"
                  onClick={replayLastEventAsDuplicate}
                  disabled={!isOnline || syncLogs.length === 0 || isSyncing}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-slate-700 cursor-pointer"
                >
                  Tes Duplikat Terakhir
                </button>
              </div>
            </div>

            {outbox.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">Tidak ada antrean tertunda di perangkat lokal.</p>
            ) : (
              <ul className="space-y-2 max-h-48 overflow-y-auto">
                {outbox.map((ev) => (
                  <li key={ev.idempotencyKey} className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs">
                    <div className="flex justify-between font-mono text-sky-300">
                      <span>{ev.orderCode} ({ev.actionType})</span>
                      <span>v{ev.clientVersion}</span>
                    </div>
                    <div className="text-slate-400 mt-1">{ev.itemsSummary} · Rp {ev.totalAmount.toLocaleString('id-ID')}</div>
                    <div className="text-[11px] text-slate-500 font-mono mt-1 truncate">key: {ev.idempotencyKey}</div>
                  </li>
                ))}
              </ul>
            )}

            {lastResults.length > 0 && (
              <div className="pt-2 border-t border-slate-800 space-y-1.5">
                <div className="text-xs font-semibold text-slate-300">Hasil Batch Terakhir:</div>
                {lastResults.map((r, idx) => (
                  <div key={`${r.idempotencyKey}-${idx}`} className="text-xs flex items-center justify-between bg-slate-950 px-3 py-2 rounded-lg">
                    <span className="font-mono">{r.orderCode}</span>
                    <span className="font-semibold text-amber-300">
                      {r.status} {r.serverVersion ? `(v${r.serverVersion})` : ''}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Orders & Sync Log */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Order Records (Server)</h2>
              <button
                type="button"
                onClick={refreshServerData}
                className="text-xs text-sky-400 hover:underline cursor-pointer"
              >
                Refresh
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-2">Order</th>
                    <th className="py-2">Item</th>
                    <th className="py-2">Total</th>
                    <th className="py-2">Ver</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {orders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="py-2 font-mono text-sky-300">{ord.orderCode}</td>
                      <td className="py-2 text-slate-300">{ord.itemsSummary}</td>
                      <td className="py-2">Rp {Number(ord.totalAmount).toLocaleString('id-ID')}</td>
                      <td className="py-2 font-mono">v{ord.version}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <h2 className="text-lg font-semibold">Sync Event Log</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-2">Order</th>
                    <th className="py-2">Aksi</th>
                    <th className="py-2">Status</th>
                    <th className="py-2">Catatan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {syncLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-2 font-mono text-sky-300">{log.orderCode}</td>
                      <td className="py-2">{log.actionType}</td>
                      <td className="py-2 font-semibold text-amber-300">{log.status}</td>
                      <td className="py-2 text-slate-400">{log.conflictReason || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}