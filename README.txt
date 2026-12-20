IDNET.MY.ID — WEBSITE
======================

Repository: https://github.com/idnetmyid/web
Production branch: main
Public website: https://www.idnet.my.id/

STRUKTUR
--------
- index.html             Halaman utama dan metadata SEO.
- layanan-internet.html  Halaman layanan internet dan informasi paket.
- style.css              Stylesheet bersama; aturan homepage berada setelah
                         aturan lama agar urutan cascade/tampilan tetap terjaga.
- script.js              Interaksi homepage (carousel, navigasi mobile) dan
                         tahun copyright untuk kedua halaman.
- robots.txt             Aturan crawling mesin pencari.
- sitemap.xml            Daftar URL publik yang ditujukan untuk indeks.
- assets/                Logo, favicon, gambar Open Graph, dan banner.

PEMELIHARAAN
------------
1. Pertahankan URL canonical menggunakan https://www.idnet.my.id/.
2. Setelah menambah/menghapus halaman publik, perbarui sitemap.xml.
3. Periksa tautan, gambar, harga, dan tampilan desktop/mobile sebelum publikasi.
4. Jangan mengubah harga atau fasilitas layanan tanpa konfirmasi pemilik.
5. Website ini merupakan front-end statis; belum menggunakan CMS atau backend
   formulir. Informasi kontak dan ketersediaan layanan harus diverifikasi.
6. Jangan menghapus file aset yang masih direferensikan oleh HTML/CSS.

BANNER
------
Banner layanan berada di assets/banners/:
- banner-1.jpg — WiFi / Hotspot
- banner-2.jpg — Fiber Optic
- banner-3.jpg — Paket usaha / B2B

Gunakan rasio 16:9 untuk menjaga konsistensi tampilan. Homepage carousel
menggunakan slide yang tersedia di index.html dan dikendalikan oleh script.js.

JAVASCRIPT
----------
script.js dimuat dengan atribut defer pada halaman utama. Kode memeriksa
keberadaan elemen sebelum memasang event listener sehingga halaman tidak
menghasilkan error ketika suatu komponen tidak tersedia.
