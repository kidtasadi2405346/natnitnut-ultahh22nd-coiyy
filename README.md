# habede-NANATT 💌

Interaktif ucapan ulang tahun bertema pinky retro-cute (Y2K / binder
aesthetic). Dibuat dengan HTML/CSS/JS murni — mudah dipasang di VS Code
dan dapat di-deploy sebagai situs statis (mis. GitHub Pages).

## Struktur Ringkas

```
habede-nanatt/
├── index.html          # HTML utama (slide 1..7)
├── style.css           # styling tema pastel / Y2K
├── script.js           # logika slide, musik, loader, dan integrasi WA
└── assets/             # gambar, gif, dan audio (mis. 22taylor.mp3)
   ├── 3.gif 4.gif 5.gif 10.gif 11.gif
   ├── 9.webp
   ├── nanatt.jpeg
   └── 22taylor.mp3
```

> Catatan: ada 7 slide setelah pembaruan: slide 1..6 konten utama, dan slide
> 7 adalah kolom balasan yang membuka WhatsApp.

## Cara Menjalankan (lokal)

Jalankan server statis sederhana lalu buka `http://localhost:8000`:

```bash
cd c:\Users\ADMIN\Documents\vscode\habede-NANATT
python -m http.server 8000
# atau: npx serve .
```

Beberapa fitur audio (autoplay) membutuhkan interaksi/gesture dari user
(mis. klik tombol buka) agar AudioContext tidak diblokir oleh browser.

## Ringkasan Fitur & Alur Slide (update)

1. **Slide 1 — Pesan Rahasia**: teks muncul dengan efek typewriter. Tombol
   "penasaran..." menuju slide 2; tombol "ngakk ah" memunculkan sticker.

2. **Slide 2 — Verifikasi Password**: OTP 6-digit, kode benar `220226`.
   Jika benar, audio context dibuka dan ada loading singkat sebelum slide 3.

3. **Slide 3 — Happy Birthday**: synth "Happy Birthday" dimainkan via Web
   Audio API (tidak memakai file). Kembang api canvas juga berjalan.
   Tombol "lanjut" di slide 3 sengaja dinonaktifkan sampai melodi selesai
   — mencegah pengguna melewatkan momen.

4. **Slide 4 — Make a Wish**: permintaan membuat wish, lalu tombol lanjut
   memunculkan overlay loading 10 detik sebelum membuka slide 5.

5. **Loading overlay (antara slide 4 → 5)**: full-screen loader 10 detik
   dengan countdown; pada detik ke-5 file `assets/22taylor.mp3` diputar.
   Saat audio mulai, judul lagu `22 By Taylor Swift` muncul dengan efek
   typewriter, plus animasi gelombang musik.

6. **Slide 5 & 6 — Surat Ucapan**: halaman surat (dua halaman) dengan
   kartu jurnal, foto berbingkai (polaroid) di pojok slide 5, dan efek
   typewriter untuk isi surat. Di slide 6 ada tombol untuk kembali ke
   slide 5 dan tombol lanjut ke fitur balasan.

7. **Slide 7 — Kolom Balasan (WhatsApp)**: textarea bertema Y2K/pink
   untuk menulis pesan. Tombol `Kirim` membuka WhatsApp ke nomor tujuan
   `+6281515189297` dengan isi pesan ter-encode; tombol `Kembali` kembali
   ke slide 6.

## Perubahan Penting (sejak versi awal)

- Menambahkan overlay loading yang memutar `assets/22taylor.mp3` pada detik
  ke-5.
- Judul lagu diketik hanya ketika audio mulai diputar.
- Tombol "buka dari awal lagi" dihapus; pengaturan ulang manual tidak lagi
  tersedia di UI.
- Foto slide 5 mendapat bingkai polaroid untuk estetika.
- Tombol "lanjut" di slide 3 dimatikan sampai melodi selesai (visual
  disabled + icon 🚫).
- Slide balasan WhatsApp (slide 7) ditambahkan.

## Kustomisasi Cepat

- Ganti `CORRECT_CODE` di `script.js` untuk kode OTP.
- Ubah teks surat di panggilan `typeText(...)` untuk slide 1/5/6.
- Ganti atau tambahkan file di `assets/` (termasuk `22taylor.mp3`).

## Deploy ke GitHub Pages (singkat)

1. Buat repo publik di GitHub dan push seluruh folder.
2. Di Settings → Pages set `Branch: main` dan folder `/ (root)` sebagai
   source.
3. Tunggu beberapa menit; situs akan tersedia di
   `https://<username>.github.io/<repo>/`.

Jika ingin, saya bisa bantu membuat commit, membuat repo via `gh`, dan
push dari terminal.
