# Peta Kesehatan Kabupaten Grobogan

Website peta interaktif (HTML, CSS, JavaScript) dari project QGIS tentang tenaga kesehatan dan fasilitas pelayanan kesehatan di 19 kecamatan Kabupaten Grobogan. Murni statis, bisa langsung di-hosting di GitHub Pages.

## Halaman
- **Beranda**: ringkasan angka, temuan utama, peta mini, dan pintasan ke 9 indikator
- **Tentang**: latar belakang, tujuan, sumber data, metode, keterbatasan, penyusun
- **Peta**: peta interaktif dengan peta dasar Esri (jalan), citra satelit, OpenStreetMap (hanya saat online), atau tanpa peta dasar, skala, pilihan 9 indikator, transparansi warna, popup per kecamatan, diagram peringkat
- **Data**: tabel yang bisa dicari dan diurutkan, unduh CSV, tabel klasifikasi, rekap kelas per kecamatan, diagram

## Isi folder
```
index.html
style.css
script.js
layers/
  peawat_8.js   <- data peta hasil ekspor qgis2web (sudah dirampingkan)
```

## Buka di komputer
Klik dua kali `index.html` (perlu internet untuk peta dasar, Leaflet, dan Chart.js), atau jalankan server lokal:
```
python -m http.server 8000
```
lalu buka http://localhost:8000

## Hosting di GitHub Pages
1. Buat repository Public baru di GitHub, misalnya `peta-kesehatan-grobogan`.
2. Upload `index.html`, `style.css`, `script.js`, dan folder `layers` langsung di root repository (jangan di dalam folder lain).
3. Settings > Pages > Build and deployment: Deploy from a branch, branch `main`, folder `/ (root)`, lalu Save.
4. Tunggu 1-2 menit. Alamat: `https://USERNAME.github.io/peta-kesehatan-grobogan/`

## Catatan
- Batas kecamatan: LapakGIS.com (Batas Kecamatan AR Edisi Juli 2026).
- Peta dasar: Esri World Street Map dan World Imagery, serta OpenStreetMap contributors. OpenStreetMap memblokir halaman yang dibuka langsung dari komputer (file://), jadi pilihan itu hanya muncul saat situs diakses online (GitHub Pages atau server lokal).
- Jika nama file data berubah setelah ekspor ulang, sesuaikan satu baris `<script src="layers/peawat_8.js">` di `index.html` dan nama variabel `json_peawat_8` di `script.js`.
