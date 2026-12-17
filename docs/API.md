# Dokumentasi REST API Smart Gate-In

Base URL: `http://localhost:8000/api`

Dokumen ini menjelaskan API operasional. Contoh JSON bersifat ilustratif; identifier, timestamp, dan pesan respons dapat berbeda.

## Autentikasi

Kirim header `Accept: application/json` dan, untuk request body JSON, `Content-Type: application/json`. Endpoint terproteksi memerlukan `Authorization: Bearer <access_token>`.

### POST /login

```json
{
  "email": "operator@smartgate.test",
  "password": "SmartGate2026!",
  "device_name": "api-client"
}
```

Login berhasil menghasilkan HTTP 200 dengan informasi pengguna, `access_token`, `token_type`, dan `expires_at` dalam `data`. Kredensial tidak valid menghasilkan HTTP 401. Login dibatasi lima request per menit.

### GET /user

Mengembalikan profil operator yang terautentikasi.

### POST /logout

Mencabut access token yang sedang digunakan.

## Daftar endpoint

| Method | Path                        | Autentikasi     | Fungsi                         |
| ------ | --------------------------- | --------------- | ------------------------------ |
| POST   | `/login`                    | Publik          | Mendapatkan access token       |
| GET    | `/user`                     | Bearer          | Profil operator aktif          |
| POST   | `/logout`                   | Bearer          | Mencabut token                 |
| GET    | `/tickets`                  | Bearer          | Pencarian dan pagination tiket |
| POST   | `/tickets`                  | Bearer          | Membuat tiket                  |
| GET    | `/tickets/{id}`             | Bearer          | Detail tiket                   |
| GET    | `/tickets/{id}/pdf`         | Bearer          | Mengunduh gate pass PDF        |
| POST   | `/gate/scan`                | Bearer          | Memproses pemindaian gate-in   |
| GET    | `/integration-logs`         | Bearer          | Monitoring integrasi           |
| GET    | `/gate-captures`            | Bearer          | Metadata snapshot CCTV         |
| GET    | `/gate-captures/{id}/image` | Bearer          | Gambar snapshot privat         |
| POST   | `/mock/coarri`              | Integration key | Simulasi webhook               |
| POST   | `/mock/barrier`             | Integration key | Simulasi palang                |

## Manajemen tiket

### GET /tickets

Contoh: `/tickets?search=MSCU&status=PENDING&page=1&per_page=10`

Parameter yang didukung: `search`, `status` (`PENDING` atau `SCANNED_IN`), `page`, `per_page` (maksimal 100), `sort` (`created_at`, `ticket_code`, `container_number`, `status`), `direction` (`asc`, `desc`).

### POST /tickets

```json
{
  "container_number": "TEST-API-001",
  "truck_plate": "B 1234 ABC",
  "driver_name": "Demo Driver"
}
```

Menghasilkan HTTP 201 jika tiket berhasil dibuat. Server menghasilkan kode tiket dan status awal `PENDING`. Nomor kontainer harus unik. Kode tiket, status, dan timestamp pemindaian tidak boleh ditentukan oleh client.

Resource tiket mencakup `id`, `ticket_code`, `container_number`, `truck_plate`, `driver_name`, `status`, `scanned_at`, `created_at`, `updated_at`, dan `pdf_url`.

### GET /tickets/{id}

Gunakan ID tiket numerik. Menghasilkan HTTP 200 atau HTTP 404 jika tiket tidak ditemukan.

### GET /tickets/{id}/pdf

Mengembalikan gate pass PDF dalam format biner. QR Code berisi kode tiket. Respons sukses bukan JSON.

## Gate scanner

### POST /gate/scan

```json
{
  "ticket_code": "SGI-DEMO-0001"
}
```

Menghasilkan HTTP 200 jika diterima, HTTP 404 jika tiket tidak ditemukan, atau HTTP 409 jika tiket sudah dipindai. Tiket yang diterima berstatus `SCANNED_IN` dengan timestamp pemindaian. Integrasi diproses secara asinkron; keberhasilan scan tidak berarti pengiriman ke sistem eksternal telah selesai.

Contoh respons pemindaian ganda:

```json
{
  "success": false,
  "message": "This ticket has already been scanned.",
  "code": "ALREADY_SCANNED",
  "data": null
}
```

## Monitoring

### GET /integration-logs

Mengembalikan catatan integrasi Coarri dan barrier. Catatan mencakup status, jumlah retry, payload request dan response, status respons, serta informasi kesalahan. Pencarian mendukung kode tiket, nomor kontainer, dan pelat kendaraan. Status integrasi mencakup `PENDING`, `PROCESSING`, `SUCCESS`, dan `FAILED`.

### GET /gate-captures

Mengembalikan metadata snapshot dan informasi tiket terkait. Catatan mencakup nama kamera, sumber, tipe snapshot, MIME type, ukuran file, dan timestamp pengambilan gambar.

### GET /gate-captures/{id}/image

Mengembalikan gambar biner melalui autentikasi dengan kebijakan cache private, no-store. Demo menggunakan gambar simulasi yang dihasilkan sistem.

## Integrasi mock internal

`POST /mock/coarri` dan `POST /mock/barrier` digunakan oleh queue worker. Keduanya memerlukan `X-Integration-Key`, bukan bearer token operator. Worker mengirim data event gate-in dan idempotency key. Coarri dikonfigurasi untuk menyimulasikan kegagalan sementara dalam pengujian retry. Endpoint ini bukan layanan eksternal nyata.

## Format respons

Respons JSON sukses menggunakan `success`, `message`, `data`, dan `meta` opsional untuk pagination. Respons kesalahan menggunakan `success: false`, `message`, `code`, `data: null`, dan `errors` opsional untuk validasi.

| HTTP status | Keterangan                            |
| ----------- | ------------------------------------- |
| 200         | Operasi berhasil                      |
| 201         | Tiket berhasil dibuat                 |
| 401         | Autentikasi gagal atau tidak tersedia |
| 403         | Akses dilarang                        |
| 404         | Resource tidak ditemukan              |
| 409         | Konflik, termasuk pemindaian ganda    |
| 422         | Validasi request gagal                |
| 429         | Batas request terlampaui              |
| 500         | Kesalahan server tidak terduga        |

## Contoh penggunaan PowerShell

```powershell
$base = 'http://localhost:8000/api'
$body = @{email='operator@smartgate.test';password='SmartGate2026!';device_name='api-demo'} | ConvertTo-Json
$login = Invoke-RestMethod -Uri "$base/login" -Method Post -ContentType 'application/json' -Headers @{Accept='application/json'} -Body $body
$headers = @{Accept='application/json';Authorization="Bearer $($login.data.access_token)"}
Invoke-RestMethod -Uri "$base/tickets?per_page=5" -Headers $headers
$scan = @{ticket_code='SGI-DEMO-0001'} | ConvertTo-Json
Invoke-RestMethod -Uri "$base/gate/scan" -Method Post -ContentType 'application/json' -Headers $headers -Body $scan
```

Gunakan tiket berstatus PENDING untuk contoh scan. Pemindaian ulang diharapkan menghasilkan HTTP 409. Kredensial demo tidak boleh digunakan kembali pada lingkungan produksi.
