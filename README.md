# GlobalLogistics Shipping Monitor

Dummy shipping dashboard untuk tracking GPS dan monitoring shipment lokal. Data memakai API in-memory, jadi semua perubahan note akan reset saat server direstart.

## Run

```powershell
npm install
npm run dev
```

Buka aplikasi di:

```text
http://localhost:5317
```

API berjalan di:

```text
http://localhost:5318
```

Kalau port masih bentrok, jalankan server dan client terpisah:

```powershell
$env:PORT="5401"; npm run server
npm run client -- --port 5400
```

Jika memakai port API custom, ubah sementara target proxy di `vite.config.js` agar `/api` mengarah ke port API tersebut.

## Build

```powershell
npm run build
```

Output build ada di `dist/`.

## How To Test

1. Buka `http://localhost:5317` dan pastikan dashboard menampilkan sidebar, metrics, peta dummy, tabel shipment, dan detail shipment.
2. Klik shipment di tabel atau marker map. Panel kanan harus berubah mengikuti shipment yang dipilih.
3. Coba search dengan `Delayed`, lalu pastikan URL menjadi `?q=Delayed` dan tabel hanya menampilkan shipment yang cocok.
4. Buka detail `D-1234567`, isi field `Add location or handling update`, lalu submit. Note baru harus muncul di daftar operator updates.
5. Refresh halaman tanpa restart server. Note yang baru ditambahkan masih muncul karena tersimpan di memori server.
6. Ubah hash URL, misalnya `http://localhost:5317/#panel=Overview`, dan pastikan panel status di detail berubah mengikuti hash.
7. Cek API langsung:

```powershell
Invoke-RestMethod http://localhost:5318/api/shipments
Invoke-RestMethod http://localhost:5318/api/shipments/D-1234567
```

8. Test POST note lewat API:

```powershell
$body = @{ author = "Operations"; body = "Dock inspection completed" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:5318/api/shipments/D-1234567/notes -ContentType "application/json" -Body $body
```

## Notes

- Tidak memakai GPS asli, database, autentikasi, atau map eksternal.
- Backend hanya menyimpan data selama proses `npm run server` hidup.
