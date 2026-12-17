# Smart Gate-In

Smart Gate-In adalah aplikasi simulasi penerimaan kontainer pada gerbang masuk Tempat Penimbunan Sementara (TPS) berbasis Docker. Aplikasi mengelola tiket muatan, mencegah pemindaian ganda, menghasilkan gate pass PDF dengan QR Code, dan memproses simulasi integrasi eksternal secara asinkron.

## Fitur utama

- Pembuatan tiket, pencarian, filter, pagination, dan detail tiket.
- Autentikasi operator menggunakan Laravel Sanctum.
- Validasi gate-in atomik dengan transaksi PostgreSQL dan row-level locking.
- Redis Queue untuk webhook Coarri, pembukaan palang otomatis, dan simulasi snapshot CCTV.
- Monitoring integrasi, riwayat retry, dan pratinjau gambar terproteksi.
- Gate pass PDF siap cetak dengan QR Code berisi kode tiket.
- Portal operator Next.js responsif dengan manifest PWA, service worker, dan offline fallback.

## Instalasi dan menjalankan aplikasi

Prasyarat: Git, Docker Engine atau Docker Desktop, dan Docker Compose v2 atau lebih baru. Koneksi internet diperlukan untuk pengunduhan image dan dependensi pertama kali. Pastikan port host 3000, 8000, dan 5433 tersedia.

Dari direktori utama repository, jalankan:

```sh
docker compose up -d --build
```

Service `backend-init` menyiapkan environment Laravel, memasang dependensi Composer, membuat application key jika belum tersedia, menjalankan migration, dan mengisi data demo. Tunggu hingga initialization selesai dengan exit code 0.

```sh
docker compose ps -a
docker compose logs backend-init
```

| Service             | Alamat / fungsi                                 |
| ------------------- | ----------------------------------------------- |
| Portal operator     | http://localhost:3000                           |
| Laravel API         | http://localhost:8000/api                       |
| Backend healthcheck | http://localhost:8000/up                        |
| PostgreSQL          | 127.0.0.1:5433 (host), postgres:5432 (internal) |
| Redis               | redis:6379 (internal)                           |
| Queue worker        | Pemrosesan job Redis di latar belakang          |

Akun operator demo (khusus pengembangan lokal):

- Email: `operator@smartgate.test`
- Password: `SmartGate2026!`

Database baru berisi lima tiket demo berstatus `PENDING`, dari `SGI-DEMO-0001` hingga `SGI-DEMO-0005`.

### Konflik port

Port PostgreSQL pada host menggunakan 5433 secara default dan dapat diubah tanpa mengubah port internal database. Contoh PowerShell:

```powershell
$env:POSTGRES_HOST_PORT = "5434"
docker compose up -d --no-build
```

Untuk inspeksi database, gunakan database `smart_gate_in`, username `smartgate`, dan password `smartgate_dev123` (khusus demo). Konfigurasi internal Laravel tetap menggunakan host `postgres` dan port `5432`.

### Menghentikan dan menjalankan ulang aplikasi

```sh
docker compose down
docker compose up -d
```

Named volume mempertahankan data PostgreSQL, Redis, dependensi Composer, dan hasil snapshot. Jangan gunakan `docker compose down -v` kecuali memang ingin menghapus seluruh data volume proyek.

## Arsitektur sistem

```mermaid
flowchart LR
    U[Browser operator] --> F[Next.js PWA / BFF]
    F --> A[Laravel REST API]
    A --> P[(PostgreSQL)]
    A --> R[(Redis Queue)]
    R --> W[Laravel Queue Worker]
    W --> M[Mock Coarri / Barrier API]
    W --> P
    W --> S[(Penyimpanan snapshot privat)]
    A --> S
```

Backend memisahkan controller HTTP, validasi request, resource, service, model, dan background job. Frontend menggunakan Next.js, React, TypeScript, dan TanStack Query. PostgreSQL menyimpan data transaksional, sedangkan Redis menangani antrean job. Backend for Frontend (BFF) menyimpan token Sanctum dalam cookie HttpOnly dan meneruskan request operasional terautentikasi ke Laravel.

## Alur gate-in dan concurrency control

1. Operator membuat tiket dengan nomor kontainer unik dan kode tiket yang dihasilkan sistem. Status awal adalah `PENDING`.
2. Operator mengunduh gate pass PDF dan memindai atau memasukkan kode tiket melalui scanner.
3. `GateScanService` memulai transaksi database dan mengambil tiket menggunakan `lockForUpdate()`.
4. Tiket yang tidak ditemukan menghasilkan HTTP 404. Tiket yang sudah dipindai menghasilkan HTTP 409 (`ALREADY_SCANNED`).
5. Request yang diterima mengubah status menjadi `SCANNED_IN`, mencatat `scanned_at`, dan membuat integration log Coarri serta barrier berstatus `PENDING` dalam transaksi yang sama.
6. Setelah commit, dispatcher mengirim job asinkron. Request eksternal tidak menahan row lock tiket.
7. Worker memproses integrasi dan menghasilkan simulasi snapshot kamera depan.

Unique constraint melindungi kode tiket, nomor kontainer, dan identitas integrasi. Request bersamaan pada tiket yang sama diproses secara serial pada baris yang dikunci sehingga request berikutnya membaca status hasil commit. Transaksi mengizinkan hingga tiga percobaan untuk kesalahan concurrency database yang dapat diulang.

Simulasi membatasi satu tiket untuk setiap nomor kontainer. Siklus gate-out dan masuk kembali pada sistem nyata membutuhkan model keunikan yang berbeda.

## Pemrosesan antrean

| Job                    | Tanggung jawab                                    |
| ---------------------- | ------------------------------------------------- |
| `SendCoarriWebhookJob` | Simulasi pengiriman event Coarri                  |
| `OpenBarrierGateJob`   | Simulasi pembukaan palang otomatis                |
| `CaptureGateImageJob`  | Menghasilkan dan menyimpan snapshot CCTV simulasi |

Integration log mencatat request, response, status, jumlah retry, dan idempotency key. Integration attempt menyimpan hasil setiap percobaan request. Konfigurasi demo sengaja menggagalkan dua percobaan awal Coarri untuk menunjukkan retry mechanism. CCTV dan palang merupakan simulasi, bukan integrasi perangkat fisik.

## Pengujian dan verifikasi

### Fresh installation

Clone lokal baru berhasil dibangun dan dijalankan pada Windows dengan Docker Desktop. Konflik port host 5432 diselesaikan dengan mapping PostgreSQL ke 5433. Initialization selesai dengan exit code 0, lima migration berhasil dijalankan, lima tiket demo berstatus PENDING tersedia, backend dan Redis healthy, serta frontend dan worker berhasil berjalan. Port configurable kemudian di-commit; pengujian ulang satu perintah dari clone kosong pada commit terakhir tersebut belum tercatat.

### Pengujian pemindaian paralel

Jalankan dari direktori utama repository melalui PowerShell saat aplikasi aktif:

```powershell
$body = @{ email = 'operator@smartgate.test'; password = 'SmartGate2026!'; device_name = 'concurrency-test' } | ConvertTo-Json
$login = Invoke-RestMethod -Uri 'http://localhost:8000/api/login' -Method Post -ContentType 'application/json' -Headers @{Accept='application/json'} -Body $body
$token = $login.data.access_token
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tests\concurrency.ps1 -Token $token -Requests 10
```

Script membuat tiket pengujian baru dan menyinkronkan request paralel dengan waktu mulai bersama. Pengujian mengubah database demo dan memicu background job.

Hasil aktual (17 Desember 2026, environment baru, tiket ID 6):

| Metrik              | Hasil                        |
| ------------------- | ---------------------------- |
| Request paralel     | 10                           |
| Diterima            | 1 (HTTP 200)                 |
| Ditolak             | 9 (HTTP 409 ALREADY_SCANNED) |
| Hasil tidak terduga | 0                            |
| Status akhir        | SCANNED_IN                   |
| Coarri              | SUCCESS, HTTP 200, 2 retry   |
| Barrier             | SUCCESS, HTTP 200, 0 retry   |
| Snapshot            | MOCK / FRONT, 55.296 byte    |
| Failed jobs         | 0                            |

Hasil tersebut merupakan pengujian fungsional aktual, bukan benchmark throughput.

```sh
docker compose logs --tail=60 queue-worker
docker compose exec backend php artisan queue:failed
docker compose exec backend php artisan migrate:status
```

### Verifikasi antarmuka secara manual

Login, periksa dashboard, buat tiket, lakukan pencarian dan filter, unduh PDF, verifikasi isi QR Code, pindai tiket, ulangi pemindaian untuk memeriksa penolakan, periksa integration log dan galeri CCTV, kemudian logout. Untuk memeriksa PWA, aktifkan mode offline pada browser developer tools dan navigasikan ke halaman aplikasi. Service worker menampilkan offline fallback, bukan mengizinkan transaksi gate-in secara offline.

## Dokumentasi API

Lihat [docs/API.md](docs/API.md) untuk daftar endpoint, autentikasi, dan contoh request.

## Keamanan dan keterbatasan

- Kredensial demo dan secret integrasi simulasi hanya untuk assessment lokal. Ganti sebelum deployment.
- Endpoint operasional memerlukan autentikasi Sanctum; endpoint mock menggunakan integration key. Frontend menggunakan cookie HttpOnly dan pemeriksaan origin untuk request mutasi.
- Gambar CCTV privat disajikan melalui endpoint terautentikasi. PWA tidak menyimpan respons API dalam cache.
- Docker menggunakan PHP development server multi-worker Laravel untuk simulasi lokal, bukan web server kelas produksi. Deployment produksi memerlukan HTTPS, pengamanan secret, kontrol akses yang sesuai, dan server produksi.
- Commit database dan dispatch Redis merupakan operasi terpisah. Kegagalan dispatch setelah commit dapat meninggalkan integration log berstatus PENDING. Transactional outbox dan reconciliation worker dapat meningkatkan jaminan delivery. Integrasi eksternal perlu menghormati idempotency key.
- Perangkat fisik, CCTV langsung, sinkronisasi scan offline, dan deployment produksi berada di luar cakupan simulasi.

## Struktur repository

```text
backend/       Laravel API, model, service, job, dan migration
frontend/      Portal operator Next.js dan PWA
docker/        Konfigurasi container PHP
tests/         Pengujian pemindaian paralel
docs/          Dokumentasi API
docker-compose.yml
```
