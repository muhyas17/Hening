# Hening — Ruang Fluida Penenang Stres

Aplikasi web interaktif berbasis simulasi fluida **WebGL2 (Navier-Stokes)** yang dirancang untuk membantu meredakan stres dan menenangkan pikiran di desktop maupun perangkat mobile.

## Fitur Utama

- **Simulasi Fluida WebGL2 Halus**: Mendukung layar 60Hz–120Hz, tema gelap (`#07090E`) dan kertas terang (`#F4F2ED`), serta kontrol sentuhan bebas *scroll* (`touch-action: none`).
- **3 Warna Kustom & Favorit Lokal**: Pilih preset bawaan (*Aurora Tenang*, *Senja Hangat*, *Hutan Kabut*, *Spektrum Bebas*, *Tinta Kertas*) atau racik 3 warna bebas dan simpan ke daftar favorit perangkat.
- **Efek Simetri & Mode Lukis**: Gambar dengan simetri Cermin 2×, Kuadran 4×, atau Mandala 8×, serta aktifkan **Mode Lukis** agar sapuan warna bertahan lama.
- **Pengalaman Mobile Layar Penuh**: Tampilan kanvas layar penuh murni di ponsel—ketuk dua kali untuk membuka panel kontrol, disertai getaran haptik halus.
- **Suara Alam Generatif (Web Audio API)**: Hujan Lembut, Ombak Tenang, Nada Meditasi, Api Unggun, dan Angin Sepoi dengan dentang percikan interaktif.
- **Panduan Napas & Timer Sesi Tenang**: Latihan pernapasan (*5-5*, *Box 4-4-4-4*, *4-7-8*) dan pengatur waktu sesi (3, 5, 10 menit) dengan penyimpanan pengaturan otomatis di peramban.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di peramban.

## Build Produksi

```bash
npm run build
npm run start
```

## Deploy ke GitHub Pages

1. Unggah seluruh proyek ini ke branch `main` di repositori GitHub milikmu.
2. Buka tab **Settings → Pages** di repositori GitHub.
3. Pada bagian **Build and deployment → Source**, ubah dari *Deploy from a branch* menjadi **GitHub Actions**.
4. Setiap kali kamu *push* ke branch `main`, GitHub Actions akan otomatis membangun dan menerbitkan aplikasi ke alamat `https://username.github.io/nama-repo/`.

