# Tomo 🍅

**Scroll seperlunya, Sadar seutuhnya**

Tomo adalah prototipe web untuk membantu pengguna mengenali tujuan sebelum scrolling, mengambil jeda, dan mencatat perasaan sesudahnya. Cermin mingguan merangkum jumlah check-in Lega, Lelah, dan Biasa per aplikasi dalam grafik batang bertumpuk.

## Struktur

- `index.html` memuat struktur halaman dan bingkai ponsel.
- `style.css` memuat tampilan, ilustrasi maskot, dan animasi.
- `app.js` menangani check-in, timer, grafik mingguan, dan penyimpanan lokal.

Tomo menggunakan HTML, CSS, dan JavaScript. GitHub Pages dapat menyajikan ketiga file langsung tanpa proses build.

## Unggah ke GitHub

1. Buat repositori baru di GitHub.
2. Ekstrak ZIP. Di repo, pilih **Add file → Upload files** dan unggah file hasil ekstrak langsung ke folder utama repo.
3. Klik **Commit changes**.

## Aktifkan GitHub Pages

1. Buka **Settings → Pages** di repositori.
2. Pada **Build and deployment**, pilih **Deploy from a branch**.
3. Pilih branch `main` dan folder `/ (root)`, lalu klik **Save**. Jika branch utama memakai nama lain, pilih branch yang berisi file Tomo.
4. Setelah deployment selesai, buka alamat yang ditampilkan di bagian **Settings → Pages**.

## Coba alurnya

Pilih **Mulai check-in**, tentukan tujuan, platform, dan durasi. Gunakan **Simulasikan pengingat** untuk mencoba jeda tanpa menunggu timer. Setelah check-in emosi tersimpan, buka tab **Mingguan**.

Feed media sosial disimulasikan di dalam Tomo. Riwayat disimpan di browser lewat `localStorage` dan bisa dihapus melalui **Pengaturan → Hapus riwayat**. Setiap alamat situs memiliki riwayatnya sendiri.
