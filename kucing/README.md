# Amplop, Kucing Pos dari Purwosari

Game 3D dunia terbuka di peramban. Kamu menjadi Amplop, kucing oren yang mencari tujuh kotak surat di Solo.

- Satu berkas: `index.html`. Semua digambar di perangkat pemain, tanpa server.
- Alamat setelah digabung ke `main`: https://naufaldm7-droid.github.io/held-in-transit/kucing/

## Kendali

| HP | Komputer |
|---|---|
| Geser di kiri: jalan, makin jauh makin cepat | WASD, Shift untuk lari |
| Geser di kanan: melihat | Seret tetikus |
| Lompat, tahan di depan tembok atau pipa talang untuk memanjat | Spasi |
| Tombol tengah berubah sesuai keadaan | E |
| Meong | F |
| Menu: mode rekam, mata kucing, mutu gambar | P, V |

## Peta

Peta yang terpasang sekarang adalah **peta cadangan** (`data/purwosari.cadangan.json`): susunan jalan dan persil yang dibuat sendiri, bukan ekspor OpenStreetMap.

Untuk memakai data OpenStreetMap, jalankan sekali di komputer yang tersambung internet:

```
npm install
node ambil-osm.mjs
npm run susun
```

`ambil-osm.mjs` meminta garis Jalan Slamet Riyadi, bangunan, pohon, dan lampu di sekitar Purwosari ke Overpass, lalu menyimpannya di `data/purwosari.osm.json`. Penyusun menanamnya ke `index.html`, jadi pemain tidak perlu mengunduh peta lagi. Kalau berkas itu tidak ada, kosong, atau rusak, game kembali ke peta cadangan.

Alamat dengan akhiran `?osm=1` mencoba mengambil data langsung saat game dibuka. Pakai hanya untuk percobaan.

Data OpenStreetMap berlisensi ODbL. Saat data itu dipakai, tulisan "Data peta © kontributor OpenStreetMap" muncul sendiri di menu jeda. Jangan dihapus.

## Berkas

- `src/peta.js`: membaca data peta, mengubah lintang dan bujur ke meter, menyusun garis jalan dan persil.
- `src/tata.js`: pendaftar letak. Setiap benda memesan tempat lebih dulu, yang bertabrakan ditolak.
- `src/toko.js`: ruko, isi toko, kaca, kanopi, papan nama, pipa talang.
- `src/ramai.js`: gerobak wedangan, bangku, tiang dan kabel, pot, gulma, daun kering, peta noda.
- `src/jalur.js`: jalur pejalan kaki yang menghindari benda.
- `src/kota.js`: jalan, stasiun, pasar, taman, letak kotak surat.
- `src/main.js`: misi, isi surat (`SURAT`), kamera, tabrakan.
- `src/makhluk.js`: bentuk dan gerak kucing, anjing, orang.
- `src/kendaraan.js`: jadwal kereta (`jadwalJalan`), bus, motor, becak.
- `src/langit.js`: langit dan awan tiap jam, hujan, kabut, asap.
- `src/inti.js`: tekstur, bahan, bayangan, pantulan, warna film.

Setelah mengubah: `npm install` sekali, lalu `npm run susun`.

## Sumber ukuran

- Letak stasiun: Wikipedia, Purwosari railway station.
- Rel di bahu selatan Jalan Slamet Riyadi: Antara Jateng, https://jateng.antaranews.com/berita/563119/
- Tinggi dan jarak lampu, ukuran bangku city walk: Sinektika 13(1), 2013, https://journals.ums.ac.id/sinektika/article/download/703/435

Kota ini dipadatkan dan disederhanakan. Nama toko, isi toko, dan jadwal kereta rekaan.

Three.js (MIT). Huruf Jost (SIL OFL). Huruf Rozan dibuat dari tulisan tangan N. Rozan.
