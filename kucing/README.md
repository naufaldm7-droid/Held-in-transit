# Amplop, Kucing Pos dari Purwosari

Game 3D dunia terbuka di peramban. Kamu menjadi kucing pos yang mencari tujuh kotak surat di Purwosari, Solo. Ada dua kucing yang bisa dipilih: Amplop (oren putih) dan Prangko (loreng abu-abu putih).

- Satu berkas: `index.html`. Semua digambar di perangkat pemain, tanpa server.
- Di HP, layar selalu lanskap. Kalau HP dipegang tegak, dunianya yang diputar.
- Alamat setelah digabung ke `main`: https://naufaldm7-droid.github.io/held-in-transit/kucing/

## Kendali

| HP | Komputer |
|---|---|
| Geser di kiri: jalan, makin jauh makin cepat | W A S D, tahan untuk berlari |
| Geser di kanan: melihat | Seret tetikus |
| Lompat. Dua kali untuk lompat ganda, tahan di depan tembok atau pipa talang untuk memanjat | Shift |
| Meong: orang menoleh | Spasi |
| Endus: butir emas menunjukkan jalan | E |
| Tombol tengah berubah sesuai keadaan | E, atau Q untuk mencakar |
| Kamera: Berburu Kenangan | F |
| Menu: ganti kucing, mode rekam dan film, mata kucing, mutu gambar | Esc, V |

Darah, tenaga, dan kenyang terlihat di kiri atas. Makanan ada di sekitar lima puluh sudut kota dan muncul lagi setelah beberapa menit. Orang yang ramah juga mau memberi makan.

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
- `src/layang.js`: kawasan Purwosari: flyover, lengkung, pagar, parkiran, loket, peron, gedung di selatan jalan.
- `src/acuan.js`: tenda angkringan, Gang Batik, burung.
- `src/main.js`: misi (`MISI`), isi surat (`SURAT`), gerak kucing, darah dan tenaga, tampilan.
- `src/bekal.js`: makanan (`SUDUT`, `JENIS`), jejak bau, riak suara, surat yang melayang.
- `src/kamera.js`: kamera pengikut, adegan lambat, film otomatis, sepuluh tempat kenangan (`TEMPAT`).
- `src/kucing.js`: dua kucing, bulu, sikap, tas pos.
- `src/orang.js`: orang dengan tulang, pakaian, dan kegiatan (`KEG`).
- `src/makhluk.js`: anjing dan bayangan di kaki.
- `src/kendaraan.js`: mobil, motor, bus, becak, kereta (`jadwalJalan`), jam macet (`kepadatan`).
- `src/langit.js`: langit dan awan tiap jam, hujan, kabut, asap.
- `src/inti.js`: tekstur, bahan, bayangan, pantulan, warna film.

Setelah mengubah: `npm install` sekali, lalu `npm run susun`.

## Sumber ukuran

- Letak stasiun: Wikipedia, Purwosari railway station.
- Rel di bahu selatan Jalan Slamet Riyadi: Antara Jateng, https://jateng.antaranews.com/berita/563119/
- Tinggi dan jarak lampu, ukuran bangku city walk: Sinektika 13(1), 2013, https://journals.ums.ac.id/sinektika/article/download/703/435

Kota ini dipadatkan dan disederhanakan. Nama toko dan gedung, isi toko, serta jadwal kereta rekaan.

Three.js (MIT). Huruf Jost (SIL OFL). Huruf Rozan dibuat dari tulisan tangan N. Rozan.
