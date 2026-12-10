# Offline-First Sync Queue Demo

Simulasi pola sinkronisasi data dari klien yang beroperasi dalam kondisi jaringan tidak stabil (*offline-first*) menuju *backend* **Node.js + Express + Sequelize + MySQL** dan *frontend* **React + TypeScript + Vite + Tailwind CSS**, dengan fokus pada **local outbox queue**, **idempotent batch ingestion**, dan **penanganan konflik versi data**.

## Masalah Teknis Yang Disimulasikan
Pada aplikasi operasional (seperti kasir multi-terminal atau pencatatan transaksi lapangan), koneksi ke server dapat terputus sementara. Jika klien langsung gagal menyimpan atau mengirim ulang *payload* yang sama tanpa penanda unik, data bisa hilang atau tercatat ganda saat jaringan kembali normal.

## Tampilan Antarmuka (UI)

<!-- Ganti path gambar di bawah sesuai file screenshot yang kamu simpan di repo, mis. docs/ui-preview.png -->
![Tampilan Antarmuka Offline-First Sync Queue](docs/ui-preview.png)

> **Catatan:** Simpan tangkapan layar (*screenshot*) UI aplikasi ke folder `docs/ui-preview.png` (atau sesuaikan *path* gambar di atas), lalu *commit* dan *push* ke GitHub agar gambar tampil di halaman repositori.

## Fitur Utama
- **Network Mode Simulation & Local Outbox:** Mengalihkan mode *Online / Offline*, menyimpan transaksi di antrean lokal saat *offline*, lalu mengirim *batch* ke `/api/v1/sync/batch` saat koneksi kembali tersedia.
- **Idempotency Guard:** Mencegah pemrosesan ganda menggunakan `idempotencyKey` unik (`SYNCED` pada pengiriman pertama, `DUPLICATE_IGNORED` saat payload yang sama dikirim ulang).
- **Optimistic Version Conflict Detection:** Mendeteksi ketidaksesuaian versi data (`clientVersion` vs versi `OrderRecord` di server) pada aksi `UPDATE_ORDER` dan mencatatnya sebagai `CONFLICT`.
- **Consistent API & Error Handling:** Format respons JSON seragam, *rate limiting* dengan `Retry-After`, serta *error handler* terpusat.

## Tech Stack
- **Backend:** Node.js, Express, Sequelize ORM, MySQL (`mysql2`), `dotenv`, `cors`
- **Frontend:** React, TypeScript, Vite, Tailwind CSS

## Struktur Proyek
```text
offline-first-sync-queue/
├── docs/
│   └── ui-preview.png          # Screenshot antarmuka (opsional, tambahkan sebelum push)
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── hooks/
    │   ├── services/
    │   ├── types/
    │   ├── App.tsx
    │   └── index.css
    └── package.json