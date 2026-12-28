<p align="center"><img src="favicon.svg" width="72" alt="Logo Ruang Tulis" /></p>

<h1 align="center">Ruang Tulis</h1>

<p align="center">Blog pribadi berbahasa Indonesia untuk opini, refleksi, dan catatan.<br />Nyaman dibaca di ponsel, dengan editor sendiri yang menerbitkan langsung ke GitHub.</p>

<p align="center">
  <img alt="Situs: HTML, CSS, JavaScript" src="https://img.shields.io/badge/situs-HTML%20%C2%B7%20CSS%20%C2%B7%20JS-262c9c?style=flat-square" />
  <img alt="Editor: TipTap" src="https://img.shields.io/badge/editor-TipTap-262c9c?style=flat-square" />
  <img alt="Hosting: GitHub Pages dan Vercel" src="https://img.shields.io/badge/hosting-GitHub%20Pages%20%C2%B7%20Vercel-262c9c?style=flat-square" />
  <img alt="Penerbitan: Cloudflare Workers" src="https://img.shields.io/badge/penerbitan-Cloudflare%20Workers-262c9c?style=flat-square" />
</p>

<p align="center">
  <a href="https://andikapramudya-project.github.io/Ruang-Tulis/"><b>Buka situs</b></a> ·
  <a href="https://ruang-tulis-tau.vercel.app">Versi Vercel</a> ·
  <a href="#cara-kerja">Cara kerja</a> ·
  <a href="#menjalankan-secara-lokal">Jalankan lokal</a> ·
  <a href="docs/AKTIVASI-EDITOR.md">Panduan editor</a>
</p>

<p align="center"><img src="docs/gambar/beranda.webp" width="820" alt="Beranda Ruang Tulis di layar komputer" /></p>

## Tampilan di ponsel

| Artikel | Tema gelap | Editor |
| :---: | :---: | :---: |
| <img src="docs/gambar/artikel.webp" width="250" alt="Halaman artikel di ponsel" /> | <img src="docs/gambar/gelap.webp" width="250" alt="Beranda dengan tema gelap di ponsel" /> | <img src="docs/gambar/editor.webp" width="250" alt="Editor tulisan di ponsel" /> |

## Fitur

**Untuk pembaca**

- Judul dan sampul bergerak halus dari daftar ke artikel, tanpa pustaka animasi.
- Tema terang dan gelap mengikuti perangkat, dan bisa diganti kapan saja.
- Arsip per bulan, filter kategori, estimasi waktu baca, dan bar progres baca.
- Header menyingkir saat membaca di ponsel, dan posisi gulir dipertahankan saat kembali ke daftar.
- Navigasi keyboard, *skip link*, dan dukungan `prefers-reduced-motion`.

**Untuk penulis**

- Editor di browser dengan judul, daftar bertingkat, kutipan, kode, gambar, dan sematan YouTube, X, Instagram, Facebook, Telegram, serta TikTok.
- Gambar yang diunggah diperkecil hingga maksimal 1600 px dan diubah ke WebP secara otomatis.
- Draft tersimpan otomatis di perangkat, lengkap dengan pratinjau.
- Satu ketukan **Terbitkan** menyimpan tulisan, gambar, dan daftar tulisan dalam satu commit.
- Tulisan yang sudah terbit bisa disunting atau dihapus dari editor.

## Cara kerja

```mermaid
flowchart LR
  A["Editor<br/>tulis.html"] -->|Terbitkan| B["Cloudflare Worker"]
  G["Login GitHub"] <-->|OAuth| B
  B -->|Satu commit| C["Repositori GitHub<br/>posts/ dan images/"]
  C --> D["GitHub Pages"]
  C --> E["Vercel"]
  D --> F["Pembaca"]
  E --> F
```

Situs pembaca sepenuhnya statis: artikel ditulis dalam Markdown dan dirender di browser. Worker hanya dipakai untuk login dan penerbitan, sehingga situs tetap bisa dibaca saat Worker bermasalah.

| Bagian | Teknologi |
| --- | --- |
| Situs pembaca | HTML, CSS, dan JavaScript tanpa framework |
| Render artikel | `marked` dan `DOMPurify` |
| Editor | TipTap dan `turndown`, dibangun dengan esbuild |
| Penerbitan | Cloudflare Workers, Workers KV, dan GitHub OAuth |
| Konten | Markdown di `posts/`, daftar tulisan di `posts.json` |

## Menjalankan secara lokal

Butuh [Node.js](https://nodejs.org/) versi LTS.

```sh
git clone https://github.com/andikapramudya-project/Ruang-Tulis.git
cd Ruang-Tulis
npm ci
npm run dev
```

Buka `http://127.0.0.1:4173`. Editor dan draft berfungsi secara lokal, tetapi login dan penerbitan hanya diterima dari alamat situs yang terdaftar.

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | Menjalankan server lokal |
| `npm test` | Menguji layanan penerbitan dan sematan |
| `npm run build` | Membangun ulang `assets/` dan bundle Worker |

Build hanya diperlukan setelah mengubah `src/`, `lib/`, atau `publisher/worker.mjs`. Di branch selain `main`, workflow **Bangun editor** melakukannya secara otomatis.

## Menulis

**Lewat editor (disarankan).** Buka [`tulis.html`](https://andikapramudya-project.github.io/Ruang-Tulis/tulis.html), masuk dengan GitHub, tulis, lalu ketuk **Terbitkan**. Layanan penerbitan perlu diaktifkan satu kali lewat [panduan aktivasi](docs/AKTIVASI-EDITOR.md).

<details>
<summary><b>Manual, tanpa editor</b></summary>

Tambahkan `posts/nama-tulisan.md`, taruh gambarnya di `images/`, lalu daftarkan di `posts.json`:

```json
{
  "title": "Judul tulisan",
  "date": "2026-11-23",
  "category": "Monthly Essay",
  "excerpt": "Ringkasan satu atau dua kalimat.",
  "file": "posts/nama-tulisan.md",
  "cover": "images/nama-sampul.jpg"
}
```

`cover` bersifat opsional. Kategori yang dikenali adalah `Weekly Note`, `Monthly Essay`, dan `Personal`.

</details>

## Konfigurasi

Pengaturan publik ada di `site.config.js`: repositori, branch, alamat situs, dan alamat Worker. Pengaturan Worker disimpan di dasbor Cloudflare:

| Nama | Jenis | Kegunaan |
| --- | --- | --- |
| `SITE_URL` | Teks | Satu-satunya alamat situs yang boleh login dan menerbitkan |
| `GITHUB_REPOSITORY` | Teks | Repositori tujuan |
| `GITHUB_BRANCH` | Teks | Branch tujuan |
| `ALLOWED_GITHUB_ID` | Teks | ID akun GitHub pemilik |
| `GITHUB_CLIENT_ID` | Rahasia | Client ID dari GitHub OAuth App |
| `GITHUB_CLIENT_SECRET` | Rahasia | Client secret dari GitHub OAuth App |
| `SESSION_SECRET` | Rahasia | Kunci enkripsi sesi, minimal 32 karakter acak |
| `SESSIONS` | Binding KV | Penyimpanan sesi login |

## Deploy

- **GitHub Pages:** pilih branch `main` dan folder `/ (root)`.
- **Vercel:** impor repositori ini. `vercel.json` menyajikan isinya langsung tanpa build.

Setiap commit ke `main` memperbarui keduanya. Untuk memindahkan editor ke alamat lain, ganti `siteUrl` di `site.config.js`, `SITE_URL` di Cloudflare, serta `og:url` dan `og:image` di `index.html`. Callback GitHub OAuth tidak berubah karena mengarah ke Worker.

## Keamanan

- Hanya akun dengan ID pemilik yang dapat masuk dan menerbitkan.
- Token GitHub disimpan terenkripsi di Worker dan tidak pernah dikirim ke browser.
- Sesi login berlaku paling lama tujuh hari.
- Isi artikel dibersihkan dengan DOMPurify sebelum ditampilkan.
- Rahasia disimpan di Cloudflare, bukan di repositori ini.

## Pemecahan masalah

| Gejala | Yang perlu diperiksa |
| --- | --- |
| Login ditolak | Editor dibuka dari alamat yang sama dengan `SITE_URL` |
| Layanan belum aktif | `ALAMAT-WORKER/health` harus menampilkan `{"configured":true}` |
| Perubahan Worker belum terasa | Tempel ulang `publisher/worker.bundle.mjs` ke Cloudflare, lalu Deploy |
| Tulisan belum tampil | Tunggu satu sampai dua menit hingga deploy selesai |

## Struktur proyek

<details>
<summary><b>Lihat daftar file</b></summary>

```text
index.html            Halaman pembaca
tulis.html            Editor penulis
style.css, editor.css Gaya situs dan editor
script.js             Routing, daftar, artikel, dan transisi halaman
ui.js                 Ikon dan tombol tema (dipakai bersama)
writer-ui.js          Menu dan toolbar ruang penulis
manage.js             Hapus tulisan yang sudah terbit
theme-init.js         Menerapkan tema sebelum render pertama
site.config.js        Konfigurasi publik
posts/, posts.json    Tulisan dan daftarnya
images/               Gambar tulisan
src/, lib/            Sumber editor, renderer, dan modul bersama
assets/               Hasil build editor dan renderer
publisher/            Cloudflare Worker untuk penerbitan
scripts/              Skrip dev dan build
tests/                Pengujian
docs/                 Panduan editor dan gambar README
```

</details>

## Hak cipta

Tulisan © Andika Pramudya. Lisensi pustaka pihak ketiga tercantum di [`assets/THIRD-PARTY.txt`](assets/THIRD-PARTY.txt).
