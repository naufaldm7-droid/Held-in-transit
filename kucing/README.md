# Amplop, Kucing Pos dari Purwosari

Game 3D dunia terbuka di peramban. Kamu menjadi Amplop, kucing oren yang mencari tujuh kotak surat di Solo.

- Satu berkas: `index.html`. Semua digambar di perangkat pemain, tanpa server.
- Alamat setelah digabung ke `main`: https://naufaldm7-droid.github.io/held-in-transit/kucing/

## Kendali

| HP | Komputer |
|---|---|
| Geser di kiri: jalan, makin jauh makin cepat | WASD, Shift untuk lari |
| Geser di kanan: melihat | Seret tetikus |
| Lompat, tahan di depan tembok untuk memanjat | Spasi |
| Tombol tengah berubah sesuai keadaan | E |
| Meong | F |
| Menu: mode rekam, mata kucing | P, V |

## Mengubah isi

- `src/main.js`: misi, isi surat (`SURAT`), orang, anjing, kamera.
- `src/kota.js`: jalan, bangunan, nama toko (`NAMA`), letak kotak surat.
- `src/langit.js`: warna langit tiap jam, hujan, kabut, asap.
- `src/kendaraan.js`: jadwal kereta (`jadwalJalan`), bus, motor, becak.
- `src/makhluk.js`: bentuk dan gerak kucing, anjing, orang.
- `src/inti.js`: tekstur, cahaya, pantulan, warna film.

Setelah mengubah: `npm install` sekali, lalu `npm run susun`.

Kota ini dipadatkan dan disederhanakan, bukan salinan jalan yang sebenarnya. Nama toko dan jadwal kereta rekaan.

Three.js (MIT). Huruf Jost (SIL OFL). Huruf Rozan dibuat dari tulisan tangan N. Rozan.
