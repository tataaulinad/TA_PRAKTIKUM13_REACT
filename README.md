# SiPustaka Web (ReactJS)

Frontend ReactJS (Vite + React Router + Tailwind CSS v4) untuk REST API SiPustaka (Laravel + Sanctum, Modul 11).

## Menjalankan
1. Jalankan backend Laravel: `php artisan serve` (http://localhost:8000). Pastikan `.env` Laravel berisi `FRONTEND_URL=http://localhost:5173`.
2. Salin `.env.example` menjadi `.env` (isi `VITE_API_URL=http://localhost:8000/api`).
3. `npm install`
4. `npm run dev` lalu buka http://localhost:5173

Build produksi: `npm run build` lalu `npm run preview`.

## Fitur
- Registrasi, login, logout (token Sanctum di localStorage, diperiksa lewat `GET /api/auth/me`)
- Daftar & detail buku publik; tambah/ubah/hapus buku setelah login
- Upload sampul (jpg/jpeg/png, maks. 2 MB) dengan pratinjau, `POST` + `_method=PATCH` untuk ubah
- Peminjaman: pinjam, daftar milik saya (ProtectedRoute), tandai Dikembalikan, hapus
- Semua request lewat satu fungsi `apiRequest()` di `src/api/client.js`
