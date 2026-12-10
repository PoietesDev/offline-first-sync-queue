# Offline-First Sync Queue Demo

Simulasi pola sinkronisasi data dari klien yang beroperasi dalam kondisi jaringan tidak stabil (*offline-first*) menuju *backend* **Node.js + Express + Sequelize + MySQL**, dengan fokus pada **idempotency**, **batch ingestion**, dan **penanganan konflik data**.

## Masalah Teknis Yang Disimulasikan
Pada aplikasi operasional (seperti kasir multi-terminal atau pencatatan transaksi lapangan), koneksi ke server dapat terputus sementara. Jika klien langsung gagal menyimpan atau mengirim ulang *payload* yang sama tanpa penanda unik, data bisa hilang atau tercatat ganda saat jaringan kembali normal.

## Fitur Utama
- **Local Outbox Simulation:** Menyimpan event/transaksi secara berurutan di sisi klien saat status *offline* dan mengirimkannya dalam *batch* saat *online*.
- **Idempotency Guard:** Mencegah pemrosesan ganda menggunakan `idempotencyKey` / `clientEventId` unik per transaksi.
- **Conflict Detection & Resolution:** Mendeteksi perbedaan versi/status data saat sinkronisasi dan menandai kasus konflik secara eksplisit.
- **Consistent API & Error Handling:** Format respons JSON yang seragam serta penanganan *error* terpusat.

## Tech Stack
- **Runtime & Framework:** Node.js, Express
- **ORM & Database:** Sequelize ORM, MySQL
- **Testing:** (Sesuaikan dengan test runner yang dipakai, mis. Node test / Jest)

## Menjalankan Proyek Secara Lokal
1. Clone repositori ini:
   ```bash
   git clone PoietesDev/offline-first-sync-queue
   cd offline-first-sync-queue
