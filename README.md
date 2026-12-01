# Rinjani QR Studio

Generator QR Code kustom berbasis web yang berjalan **100% di browser (tanpa server / pelacakan)** untuk ekosistem [Rinjani Scholars](https://rinjanischolars.or.id) dan publik.

- **Situs Resmi**: https://qr.rinjanischolars.or.id
- **Mode Offline**: Buka langsung `index.html` di browser (`file://`) atau instal sebagai PWA saat diakses via HTTPS.

## Fitur Utama

- **10 Jenis Konten QR**: URL / Tautan, Teks Bebas, Wi-Fi, Kartu Kontak (vCard 3.0), WhatsApp, Email (`mailto:`), Telepon (`tel:`), SMS, Lokasi Geo, dan Acara Kalender (iCalendar `.ics`).
- **Kustomisasi Bentuk & Warna**: 9 bentuk modul (default *Classy*), 6 bingkai mata luar, 5 inti mata dalam, 16 tema warna Rinjani & netral, gradien linear/radial, serta pemeriksaan kontras warna real-time.
- **Logo Tengah & Bingkai Luar**: Logo bawaan *Rinjani Scholars* dan *Rinjani Academy*, unggah logo kustom (PNG/JPG/SVG/WebP), hapus modul di belakang logo, serta 15 template bingkai luar dengan pengaturan margin, ketebalan border, radius, dan jarak label CTA (`SCAN ME`).
- **Verifikasi Scan Real-Time + Auto-Fix**: Setiap render diverifikasi langsung oleh dekoder `jsQR`; jika keterbacaan gagal, tombol **Perbaiki Otomatis** menyesuaikan ECC, ukuran logo, bentuk mata, dan kontras dalam 1 klik.
- **Ekspor Lengkap & Cetak Massal (Batch)**:
  - Unduh **SVG** (vektor siap cetak), **PNG**, **JPEG**, dan **WebP** hingga resolusi `4096 px`, atau salin langsung ke clipboard.
  - **Batch Generator**: Mendukung input multi-baris & CSV (termasuk kolom berkutip RFC-4180 dan baris header `label,url`), ekspor massal ke **ZIP** tanpa dependensi server, serta lembar cetak multi-QR (`Print Sheet`).
- **Riwayat, Preset & Multibahasa**: Undo/Redo, penyimpanan otomatis ke `localStorage`, ekspor/impor preset `.json`, serta antarmuka Bahasa Indonesia (default) dan English.

## Pintasan Keyboard

- `Ctrl + Z` / `Cmd + Z`: Undo
- `Ctrl + Y` atau `Ctrl + Shift + Z`: Redo
- `ArrowLeft` / `ArrowRight` pada tab editor: Berpindah tab

## Struktur Proyek

```text
├── index.html              # Antarmuka utama studio & modal Batch/Template
├── manifest.webmanifest    # Konfigurasi PWA (qr.rinjanischolars.or.id)
├── sw.js                   # Service Worker untuk cache offline (HTTPS/localhost)
├── CNAME                   # Custom domain GitHub Pages (qr.rinjanischolars.or.id)
├── assets/                 # Favicon logo.ico, logo Rinjani, ikon PWA 192/512
├── css/
│   └── styles.css          # Layout studio, grid pemilih, modal, & print sheet
├── js/
│   ├── app.js              # State, binding UI, verifikasi scan, auto-fix, & batch
│   ├── i18n.js             # Kamus multibahasa Indonesia & English
│   ├── logo-assets.js      # Data URI logo bawaan agar kompatibel dengan file://
│   ├── payloads.js         # Pembentuk payload QR standar (WiFi, vCard, ICS, dll.)
│   ├── presets-storage.js  # Preset bawaan, penyimpanan lokal, & impor/ekspor JSON
│   ├── qr-renderer.js      # Mesin render Canvas 2D & pembentuk SVG presisi
│   └── zip-builder.js      # Pembuat arsip ZIP murni di browser
└── lib/
    ├── qrcode-generator.js # Pustaka generator matriks QR (MIT)
    ├── qrcode-utf8.js      # Patch UTF-8 multibyte untuk generator QR
    └── jsqr.js             # Dekoder QR untuk verifikasi scan otomatis
```

## Penggunaan Lokal

Cukup buka berkas `index.html` di Chrome, Edge, Firefox, atau Safari — seluruh aset sudah dibundel lokal tanpa memerlukan Node.js, bundler, atau backend.
