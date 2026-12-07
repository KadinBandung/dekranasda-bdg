# Katalog Dekranasda Kota Bandung

Next.js App Router, TypeScript, CSS terpisah, Lenis desktop, Supabase untuk deployment.

## Menjalankan lokal

Gunakan Node.js 24 LTS dan npm.

```sh
npm install
npm run dev
```

Buka http://127.0.0.1:3000. Dashboard: http://127.0.0.1:3000/admin.
Akun development ada di `.env.local`, tidak dimasukkan Git. Data produk dan sesi tersimpan
di `.local/catalog.sqlite`; foto unggahan di `.local/uploads/`. Perubahan bertahan setelah restart.
Mode lokal hanya aktif dengan `LOCAL_DEMO=true`, `NODE_ENV=development`, dan di luar Vercel.
Production tanpa konfigurasi Supabase tidak mengaktifkan akses lokal.

Untuk membuka katalog dengan Supabase dari komputer sendiri, edit `.env.local` lalu isi dua variabel Supabase di tabel berikut dan set `LOCAL_DEMO=false`. Jika `.env.local` belum ada, salin dari [`.env.example`](.env.example). Restart `npm run dev` setelah edit. Mode ini mengakses data proyek Supabase yang lo isi, termasuk saat menyimpan atau mengarsipkan produk.

| Variabel | Nilai dan asal | Pemakaian |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | **Supabase → Connect → Project URL**, seperti `https://project-ref.supabase.co` | Vercel dan lokal saat memakai Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | **Supabase → Settings → API Keys → Publishable key**, awalan `sb_publishable_` | Vercel dan lokal saat memakai Supabase |
| `LOCAL_DEMO` | `true` dengan dua nilai Supabase kosong untuk demo SQLite | Lokal |
| `LOCAL_ADMIN_EMAIL` | Email login demo yang lo tentukan | Lokal saat demo SQLite |
| `LOCAL_ADMIN_PASSWORD` | Kata sandi demo yang lo tentukan | Lokal saat demo SQLite |

Kedua variabel Supabase harus dari proyek yang sama. Login admin untuk production memakai akun yang dibuat di **Supabase Authentication → Users**. [Panduan API keys](https://supabase.com/docs/guides/getting-started/api-keys).

## 1. Siapkan Supabase dan akun admin

1. Buka **SQL Editor** di proyek Supabase yang akan dipakai. Jalankan seluruh [`supabase/schema.sql`](supabase/schema.sql) sekali. SQL ini membuat `public.dekranasda_products`, `public.dekranasda_admins`, dan bucket `dekranasda-products`. Kalau nama sudah dipakai, transaksi berhenti tanpa menimpa data. Cek sumber benturan sebelum lanjut.
2. Buka **Authentication → Users → Add user → Create new user**. Isi alamat alias khusus admin yang valid dan kata sandi unik yang sudah disiapkan. Centang **Auto Confirm User** untuk akun buatan manual ini. Pakai alias yang lo kontrol kalau ingin bisa menerima email pemulihan. [Dokumentasi pengguna Supabase](https://supabase.com/docs/guides/auth/users).
3. Salin **User UID** dari baris pengguna itu. Ganti `UUID-DARI-AUTH-USERS` di query berikut dan jalankan di SQL Editor. Ulangi untuk setiap akun admin yang disetujui.

   ```sql
   insert into public.dekranasda_admins (user_id)
   values ('UUID-DARI-AUTH-USERS'::uuid)
   on conflict (user_id) do nothing;
   ```

4. Ambil **Project URL** dari dialog **Connect** dan **Publishable key** dari **Settings → API Keys**. Simpan dua nilai itu untuk proyek Vercel Graha. [Dokumentasi API keys](https://supabase.com/docs/guides/getting-started/api-keys).

Email dan kata sandi disimpan lewat Supabase Auth. Tabel admin hanya menyimpan UUID. Awalan tabel dan bucket memisahkan objek katalog, sedangkan Auth, API keys, pengaturan signup, dan kuota tetap dipakai bersama di proyek itu. Ubah pengaturan Auth global hanya jika cocok untuk semua aplikasi. [Pengaturan Auth](https://supabase.com/docs/guides/auth/general-configuration) dan [kuota Supabase Free](https://supabase.com/pricing).

Schema ini untuk instalasi baru Dekranasda di proyek bersama. Kalau versi lama sudah terpasang dengan tabel `public.products`, `public.admins`, atau bucket `products`, cek kepemilikannya. Jika berisi data Dekranasda, pertahankan versi lama saat menyalin baris yang dipilih dan memindahkan salinan foto lewat Storage API ke bucket baru. Perbarui URL foto, lalu verifikasi data sebelum mengalihkan deploy. Jika perlu rollback, gunakan build lama dengan objek lamanya. Data demo SQLite tetap di lokal. Isi katalog production lewat dashboard admin.

## 2. Push dari akun GitHub lo

Buat repo **private** kosong di akun lo, tanpa README atau commit awal. Jalankan di PowerShell dan ganti `USERNAME-LO` dengan username GitHub lo.

```powershell
Set-Location C:\TACTLINK\DEKRANASDA
git init -b main
git check-ignore .env.local .local/catalog.sqlite .vercel/project.json
git add .
git diff --cached --name-only
```

Periksa daftar file sebelum commit. Pastikan `.env.local`, database `.local`, `.vercel`, dan file berisi kredensial tidak ikut. `package-lock.json`, `supabase/schema.sql`, dan `.env.example` perlu ikut. `.gitignore` berlaku untuk file yang belum terlacak, jadi periksa juga file sensitif yang pernah masuk Git sebelum push. Kalau repo sudah punya `origin`, cek dengan `git remote -v` dan pakai URL yang benar tanpa menambahkan remote kedua.

```powershell
git commit -m "Siapkan katalog Dekranasda"
git remote add origin https://github.com/USERNAME-LO/dekranasda.git
git push -u origin main
```

Jika Git meminta identitas commit, isi `git config user.name` dan `git config user.email` dengan identitas dari akun GitHub lo. Setelah push, buka **Settings → Collaborators → Add people**, pilih akun GitHub Graha, lalu minta Graha menerima undangan. [Panduan collaborator GitHub](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/repository-access-and-collaboration/inviting-collaborators-to-a-personal-repository).

## 3. Deploy dari akun Vercel Graha

Graha bisa clone repo sebagai collaborator dan deploy **manual dari source** lewat Vercel CLI. Vercel mensyaratkan pemilik repo untuk import repo personal dan membatasi auto-deploy commit repo private di Hobby. Hobby ditujukan untuk penggunaan pribadi nonkomersial. Cek kelayakan sebelum memakai paket itu untuk katalog resmi. [Import repo, aturan Hobby, dan CLI](https://vercel.com/docs/git/vercel-for-github) · [Ketentuan penggunaan](https://vercel.com/docs/limits/fair-use-guidelines) · [Deploy dari CLI](https://vercel.com/docs/projects/deploy-from-cli).

1. Di komputer Graha, setelah undangan GitHub diterima, jalankan:

   ```powershell
   git clone https://github.com/USERNAME-LO/dekranasda.git
   Set-Location dekranasda
   npx vercel login
   npx vercel link
   ```

2. Saat `link`, pilih scope akun **Graha**. Buat atau pilih project `dekranasda`. Jika ditanya mau menyambungkan repo Git, pilih **No** untuk deploy manual.
3. Di dashboard Vercel project, pilih preset **Next.js** dan Node.js **24.x**. Pada **Settings → Environment Variables**, set `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` untuk **Production**. Mode demo lokal tetap mati di Vercel. Password admin dan secret/service-role key tidak perlu dimasukkan ke Vercel.
4. Jalankan `npx vercel deploy --prod`. Buka URL hasil deploy, cek katalog dan `/admin/login`, lalu coba upload dan simpan produk sebagai draft. Cek dari sesi tanpa login bahwa draft tidak muncul dan dashboard tertutup. Setelah produk diterbitkan, cek foto, detail, dan tombol WhatsApp.
5. Saat lo push update ke `main`, Graha menjalankan `git pull --ff-only` di clone yang sama, lalu `npx vercel deploy --prod` lagi.

Katalog hanya membaca produk tayang. Dashboard, penyimpanan, perubahan status, dan unggahan
memeriksa akses admin di server. RLS juga membatasi akses database dan Storage. Bucket foto
bersifat publik: gunakan hanya foto produk yang memang boleh dipublikasikan. Draft tidak
menyembunyikan file foto yang URL-nya sudah diketahui.

Upload memeriksa isi gambar dengan Sharp, membatasi ukuran/piksel, menghapus metadata,
dan mengodekan ulang sebagai WebP. File yang dilepas dari formulir tetap disimpan agar
tidak menghapus foto yang mungkin digunakan produk lain; bersihkan aset tak terpakai
sebelum volume penyimpanan besar.

## Keamanan

SQLite memakai prepared statements dengan parameter terikat; Supabase memakai API query
dan RLS tanpa service-role key. Input produk, ID, status, nomor WA, dan referensi foto
divalidasi di server. Modul autentikasi dan akses data ditandai `server-only`.
Unggahan dibatasi saat membaca stream, termasuk request tanpa `Content-Length`.
HTML memakai CSP dengan nonce acak per request, tanpa izin inline script; inline style
tetap diizinkan untuk animasi UI. Respons HTML dan upload tidak disimpan cache bersama.
Production mengirim HSTS; hosting wajib HTTPS.

Sebelum peluncuran, periksa RLS dengan akun anonim, pengguna non-admin, dan admin
di proyek Supabase asli. Periksa batas percobaan login di Supabase Auth. Jika memakai
CAPTCHA, integrasikan widget dan token di formulir sebelum mengaktifkan kewajibannya;
limiter aplikasi berada di memori proses sehingga tidak berlaku bersama antar-instance
Vercel. Gunakan kata sandi admin unik yang kuat. Aktifkan
MFA akun pengelola GitHub, Vercel, dan Supabase. Jangan masukkan `.env.local`, `.local`,
atau secret/service-role key ke Git. Publishable key memang boleh terlihat publik,
tetapi akses datanya harus selalu dibatasi RLS.

Bucket produk bersifat publik dan admin bisa mengubah katalog. Pengujian lokal tidak
membuktikan konfigurasi cloud aman; dependency dan konfigurasi akses perlu ditinjau
lagi setelah deployment dan secara berkala. Tidak ada jaminan bebas serangan.

## Pemeriksaan

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:ui
```

Tes UI memerlukan server development aktif di 127.0.0.1:3000 dan Chromium Playwright.
Tes admin memakai akun dari `.env.local` dan membersihkan produk tes setelah selesai.

## Aset dan desain

Font lokal: Manrope untuk antarmuka; Cormorant Garamond regular/italic untuk judul.
Font didistribusikan dengan SIL Open Font License, lihat `public/licenses/`.
Palet ivory, blush, cranberry, champagne, espresso; desktop 3-4 kolom, tablet 3, HP 2.
Lenis hanya di desktop dengan pointer halus dan tanpa preferensi reduced motion.

Foto, nama produk, harga, deskripsi, dan nomor WA contoh diambil dari
https://dekranasda.bandung.go.id/produk untuk pratinjau lokal; bukan inventaris terverifikasi.
Sumber tiap produk disimpan di `src/data/products.json`. Konfirmasikan hak penggunaan foto
serta data/kontak sebelum peluncuran. Logo PNG 4K di `assets/` merupakan hasil upscale,
versi web yang lebih kecil berada di `public/brand/`.

Vercel Hobby memiliki batas personal/nonkomersial. Supabase Free memiliki batas database,
Storage, transfer, dan jeda setelah tidak aktif. Pastikan paket sesuai sebelum peluncuran resmi.

## Batas scope

Tidak ada keranjang, checkout, akun pembeli, ulasan, atau manajemen stok. Pemesanan
langsung ke WhatsApp UMKM. Tidak ada push GitHub atau deployment otomatis dari workspace ini.
