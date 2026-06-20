# pwl6-miniproject

Mini Project Backend Bun.js + MySQL dengan CRUD UI menggunakan Tailwind CSS, **tanpa REST API** (server langsung render HTML, form submit langsung ke server — bukan fetch ke endpoint JSON).

Project ini adalah hasil perbaikan dari contoh `bun-crud-mahasiswa`, dengan perubahan utama:

## Apa yang diperbaiki dari contoh asli

1. **Tabel `jurusan` sekarang benar-benar dibuat** di `sql/database.sql` (di contoh asli tabel ini tidak pernah di-`CREATE`, jadi fitur Jurusan akan error kalau dijalankan apa adanya).
2. **Relasi `mahasiswa` ↔ `jurusan` sekarang foreign key beneran** (`jurusan_id INT`), bukan teks bebas yang diketik manual. Form tambah/edit mahasiswa sekarang pakai **dropdown** yang ambil data dari tabel `jurusan`.
3. **Hapus jurusan dicegah** kalau jurusan tersebut masih dipakai oleh mahasiswa (supaya data tidak jadi yatim/orphan).
4. **Header tabel di `mahasiswa.html` dibetulkan** (sebelumnya pakai tag `<tr>` berulang, harusnya `<th>`).
5. **Kredensial database tidak di-hardcode** lagi di `db.ts`, sekarang baca dari `.env`.

## Struktur

```
pwl6-miniproject/
├── db.ts                  # koneksi MySQL (pakai mysql2, baca dari .env)
├── index.ts                # semua routing & logic CRUD (Bun.serve native)
├── sql/database.sql        # schema + data awal
├── views/
│   ├── layout.html          # kerangka halaman (navbar + sidebar)
│   ├── mahasiswa.html        # daftar mahasiswa
│   ├── form.html              # form tambah/edit mahasiswa (dropdown jurusan)
│   ├── jurusan.html           # daftar jurusan
│   └── form-jurusan.html       # form tambah/edit jurusan
└── public/style.css         # (Tailwind dipakai lewat CDN di layout.html)
```

## Cara menjalankan

### 1. Install dependency

```bash
bun install
```

### 2. Siapkan database

Pastikan MySQL sudah jalan (lokal atau lewat Docker), lalu import schema:

```bash
mysql -u root -p < sql/database.sql
```

Kalau pakai Docker MySQL dari container, sesuaikan caranya (misal lewat `docker exec` atau tools seperti TablePlus/DBeaver).

### 3. Siapkan environment

```bash
cp .env.example .env
```

Edit `.env` sesuai konfigurasi MySQL kamu (host, user, password, nama database).

### 4. Jalankan server

```bash
bun run dev
```

Buka `http://localhost:8080` di browser.

## Alur fitur

- `/` — daftar mahasiswa (lengkap dengan nama jurusan, hasil JOIN)
- `/tambah` — form tambah mahasiswa (pilih jurusan dari dropdown)
- `/edit/:id` — form edit mahasiswa
- `/hapus/:id` — hapus mahasiswa
- `/jurusan` — daftar jurusan
- `/jurusan/tambah` — form tambah jurusan
- `/jurusan/edit/:id` — form edit jurusan
- `/jurusan/hapus/:id` — hapus jurusan (ditolak kalau masih dipakai mahasiswa)
