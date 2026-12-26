# Held in Transit

Prolog interaktif: sebuah buku 3D di atas waduk malam. Geser sampulnya, balik halamannya, ketuk apa yang tumbuh dari kertas.

1978 – 2026 · N. Rozan

## Mengunggah ke GitHub Pages

1. Unggah **seluruh isi** folder ini ke cabang `main` (`index.html` harus berada di akar repo).
2. **Settings → Pages → Source: Deploy from a branch → main / (root) → Save.**
3. Setelah satu atau dua menit: https://naufaldm7-droid.github.io/Held-in-transit/

## Mengubah atau menambah cerita

- `js/cerita.js` memuat semua kalimat dan urutan adegan. Kata di dalam `[kurung siku]` tampil dengan tulisan tangan.
- `js/adegan.js` memuat maket 3D tiap halaman. Adegan baru cukup ditambahkan sebagai fungsi baru, lalu namanya dipakai di `cerita.js`.
- `js/buku.js` buku dan lembarnya, `js/dunia.js` air, langit, cahaya, `js/suara.js` suara.
- `assets/cover.webp` sampul dari sketsa asli.

Mencoba di komputer: `python3 -m http.server` di folder ini, lalu buka http://localhost:8000

## Sumber

- Kurt Gödel, 1949, solusi persamaan medan Einstein dengan kurva waktu tertutup.
- JICA, 2007, *Studi Penanganan Sedimentasi di Waduk Serbaguna Wonogiri* (debit banjir rencana, kehilangan daya tampung).
- Jalur Wonogiri–Baturetno: GNFI, 8 Agustus 2026.
- Bedhol desa: Espos dan Histma UGM. Tanggal rombongan pertama berbeda antar sumber (26 November atau awal Desember 1976).
- Rasalhague (α Ophiuchi): paralaks 67,13 ± 1,06 mas, 48,6 ± 0,8 tahun cahaya.
- Yi-Fu Tuan, 1977, *Space and Place*.

Kotak pos dan surat-suratnya rekaan.

Three.js (MIT). Huruf Jost (SIL OFL). Huruf `assets/rozan.woff2` dibuat dari tulisan tangan N. Rozan pada sketsa sampul.
