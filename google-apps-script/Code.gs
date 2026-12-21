/**
 * ============================================================
 *  BACKEND PRESENTASI UTS / UAS — Google Apps Script
 * ============================================================
 *  Pasang di Google Sheet BARU (jangan menimpa script ujian coding):
 *  1. Buat Google Sheet baru → Ekstensi → Apps Script.
 *  2. Tempel seluruh file ini ke Code.gs, ganti ADMIN_PASSWORD, Simpan.
 *  3. Terapkan → Deployment baru → jenis "Aplikasi web"
 *     Jalankan sebagai: Saya · Yang memiliki akses: Siapa saja → Terapkan.
 *  4. Salin URL /exec ke GAS_URL (variabel lingkungan Next.js / Vercel).
 *  5. Project Settings → Script Properties → tambah RAHASIA_SERVER = teks yang sama dengan GAS_SECRET.
 *
 *  Data: sheet "Peserta" dan "Pelanggaran" (dibuat otomatis).
 *  Rekaman: folder Google Drive "Rekaman Presentasi (UTS-UAS)/<TOKEN> - <NAMA> (<UTS/UAS>)/".
 */

const ADMIN_PASSWORD = 'GANTI-SANDI-ADMIN';   // ← WAJIB diganti

const KOLOM_PESERTA = ['Token', 'Nama', 'NIM', 'Jenis', 'Judul', 'Status', 'Mulai', 'Selesai', 'Pelanggaran',
  'Nilai', 'Catatan Dosen', 'Terakhir Aktif', 'Dibuat', 'Sesi',
  'Pertanyaan Khusus', 'Pertanyaan Diajukan', 'Pertanyaan Tambahan', 'Pertanyaan Dijawab',
  'Sumber Pertanyaan', 'Kelas', 'Perangkat'];
const P = { token: 0, nama: 1, nim: 2, jenis: 3, judul: 4, status: 5, mulai: 6, selesai: 7, pelanggaran: 8,
  nilai: 9, catatan: 10, aktif: 11, dibuat: 12, sesi: 13, khusus: 14, pertanyaan: 15, tambahan: 16, dijawab: 17,
  sumber: 18, kelas: 19, perangkat: 20 };
const KOLOM_PELANGGARAN = ['Waktu', 'Token', 'NIM', 'Nama', 'Jenis', 'Foto'];


// Token UTS dan UAS terpisah: tiap jenis punya durasi dan status buka/tutup sendiri
// Sesi tanya jawab setelah presentasi: {judul} diganti judul presentasi peserta
/* Bank pertanyaan
 * UTS = PERANCANGAN, empat kelompok: [Desain] UI/UX, [Use Case] diagram, [Flowchart], [ERD].
 * UAS = IMPLEMENTASI, tiga kelompok: RPS Pemrograman Berbasis Web (Sub-CPMK 1-14),
 *       [Program] kode repo github.com/manuhutu344/Program, [Fullstack] React + Express + Node.js + MySQL.
 * Baris '# ...' adalah judul topik; '# [Nama] ...' memasukkan topik ke kelompok Nama (tanpa kurung = RPS).
 * Tiap peserta mendapat pertanyaan dari kelompok dan topik yang berbeda-beda, mengutamakan pertanyaan yang
 * paling jarang dipakai peserta lain, dan kombinasinya tidak pernah sama dengan peserta lain. {judul} = judul web peserta. */
const BANK_UTS = `# [Desain] Rancangan antarmuka (UI) dan wireframe
Tunjukkan wireframe atau mockup halaman utama web {judul}. Mengapa tata letaknya dirancang seperti itu?
Bagaimana Anda merancang menu navigasi web {judul}? Halaman apa saja yang ada, dan bagaimana pengguna berpindah antarhalaman?
Alat apa yang Anda pakai untuk merancang tampilan (misalnya Figma, Balsamiq, atau kertas)? Jelaskan perbedaan wireframe, mockup, dan prototype.
Jelaskan pilihan warna, jenis huruf, dan ukuran huruf di web {judul}. Bagaimana pilihan itu memudahkan pengguna?
Bagaimana form di web {judul} dirancang agar mudah diisi, dan agar pesan kesalahannya mudah dipahami pengguna?
Ceritakan rancangan tampilan web {judul} di layar HP. Bagian apa yang berubah dibanding tampilan di laptop?
# [Desain] Pengguna dan pengalaman pengguna (UX)
Siapa pengguna utama web {judul}, dan kebutuhan apa yang paling penting bagi mereka?
Jelaskan alur pengguna (user flow) sejak pertama membuka web {judul} sampai tujuan utamanya tercapai.
Prinsip desain apa yang Anda terapkan, misalnya konsistensi, kesederhanaan, atau umpan balik ke pengguna? Tunjukkan contohnya di web Anda.
Bagaimana Anda menguji apakah desain web {judul} mudah dipakai? Masukan pengguna apa yang paling berpengaruh?
Bila harus merancang ulang satu halaman web {judul}, halaman mana yang Anda pilih, dan apa yang akan diubah?
# [Use Case] Aktor dan use case
Tunjukkan use case diagram web {judul}. Siapa saja aktornya, dan apa saja use case untuk masing-masing aktor?
Apa perbedaan aktor dan use case? Mengapa sistem lain (misalnya layanan pembayaran atau email) juga bisa menjadi aktor?
Apa fungsi batas sistem (system boundary) pada use case diagram, dan apa saja yang berada di luar batas sistem web Anda?
Bagaimana Anda menurunkan use case dari kebutuhan pengguna web {judul}? Berikan satu contoh kebutuhan beserta use case-nya.
Bila web {judul} punya admin dan pengguna biasa, use case apa yang hanya boleh dilakukan admin, dan bagaimana hal itu tergambar di diagram?
Gambarkan use case diagram untuk program di repo Program (register, login, logout, tambah, ubah, hapus, dan lihat data). Siapa aktornya?
# [Use Case] Relasi dan skenario use case
Jelaskan perbedaan relasi include dan extend, lalu tunjukkan contohnya di use case diagram web {judul}.
Kapan generalisasi dipakai pada aktor atau use case? Berikan contoh dari web Anda.
Tuliskan skenario use case login: aktor, prasyarat, alur utama, dan alur alternatif bila password salah.
Mengapa use case Login sering digambarkan dengan relasi include dari use case lain? Apakah itu tepat untuk web Anda?
Bagaimana use case diagram web {judul} berhubungan dengan halaman dan fitur yang benar-benar Anda buat? Adakah use case yang belum terwujud?
# [Flowchart] Simbol dan alur dasar
Sebutkan simbol flowchart yang Anda pakai (terminator, proses, keputusan, input/output, konektor) dan fungsi masing-masing.
Tunjukkan flowchart proses login web {judul}. Apa yang terjadi di flowchart bila username atau password salah?
Apa perbedaan flowchart sistem dan flowchart program? Mana yang Anda buat untuk web {judul}?
Bagaimana menggambarkan perulangan di flowchart? Berikan contoh dari salah satu proses di web Anda.
Apa perbedaan flowchart dan activity diagram? Kapan Anda memilih salah satunya?
# [Flowchart] Alur fitur web
Tunjukkan flowchart proses tambah data di web {judul}: dari pengguna mengisi form, validasi, sampai data tersimpan.
Gambarkan flowchart proses hapus data di web Anda, termasuk konfirmasi sebelum data dihapus.
Bagaimana flowchart Anda menangani kondisi gagal, misalnya koneksi ke basis data terputus?
Pilih satu fitur utama web {judul}, lalu jelaskan flowchart-nya langkah demi langkah.
Gambarkan flowchart alur login dengan session di repo Program (Auth.js), dari form login sampai halaman Home tampil.
# [ERD] Entitas, atribut, dan kunci
Tunjukkan ERD web {judul}. Entitas apa saja yang ada, dan apa atribut utama masing-masing?
Apa perbedaan primary key dan foreign key? Tunjukkan contohnya di ERD web {judul}.
Apa itu atribut komposit, atribut turunan, dan atribut multivalue? Adakah contohnya di rancangan Anda?
Bagaimana Anda memutuskan suatu data menjadi entitas sendiri atau cukup menjadi atribut?
Buat ERD untuk tabel di repo Program (tabel user dan tabel data untuk login). Apa atribut dan kuncinya, dan apakah keduanya perlu berelasi?
# [ERD] Relasi, kardinalitas, dan tabel
Jelaskan relasi antarentitas di ERD web {judul} beserta kardinalitasnya (one to one, one to many, many to many).
Bagaimana relasi many to many diubah menjadi tabel di basis data? Tunjukkan contohnya bila ada di web Anda.
Bagaimana ERD web {judul} diterjemahkan menjadi tabel MySQL (CREATE TABLE) beserta foreign key-nya?
Apa itu normalisasi? Tunjukkan bagaimana rancangan tabel web {judul} memenuhi bentuk normal pertama sampai ketiga.
Notasi ERD apa yang Anda pakai (Chen atau crow's foot)? Jelaskan cara membaca kardinalitas pada notasi itu.`;
const BANK_UAS = `# Sub-CPMK 1 - Arsitektur web dan HTTP
Jelaskan apa yang terjadi sejak alamat web {judul} diketik di browser sampai halamannya tampil (alur request-response).
Apa peran client, browser, dan web server pada web {judul}? Tunjukkan contohnya di aplikasi Anda.
Apa perbedaan metode HTTP GET dan POST, dan di bagian mana web {judul} memakai masing-masing?
Sebutkan bagian-bagian URL dari salah satu halaman web {judul} dan jelaskan fungsi tiap bagian.
Apa arti kode status HTTP 200, 404, dan 500? Dalam kondisi apa web Anda bisa menampilkan 404?
Lingkungan pengembangan apa yang Anda pakai (misalnya XAMPP/Laragon dan VS Code), dan bagaimana cara menjalankan web {judul} di komputer sendiri?
# Sub-CPMK 2 - HTML5 semantik, tabel, form, dan multimedia
Tunjukkan elemen HTML5 semantik (header, nav, main, section, article, footer) yang Anda pakai di web {judul} dan jelaskan alasannya.
Apa bedanya elemen semantik seperti <article> atau <nav> dengan <div>? Apa manfaatnya bagi SEO dan aksesibilitas?
Jelaskan struktur form di web {judul}: atribut action, method, name, dan tipe input yang dipakai.
Bagaimana Anda menyusun tabel di web Anda? Jelaskan fungsi thead, tbody, th, dan td.
Mengapa atribut alt pada gambar dan label pada input form penting? Tunjukkan contohnya di web {judul}.
# Sub-CPMK 3 - CSS3: selector, box model, Flexbox, Grid
Jelaskan box model CSS (content, padding, border, margin) dengan menunjuk satu elemen di web {judul}.
Kapan Anda memakai Flexbox dan kapan memakai Grid? Tunjukkan contohnya di web Anda.
Apa perbedaan selector elemen, class, dan id? Bagaimana urutan prioritasnya (specificity)?
Bagaimana menu navigasi di web {judul} disusun mendatar dan rapi? Properti CSS apa yang dipakai?
Apa perbedaan CSS inline, internal, dan eksternal? Mana yang Anda pakai dan mengapa?
# Sub-CPMK 4 - Desain responsif dan Bootstrap
Bagaimana tampilan web {judul} berubah di layar HP dibanding laptop? Teknik apa yang membuatnya responsif?
Jelaskan cara kerja media query dan breakpoint yang Anda pakai di web Anda.
Apa fungsi tag meta viewport? Apa yang terjadi bila tag itu dihapus dari web {judul}?
Jelaskan sistem grid Bootstrap (container, row, col) pada salah satu halaman web Anda. Bila tidak memakai Bootstrap, jelaskan cara Anda menggantinya.
Apa kelebihan dan kekurangan memakai framework CSS seperti Bootstrap dibanding menulis CSS sendiri?
# Sub-CPMK 5 - Dasar JavaScript
Apa perbedaan let, const, dan var? Mana yang Anda pakai di web {judul} dan mengapa?
Tunjukkan satu fungsi JavaScript di web Anda dan jelaskan parameter serta nilai kembaliannya.
Bagaimana data disimpan dalam array atau objek di web {judul}, dan perulangan apa yang dipakai untuk mengolahnya?
Apa perbedaan == dan === di JavaScript? Berikan contoh yang hasilnya berbeda.
Jelaskan satu percabangan (if/else atau switch) di kode Anda dan kondisi apa yang diperiksanya.
# Sub-CPMK 6 - DOM dan event
Apa itu DOM? Tunjukkan bagian web {judul} yang mengubah isi halaman lewat JavaScript tanpa memuat ulang.
Bagaimana Anda memilih elemen (getElementById atau querySelector) lalu mengubah isi atau class-nya?
Event apa saja yang ditangani di web Anda (click, submit, input, dan lainnya)? Jelaskan alurnya dengan addEventListener.
Apa fungsi event.preventDefault() dan kapan Anda membutuhkannya di web {judul}?
Bagaimana Anda menambah atau menghapus elemen (misalnya item daftar) secara dinamis di halaman?
# Sub-CPMK 7 - Validasi form dan Fetch API/JSON
Validasi apa saja yang dilakukan di sisi klien pada form web {judul}, dan bagaimana pesan kesalahannya ditampilkan?
Mengapa validasi di sisi klien saja tidak cukup? Apa risikonya?
Jelaskan alur Fetch API di web Anda: dari memanggil fetch sampai data JSON tampil di halaman.
Apa itu JSON, dan seperti apa bentuk data JSON yang dipakai di web {judul}?
Apa arti asinkron? Jelaskan perbedaan memakai then() dan async/await.
Bagaimana web Anda menangani permintaan fetch yang gagal, misalnya saat server tidak merespons?
# Sub-CPMK 8 - Dasar PHP dan pengolahan form
Bagaimana PHP di web {judul} menerima data dari form? Kapan Anda memakai $_GET dan kapan $_POST?
Apa perbedaan kode PHP yang berjalan di server dengan JavaScript yang berjalan di browser? Beri contoh dari web Anda.
Bagaimana Anda memeriksa input form di sisi server (misalnya isset, empty, filter_var) sebelum diproses?
Apa perbedaan include dan require di PHP, dan bagaimana Anda memakainya untuk memisahkan header atau footer?
Tunjukkan satu fungsi PHP buatan Anda di web {judul} dan jelaskan kegunaannya.
# Sub-CPMK 9 - Koneksi PHP-MySQL (PDO/MySQLi)
Bagaimana web {judul} terhubung ke MySQL? Apakah memakai PDO atau MySQLi, dan mengapa?
Di mana pengaturan koneksi basis data (host, user, password, nama database) disimpan, dan mengapa letaknya penting?
Apa yang terjadi di web Anda bila koneksi ke basis data gagal, dan bagaimana Anda menanganinya?
Jelaskan rancangan tabel utama di basis data web {judul}: kolom, tipe data, primary key, dan relasinya.
Bagaimana hasil query diambil (fetch) lalu ditampilkan ke halaman web Anda?
# Sub-CPMK 10 - CRUD aplikasi web
Peragakan alur tambah data di web {judul}: dari form, proses PHP, sampai data tersimpan di tabel.
Bagaimana fitur ubah data dibuat? Bagaimana data lama ditampilkan kembali di form?
Saat menghapus data, bagaimana Anda memastikan data yang terhapus benar dan pengguna tidak salah klik?
Query SQL apa yang dipakai untuk menampilkan daftar data? Bagaimana bila data ingin diurutkan atau dicari?
Apa yang terjadi pada data terkait bila satu data induk dihapus di web {judul}?
# Sub-CPMK 11 - Session, cookie, dan autentikasi
Jelaskan alur login di web {judul}: dari form login sampai pengguna dianggap sudah masuk.
Apa perbedaan session dan cookie? Mana yang dipakai web Anda untuk menyimpan status login?
Bagaimana Anda mencegah pengguna yang belum login membuka halaman admin langsung lewat URL?
Apa yang dilakukan proses logout di web Anda, dan mengapa session perlu dihapus?
Bila web {judul} punya beberapa peran (misalnya admin dan pengguna), bagaimana hak aksesnya dibedakan?
# Sub-CPMK 12 - Keamanan web dasar
Apa itu SQL Injection? Tunjukkan bagaimana web {judul} terlindungi dengan prepared statement.
Apa itu XSS? Bagaimana Anda mencegahnya saat menampilkan data dari pengguna (misalnya dengan htmlspecialchars)?
Bagaimana password pengguna disimpan di basis data web Anda? Jelaskan password_hash dan password_verify.
Sebutkan satu celah keamanan yang mungkin masih ada di web {judul} dan cara memperbaikinya.
Mengapa data kiriman pengguna tidak boleh langsung dipercaya, walaupun sudah divalidasi di sisi klien?
# Sub-CPMK 13 - Struktur aplikasi (MVC sederhana) dan deployment
Jelaskan struktur folder web {judul}. Bagaimana Anda memisahkan tampilan, logika, dan akses data?
Apa itu pola MVC? Bagian mana di web Anda yang berperan sebagai model, view, dan controller?
Jelaskan langkah mendeploy web {judul} ke hosting: unggah berkas, impor basis data, dan ubah konfigurasi.
Masalah apa yang muncul saat web dipindah dari localhost ke hosting, dan bagaimana Anda mengatasinya?
Bagaimana Anda memakai Git dan GitHub selama pengembangan? Tunjukkan contoh riwayat commit.
# Sub-CPMK 14 - Proyek aplikasi web terintegrasi
Masalah apa yang diselesaikan web {judul}, dan siapa penggunanya?
Apa peran Anda sendiri di kelompok? Tunjukkan bagian kode yang Anda kerjakan.
Fitur mana yang paling sulit dibuat di web {judul}, dan bagaimana kelompok Anda menyelesaikannya?
Bila diberi waktu satu bulan lagi, fitur apa yang akan Anda tambahkan dan bagaimana caranya?
Bagaimana Anda menguji bahwa semua fitur web {judul} berjalan benar sebelum dipresentasikan?
# [Program] React: komponen, state, dan event (Sub-CPMK 5-6)
Di Login.jsx, jelaskan fungsi useState untuk username dan password, dan apa yang terjadi saat pengguna mengetik di input.
Di Home.jsx, fungsi handleChange memakai [e.target.name]: e.target.value. Jelaskan cara kerjanya dan mengapa satu fungsi cukup untuk tiga input.
Mengapa handleLogin dan handlePost memanggil e.preventDefault()? Apa yang terjadi bila baris itu dihapus?
Apa perbedaan cara React mengubah tampilan lewat state dibanding JavaScript biasa yang memanipulasi DOM langsung (misalnya getElementById)?
Di Home.jsx, tampilan berganti antara "Anda belum Login", form Tambah Data, dan "Loading...". Jelaskan logika operator ternary yang mengaturnya.
# [Program] React: routing dan komunikasi ke API (Sub-CPMK 1 dan 7)
Jelaskan fungsi BrowserRouter, Routes, dan Route di main.jsx dan App.jsx. Halaman apa yang tampil di alamat / dan /login?
Di api.js dibuat axios dengan baseURL dan withCredentials: true. Apa fungsi keduanya, dan mengapa withCredentials diperlukan agar status login tersimpan?
Jelaskan useEffect di Home.jsx yang memanggil /auth/profile. Kapan efek itu dijalankan, dan apa arti array kosong [] di akhirnya?
Apa perbedaan axios dengan Fetch API bawaan browser? Bagaimana menulis ulang api.post('/post/buat', state) memakai fetch?
Frontend berjalan di localhost:5173 dan backend di localhost:9090. Mengapa ini disebut beda origin, dan bagaimana pengaturan cors di Server.js mengizinkannya?
# [Program] Tampilan, form, dan tabel di contoh_app (Sub-CPMK 2, 4, dan 7)
Program ini memakai react-bootstrap (Navbar, Container, Card, Form). Apa keuntungannya dibanding menulis HTML dan class Bootstrap sendiri?
Di Tambah.js, validasi apa yang dilakukan sebelum data dikirim? Validasi apa yang masih kurang, misalnya format email atau panjang password?
Di Tambah.js, toast.success('Data Berhasil Ditambahkan') dipanggil di luar .then(). Apa masalahnya bila server ternyata gagal menyimpan data?
Komponen Tambah.js dipakai untuk route /tambah dan /update/:id. Jelaskan bagaimana useParams membedakan mode tambah dan mode ubah.
Di Home.js, setelah axios.delete data dimuat ulang memakai setTimeout 500 ms. Mengapa cara ini kurang tepat, dan bagaimana memakai await atau .then()?
Di Home.js, tabel diisi dengan data.map(). Mengapa setiap baris perlu atribut key, dan nilai apa yang dipakai sebagai key di sana?
# [Program] Backend Express dan REST API (Sub-CPMK 8 dan 13)
Jelaskan isi Server.js: middleware apa saja yang dipasang (cors, session, express.json, bodyParser) dan apa fungsi masing-masing.
Sebutkan endpoint di PostRouter.js beserta metode HTTP-nya (GET, POST, PUT, DELETE). Mengapa tiap operasi memakai metode yang berbeda?
Apa perbedaan req.params dan req.body? Tunjukkan contoh pemakaian keduanya di PostRouter.js.
Backend dibagi menjadi folder model, router, dan Server.js. Bagaimana pembagian ini mirip dengan pola MVC?
Bandingkan backend Node.js/Express ini dengan PHP: di mana kodenya berjalan, dan bagaimana masing-masing menerima data dari form?
# [Program] MySQL dan CRUD (Sub-CPMK 9 dan 10)
Jelaskan isi model/dbConnection.js. Apa itu connection pool, dan mengapa lebih baik daripada membuka koneksi baru di setiap permintaan?
Query di PostRouter.js memakai tanda tanya (?) dan array parameter. Apa fungsinya, dan apa hubungannya dengan pencegahan SQL Injection?
Bila terjadi error, beberapa route hanya menjalankan console.log(err) tanpa mengirim respons. Apa akibatnya bagi frontend, dan bagaimana memperbaikinya?
Jelaskan alur fitur ubah data: dari tombol Edit di Home.js, permintaan GET /post/rubah/:id, sampai PUT /post/update/:id.
Di berkas "Untuk Supabase", route /update membaca req.body.Nim ke variabel Nims, tetapi yang dikirim ke basis data adalah Nim. Apa yang terjadi saat route itu dipanggil?
Apa perbedaan menyimpan data di MySQL lokal (dbConnection.js) dibanding layanan basis data daring seperti Supabase?
# [Program] Session, login, dan keamanan (Sub-CPMK 11 dan 12)
Jelaskan alur login di Auth.js: dari mencari username, bcrypt.compare, sampai req.session.user diisi.
Apa fungsi middleware requireLogin, dan mengapa semua route di PostRouter.js memakainya?
Cookie session diatur httpOnly dan maxAge 1000 * 60 * 2. Apa arti kedua pengaturan itu bagi pengguna dan bagi keamanan?
Password akun login di-hash dengan bcrypt, tetapi kolom user_password di tabel user disimpan dan ditampilkan apa adanya. Apa risikonya, dan bagaimana memperbaikinya?
Secret session ditulis langsung di Server.js, dan secret JWT ditulis di berkas "untuk bcrypt". Mengapa ini berbahaya bila repo publik, dan bagaimana memakai .env serta .gitignore?
Repo ini punya dua cara login: session (Auth.js) dan JWT (berkas "untuk bcrypt"). Jelaskan perbedaan keduanya.
Pada versi JWT, route /login dipasangi verifyToken, padahal token baru didapat sesudah register. Apa masalah logika dari alur ini?
# [Program] Struktur repo dan deployment (Sub-CPMK 13 dan 14)
Folder node_modules ikut masuk ke repo (lebih dari 2.000 berkas). Mengapa sebaiknya tidak, dan bagaimana .gitignore dan package.json mengatasinya?
Alamat http://localhost:9090 dan http://localhost:5173 ditulis langsung di kode. Apa yang perlu diubah agar program bisa di-deploy ke hosting?
Jelaskan perintah npm start dan npm run server di package.json backend. Apa fungsi nodemon?
Repo berisi beberapa folder frontend (antar muka/muka, frontend/antar-muka, contoh_app). Bagaimana Anda merapikan struktur repo ini agar mudah dipahami anggota tim?
# [Fullstack] Konsep stack React, Express, Node.js, MySQL
Jelaskan peran React, Express, Node.js, dan MySQL dalam satu aplikasi web. Bagian mana yang berjalan di browser dan mana yang di server?
Apa perbedaan backend Node.js + Express dengan backend PHP, padahal keduanya sama-sama memakai MySQL?
Apa itu Node.js, dan mengapa JavaScript bisa dijalankan di server? Jelaskan singkat sifat non-blocking (event loop).
Apa fungsi npm dan berkas package.json? Jelaskan perbedaan dependencies dan devDependencies.
Jelaskan perbedaan require/module.exports (CommonJS) dengan import/export (ES Module), dan tunjukkan contoh keduanya di repo Program.
Tuliskan di editor fungsi async/await yang menunggu 2 detik lalu menampilkan teks "selesai". Jelaskan apa itu Promise.
# [Fullstack] React: komponen, props, dan hooks
Apa itu komponen di React? Tuliskan di editor komponen fungsi yang menerima props nama lalu menampilkan "Halo, nama".
Apa perbedaan props dan state di React? Berikan contoh kapan memakai masing-masing.
Tuliskan di editor komponen penghitung (counter) dengan useState: satu angka dan tombol untuk menambahnya.
Apa itu Virtual DOM, dan mengapa React tidak langsung mengubah DOM asli setiap kali state berubah?
Jelaskan aturan pemakaian hooks. Apa akibatnya bila useState dipanggil di dalam if atau perulangan?
# [Fullstack] React: mengambil data, form, dan routing
Tuliskan kode useEffect yang mengambil daftar data dari /api/produk (dengan fetch atau axios) lalu menyimpannya ke state.
Apa itu controlled component? Tuliskan contoh satu input form yang nilainya terhubung ke state.
Bagaimana menampilkan pesan "Memuat..." saat data belum siap, dan pesan kesalahan bila pengambilan data dari API gagal?
Tuliskan route React Router untuk halaman detail produk dengan parameter id, lalu tunjukkan cara membaca id itu di komponennya.
Bagaimana mengirim data dari komponen induk ke komponen anak, dan dari anak kembali ke induk (melalui fungsi di props)?
# [Fullstack] Express: routing dan middleware
Tuliskan di editor server Express minimal dengan endpoint GET /api/halo yang membalas JSON { pesan: "halo" }.
Apa itu middleware di Express? Tuliskan middleware sederhana yang mencatat metode dan URL setiap permintaan.
Rancang endpoint REST lengkap (GET, POST, PUT, DELETE) untuk sumber daya /api/produk, lalu jelaskan arti setiap endpoint.
Bagaimana menangani error di Express agar server tetap membalas dengan kode status yang tepat (400, 404, 500)?
Apa fungsi express.json(), dan apa yang terjadi pada req.body bila middleware itu tidak dipasang?
# [Fullstack] Node.js dan MySQL
Tuliskan di editor tabel MySQL produk (CREATE TABLE) dengan id auto increment, nama, harga, dan stok. Jelaskan tipe data yang dipilih.
Tuliskan kode Express + MySQL untuk endpoint GET /api/produk yang mengambil semua data, dan POST /api/produk yang menyimpan data baru.
Tuliskan query berparameter untuk mengambil satu produk berdasarkan id dari req.params. Mengapa tidak boleh menyambung string langsung ke SQL?
Apa perbedaan paket mysql dan mysql2? Bagaimana mengubah db.query yang memakai callback menjadi async/await dengan mysql2/promise?
Setelah INSERT, bagaimana mengetahui id data yang baru dibuat (insertId), dan setelah UPDATE atau DELETE bagaimana tahu ada baris yang berubah (affectedRows)?
Bagaimana membuat endpoint yang menampilkan data dari dua tabel berelasi (misalnya pesanan dan pelanggan) memakai JOIN?
Kapan perlu transaksi (BEGIN, COMMIT, ROLLBACK) di MySQL? Berikan contoh kasus di aplikasi toko daring.
# [Fullstack] Integrasi, autentikasi, dan deployment
Jelaskan alur lengkap sejak pengguna menekan tombol Simpan di React sampai data tersimpan di tabel MySQL lewat Express.
Bagaimana login dengan JWT bekerja: kapan token dibuat, di mana disimpan di sisi klien, dan bagaimana dikirim ke server? Bandingkan dengan session di Auth.js.
Mengapa password harus di-hash dengan bcrypt sebelum disimpan ke MySQL? Tuliskan kode hash saat register dan pengecekan saat login.
Apa itu CORS, dan mengapa sering muncul saat React (port 5173) memanggil Express di port lain? Bagaimana cara mengatasinya?
Apa fungsi berkas .env dan paket dotenv? Tunjukkan cara memindahkan host, user, password, dan nama database dari dbConnection.js ke .env.
Bagaimana mendeploy aplikasi ini: di mana frontend React (hasil npm run build), backend Express, dan database MySQL dijalankan, dan apa saja yang perlu diubah?`;
const BAWAAN = { namaUjian: 'Presentasi', mataKuliah: 'Pemrograman Berbasis Web',
  durasiUTS: 15, durasiUAS: 15, dibukaUTS: true, dibukaUAS: true, wajibLayar: true,
  tanyaJawab: true, jumlahPertanyaan: 3, waktuJawab: 90, bankUTS: BANK_UTS, bankUAS: BANK_UAS };
const durasiJenis = (set, jenis) => Number(jenis === 'UTS' ? set.durasiUTS : set.durasiUAS) || 15;
const dibukaJenis = (set, jenis) => !!(jenis === 'UTS' ? set.dibukaUTS : set.dibukaUAS);
const HURUF = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const MAKS_SEL = 49000;

/* ---------------- pintu masuk ---------------- */
function doGet() { return json({ ok: true, pesan: 'API presentasi aktif' }); }

function doPost(e) {
  let b;
  try { b = JSON.parse((e && e.postData && e.postData.contents) || '{}'); }
  catch (err) { return json({ ok: false, error: 'Data tidak valid' }); }
  try { return json(proses(b)); }
  catch (err) { return json({ ok: false, error: String((err && err.message) || err) }); }
}
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function proses(b) {
  // Versi Next.js: bila Script Property RAHASIA_SERVER diisi, hanya server Next.js (yang tahu rahasianya) yang dilayani
  const rahasia = PropertiesService.getScriptProperties().getProperty('RAHASIA_SERVER');
  if (rahasia && String(b.rahasia || '') !== rahasia) throw new Error('Akses ditolak');
  delete b.rahasia;
  const aksi = String(b.aksi || '');
  if (aksi.indexOf('admin_') === 0 && String(b.sandi || '') !== ADMIN_PASSWORD) throw new Error('Sandi admin salah');
  switch (aksi) {
    case 'masuk': return denganKunci(() => masuk(b));
    case 'mulai': return denganKunci(() => mulai(b));
    case 'frame': return frame(b);
    case 'pelanggaran': return denganKunci(() => pelanggaran(b));
    case 'rekaman': return rekaman(b);
    case 'selesai': return denganKunci(() => selesai(b));
    case 'tanya_mulai': return denganKunci(() => tanyaMulai(b));
    case 'tanya_progres': return denganKunci(() => tanyaProgres(b));
    case 'admin_pertanyaan': return denganKunci(() => adminPertanyaan(b));
    case 'admin_login': return { ok: true };
    case 'admin_data': return adminData();
    case 'admin_frames': return adminFrames(b);
    case 'admin_tambah': return denganKunci(() => adminTambah(b));
    case 'admin_hapus': return denganKunci(() => adminHapus(b));
    case 'admin_reset': return denganKunci(() => adminReset(b));
    case 'admin_lepas_perangkat': return denganKunci(() => adminLepasPerangkat(b));
    case 'admin_detail': return adminDetail(b);
    case 'admin_nilai': return denganKunci(() => adminNilai(b));
    case 'admin_pengaturan': return adminPengaturan(b);
    case 'admin_perintah': return denganKunci(() => adminPerintah(b));
    case 'admin_rekaman_daftar': return adminRekamanDaftar(b);
    case 'admin_rekaman_ambil': return adminRekamanAmbil(b);
    default: throw new Error('Aksi tidak dikenal: ' + aksi);
  }
}

/* ---------------- utilitas ---------------- */
function denganKunci(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try { return fn(); } finally { lock.releaseLock(); }
}
function sheet(nama, kolom) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(nama);
  if (!sh) {
    sh = ss.insertSheet(nama);
    sh.appendRow(kolom);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, kolom.length).setFontWeight('bold');
  } else if (sh.getLastColumn() < kolom.length) {
    const kepala = sh.getRange(1, 1, 1, kolom.length);   // sheet versi lama: tambah kolom baru
    kepala.setValues([kolom]); kepala.setFontWeight('bold');
  }
  return sh;
}
const shPeserta = () => sheet('Peserta', KOLOM_PESERTA);
const shPelanggaran = () => sheet('Pelanggaran', KOLOM_PELANGGARAN);
function semua(sh, lebar) {
  const n = sh.getLastRow();
  return n < 2 ? [] : sh.getRange(2, 1, n - 1, lebar).getValues();
}
function ms(v) { if (v instanceof Date) return v.getTime(); const n = Number(v); return n > 0 ? n : null; }
function angka(v) { return v === '' || v == null ? null : Number(v); }
function normalToken(t) { return String(t || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12); }
function pengaturan() {
  let s = {};
  const props = PropertiesService.getScriptProperties();
  try { s = JSON.parse(props.getProperty('pengaturan') || '{}'); } catch (e) { s = {}; }
  delete s.bankUTS; delete s.bankUAS;   // versi lama menyimpan bank di sini
  s.bankUTS = bacaBank(props, 'UTS') || BANK_UTS;
  s.bankUAS = bacaBank(props, 'UAS') || BANK_UAS;
  return Object.assign({}, BAWAAN, s);
}
function keObj(r) {
  return {
    token: String(r[P.token]), nama: String(r[P.nama]), nim: String(r[P.nim]),
    jenis: String(r[P.jenis]) === 'UTS' ? 'UTS' : 'UAS', judul: String(r[P.judul] || ''),
    status: String(r[P.status] || 'belum'), mulai: ms(r[P.mulai]), selesai: ms(r[P.selesai]),
    pelanggaran: Number(r[P.pelanggaran]) || 0,
    nilai: angka(r[P.nilai]), catatan: String(r[P.catatan] || ''),
    aktif: ms(r[P.aktif]), dibuat: ms(r[P.dibuat]), sesi: Number(r[P.sesi]) || 0,
    khusus: String(r[P.khusus] || ''), pertanyaan: daftarJson(r[P.pertanyaan]), tambahan: daftarJson(r[P.tambahan]),
    dijawab: Number(r[P.dijawab]) || 0, sumber: String(r[P.sumber] || ''),
    kelas: String(r[P.kelas] || ''), perangkat: String(r[P.perangkat] || '')
  };
}
function daftarJson(v) {
  try { const a = v ? JSON.parse(v) : []; return Array.isArray(a) ? a.map(String) : []; } catch (e) { return []; }
}
/** Bank -> kelompok per topik. Baris '# ...' membuka topik baru. */
function kelompokBank(teks) {
  const grup = []; let kini = null;
  baris(teks).forEach(l => {
    if (l.charAt(0) === '#') {
      const topik = l.replace(/^#+\s*/, ''), m = topik.match(/^\[([^\]]+)\]/);
      kini = { topik: topik, kelompok: m ? m[1].trim() : 'RPS', soal: [] }; grup.push(kini); return;
    }
    if (!kini) { kini = { topik: '', kelompok: 'RPS', soal: [] }; grup.push(kini); }
    kini.soal.push(l);
  });
  return grup.filter(g => g.soal.length);
}
function acakUrutan(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
/** n pertanyaan: bergiliran antar-kelompok (urutan acak), di dalam kelompok dari topik yang belum terpakai,
 *  dan selalu memilih pertanyaan yang PALING JARANG dipakai peserta lain (pakai = {pertanyaan: jumlah}),
 *  dengan pengundian acak bila jumlahnya sama. */
function pilihAcak(teks, n, pakai) {
  pakai = pakai || {};
  const grup = kelompokBank(teks);
  const nama = acakUrutan(grup.map(g => g.kelompok).filter((k, i, a) => a.indexOf(k) === i));
  const hasil = [], topikDipakai = {};
  let kosong = 0;
  for (let giliran = 0; hasil.length < n && kosong < nama.length; giliran++) {
    const kel = nama[giliran % nama.length];
    let calon = [];
    grup.filter(g => g.kelompok === kel).forEach(g => g.soal.forEach(q => {
      if (hasil.indexOf(q) < 0) calon.push({ q: q, topikBaru: !topikDipakai[g.topik], topik: g.topik, n: pakai[q] || 0, acak: Math.random() });
    }));
    if (!calon.length) { kosong++; continue; }
    kosong = 0;
    if (calon.some(c => c.topikBaru)) calon = calon.filter(c => c.topikBaru);
    calon.sort((a, b) => a.n - b.n || a.acak - b.acak);
    hasil.push(calon[0].q); topikDipakai[calon[0].topik] = true;
  }
  return hasil;
}
/** Hitung pemakaian tiap pertanyaan bank oleh peserta lain berjenis sama, dan kumpulkan kombinasi mereka. */
function pemakaianBank(teks, jenis, kecualiToken) {
  const tpl = []; kelompokBank(teks).forEach(g => g.soal.forEach(q => tpl.push(q)));
  const pakai = {}, kombinasi = {};
  semua(shPeserta(), KOLOM_PESERTA.length).forEach(r => {
    if (!r[P.token] || String(r[P.token]) === kecualiToken || String(r[P.jenis]) !== jenis) return;
    const ada = {}; daftarJson(r[P.pertanyaan]).forEach(q => { ada[q] = true; });
    const judul = String(r[P.judul] || ''), milik = [];
    tpl.forEach(t => { if (ada[isiJudul(t, judul)]) { pakai[t] = (pakai[t] || 0) + 1; milik.push(t); } });
    if (milik.length) kombinasi[milik.slice().sort().join('\n')] = true;
  });
  return { pakai: pakai, kombinasi: kombinasi };
}
/** Bank disimpan dalam beberapa properti (bankUTS_0, bankUTS_1, ...) karena satu properti maksimal 9 KB. */
function bacaBank(props, j) {
  const n = Number(props.getProperty('bank' + j + '_n') || 0);
  if (!n) return props.getProperty('bank' + j);            // format versi sebelumnya
  let t = '';
  for (let k = 0; k < n; k++) t += props.getProperty('bank' + j + '_' + k) || '';
  return t;
}
function simpanBank(props, j, teks) {
  const lama = Number(props.getProperty('bank' + j + '_n') || 0);
  for (let k = 0; k < Math.max(lama, 8); k++) props.deleteProperty('bank' + j + '_' + k);
  props.deleteProperty('bank' + j + '_n'); props.deleteProperty('bank' + j);
  if (teks == null) return null;
  let t = String(teks).slice(0, 48000);
  const potong = [];
  while (t.length && potong.length < 8) {
    let n = Math.min(t.length, 8000);
    while (ukuranByte(t.slice(0, n)) > 8000) n -= 200;
    potong.push(t.slice(0, n)); t = t.slice(n);
  }
  potong.forEach((x, k) => props.setProperty('bank' + j + '_' + k, x));
  props.setProperty('bank' + j + '_n', String(potong.length));
  return potong.join('');
}
function ukuranByte(t) { return unescape(encodeURIComponent(t)).length; }
function baris(teks) { return String(teks || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean); }
function isiJudul(q, judul) {
  if (judul) return q.replace(/["“]?\{judul\}["”]?/g, '"' + judul + '"');
  return q.replace(/\bweb ["“]?\{judul\}["”]?/g, 'web Anda').replace(/["“]?\{judul\}["”]?/g, 'presentasi Anda');
}
function cariPeserta(token) {
  token = normalToken(token);
  if (!token) return null;
  const sh = shPeserta();
  const rows = semua(sh, KOLOM_PESERTA.length);
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][P.token]) === token) return { sh, baris: i + 2, row: rows[i], obj: keObj(rows[i]) };
  }
  return null;
}
function tulisBaris(p, ubah) {
  const row = p.row.slice();
  for (const k in ubah) row[P[k]] = ubah[k];
  p.sh.getRange(p.baris, 1, 1, KOLOM_PESERTA.length).setValues([row]);
  p.row = row; p.obj = keObj(row);
}
function sisaDetik(o, set) {
  const d = durasiJenis(set, o.jenis) * 60;
  if (!o.mulai) return d;
  return Math.max(0, Math.round(d - (Date.now() - o.mulai) / 1000));
}
function catatPelanggaran(p, jenis, foto) {
  foto = String(foto || '');
  shPelanggaran().appendRow([new Date(), p.obj.token, p.obj.nim, p.obj.nama, String(jenis).slice(0, 200), foto.length < MAKS_SEL ? foto : '']);
  tulisBaris(p, { pelanggaran: p.obj.pelanggaran + 1 });
}
function hapusPelanggaran(token) {
  const sh = shPelanggaran();
  const rows = semua(sh, KOLOM_PELANGGARAN.length);
  const sisa = rows.filter(r => String(r[1]) !== token);
  if (sisa.length === rows.length) return;
  sh.getRange(2, 1, rows.length, KOLOM_PELANGGARAN.length).clearContent();
  if (sisa.length) sh.getRange(2, 1, sisa.length, KOLOM_PELANGGARAN.length).setValues(sisa);
}

/* ---------------- Google Drive (rekaman) ---------------- */
function folderRoot() {
  const pr = PropertiesService.getScriptProperties();
  const id = pr.getProperty('folderRekaman');
  if (id) { try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) { /* buat baru */ } }
  const f = DriveApp.createFolder('Rekaman Presentasi (UTS-UAS)');
  pr.setProperty('folderRekaman', f.getId());
  return f;
}
function folderPeserta(token, buat, label) {
  const cache = CacheService.getScriptCache();
  const id = cache.get('fd_' + token);
  if (id) { try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) { /* cari lagi */ } }
  const root = folderRoot();
  // nama folder: "TOKEN - NAMA (UTS)" agar mudah dicari di Drive
  let f = null;
  const it = root.getFolders();
  while (it.hasNext()) {
    const x = it.next();
    const n = x.getName();
    if (!x.isTrashed() && (n === token || n.indexOf(token + ' - ') === 0)) { f = x; break; }
  }
  if (!f && buat) f = root.createFolder(label ? token + ' - ' + label : token);
  if (f) cache.put('fd_' + token, f.getId(), 21600);
  return f;
}
function hapusRekaman(token) {
  const f = folderPeserta(token, false);
  if (f) f.setTrashed(true);
  CacheService.getScriptCache().remove('fd_' + token);
}

/* ---------------- PESERTA ---------------- */
/* ---------------- SEKALI LOGIN ----------------
 * 1. Token terkunci ke perangkat (browser) pertama yang dipakai login. Perangkat lain ditolak.
 *    Memuat ulang halaman di perangkat yang sama tetap boleh selama presentasi belum selesai.
 * 2. Setelah selesai, token tidak bisa dipakai lagi (termasuk bila peserta menutup browser tanpa
 *    menekan Akhiri: token ditutup otomatis setelah waktu presentasi + tanya jawab + 15 menit).
 * Dosen bisa membuka kunci perangkat (Detail -> Izinkan perangkat lain) atau mereset token. */
const TOLERANSI_MENIT = 15;
function batasWaktu(o, set) {
  if (!o.mulai) return null;
  const tanya = set.tanyaJawab ? (Number(set.jumlahPertanyaan) || 3) * ((Number(set.waktuJawab) || 90) + 30) : 0;
  return o.mulai + (durasiJenis(set, o.jenis) * 60 + tanya + TOLERANSI_MENIT * 60) * 1000;
}
const kadaluarsa = (o, set) => o.status === 'berlangsung' && batasWaktu(o, set) !== null && Date.now() > batasWaktu(o, set);
const PESAN_SELESAI = o => 'Presentasi ' + o.jenis + ' Anda sudah selesai. Token hanya bisa dipakai satu kali login, jadi tidak bisa masuk lagi.';
function cekSekaliLogin(p, b, set) {
  const o = p.obj;
  if (kadaluarsa(o, set)) {
    tulisBaris(p, { status: 'selesai', selesai: new Date(batasWaktu(o, set)) });
    catatPelanggaran(p, 'Sesi ditutup otomatis: waktu habis tanpa menekan Akhiri', '');
  }
  if (p.obj.status === 'selesai') throw new Error(PESAN_SELESAI(p.obj));
  const id = String(b.perangkat || '').slice(0, 64);
  if (!id) throw new Error('Browser tidak mengirim identitas perangkat. Muat ulang halaman, lalu coba lagi.');
  if (o.perangkat && o.perangkat !== id) {
    catatPelanggaran(p, 'Percobaan login dari perangkat lain (ditolak)', '');
    throw new Error('Token ini sudah dipakai login di perangkat lain. Satu token hanya untuk satu kali login di satu perangkat. Bila perangkat Anda bermasalah, hubungi pengawas.');
  }
  if (!o.perangkat) tulisBaris(p, { perangkat: id });
}

function masuk(b) {
  const set = pengaturan();
  const p = cariPeserta(b.token);
  if (!p) throw new Error('Token tidak dikenal. Periksa kembali token dari pengawas.');
  if (!dibukaJenis(set, p.obj.jenis) && p.obj.status !== 'berlangsung' && p.obj.status !== 'selesai')
    throw new Error('Sesi presentasi ' + p.obj.jenis + ' belum dibuka atau sudah ditutup oleh pengawas.');
  cekSekaliLogin(p, b, set);
  const o = p.obj;
  if (!dibukaJenis(set, o.jenis) && o.status !== 'berlangsung') throw new Error('Sesi presentasi ' + o.jenis + ' belum dibuka atau sudah ditutup oleh pengawas.');
  if (o.status === 'belum') tulisBaris(p, { status: 'siap', aktif: new Date() });
  CacheService.getScriptCache().put('v_' + o.token, '1', 21600);
  return {
    ok: true, token: o.token, nama: o.nama, nim: o.nim, judul: o.judul, status: p.obj.status,
    namaUjian: set.namaUjian, jenis: o.jenis, mataKuliah: set.mataKuliah, durasi: durasiJenis(set, o.jenis),
    wajibLayar: !!set.wajibLayar, sisa: sisaDetik(o, set),
    tanyaJawab: !!set.tanyaJawab, waktuJawab: Number(set.waktuJawab) || 90
  };
}

function mulai(b) {
  const set = pengaturan();
  const p = cariPeserta(b.token);
  if (!p) throw new Error('Token tidak dikenal.');
  cekSekaliLogin(p, b, set);
  const o = p.obj;
  if (o.status === 'berlangsung') {
    tulisBaris(p, { sesi: o.sesi + 1, aktif: new Date() });
    catatPelanggaran(p, 'Masuk ulang / memuat ulang halaman presentasi', b.foto);
    folderPeserta(o.token, true, o.nama + ' (' + o.jenis + ')');
    const r = { ok: true, sisa: sisaDetik(o, set), sesi: p.obj.sesi, lanjut: true };
    if (o.pertanyaan.length) Object.assign(r, { fase: 'tanya', pertanyaan: o.pertanyaan, dijawab: o.dijawab, waktuJawab: Number(set.waktuJawab) || 90 });
    return r;
  }
  if (!dibukaJenis(set, o.jenis)) throw new Error('Sesi presentasi ' + o.jenis + ' belum dibuka atau sudah ditutup oleh pengawas.');
  const now = new Date();
  tulisBaris(p, { status: 'berlangsung', mulai: now, sesi: 1, aktif: now });
  folderPeserta(o.token, true, o.nama + ' (' + o.jenis + ')');
  return { ok: true, sisa: durasiJenis(set, o.jenis) * 60, sesi: 1, lanjut: false };
}

function frame(b) {
  const token = normalToken(b.token);
  const cache = CacheService.getScriptCache();
  if (!cache.get('v_' + token)) {
    if (!cariPeserta(token)) return { ok: false, error: 'Token tidak dikenal' };
    cache.put('v_' + token, '1', 21600);
  }
  const t = Date.now();
  let data = JSON.stringify({ kamera: b.kamera || '', layar: b.layar || '', t });
  if (data.length > 95000) data = JSON.stringify({ kamera: b.kamera || '', layar: '', t });
  if (data.length <= 95000) cache.put('f_' + token, data, 300);
  cache.put('a_' + token, JSON.stringify({ t, info: (b.info && typeof b.info === 'object') ? b.info : {}, layar: !!b.layar }), 300);
  let c = {};
  try { c = JSON.parse(cache.get('c_' + token) || '{}'); } catch (e) { c = {}; }
  const balas = { ok: true, pesan: c.pesan || null, akhiri: !!c.akhiri };
  const q = cache.get('q_' + token);
  if (q) { try { balas.pertanyaan = JSON.parse(q); } catch (e) { /* abaikan */ } }
  if (c.pesan) {
    delete c.pesan;
    if (c.akhiri) cache.put('c_' + token, JSON.stringify(c), 600); else cache.remove('c_' + token);
  }
  return balas;
}

function pelanggaran(b) {
  const p = cariPeserta(b.token);
  if (!p || p.obj.status !== 'berlangsung') return { ok: false, error: 'Sesi tidak aktif' };
  catatPelanggaran(p, b.jenis || 'Pelanggaran', b.foto);
  return { ok: true };
}

function rekaman(b) {
  const token = normalToken(b.token);
  const seg = String(b.segmen || '');
  const no = Math.floor(Number(b.no));
  if (!/^\d{1,3}-\d{1,3}$/.test(seg) || !(no >= 1 && no <= 9999)) throw new Error('Nomor bagian rekaman tidak valid');
  const cache = CacheService.getScriptCache();
  if (!cache.get('v_' + token)) {
    const p = cariPeserta(token);
    if (!p) throw new Error('Token tidak dikenal');
    cache.put('v_' + token, '1', 21600);
  }
  const bytes = Utilities.base64Decode(String(b.data || ''));
  if (!bytes.length) return { ok: true };
  const nama = token + '_' + seg.split('-').map(x => ('00' + x).slice(-3)).join('-') + '_' + ('000' + no).slice(-4) + '.part';
  const folder = folderPeserta(token, true);
  const ada = folder.getFilesByName(nama);
  if (ada.hasNext()) return { ok: true, ulang: true };      // kiriman ulang: jangan dobel
  folder.createFile(Utilities.newBlob(bytes, 'application/octet-stream', nama));
  return { ok: true };
}

function selesai(b) {
  const p = cariPeserta(b.token);
  if (!p) throw new Error('Token tidak dikenal.');
  if (p.obj.status === 'selesai') return { ok: true, sudah: true };
  if (p.obj.status !== 'berlangsung') throw new Error('Presentasi belum dimulai.');
  tulisBaris(p, { status: 'selesai', selesai: new Date(), aktif: new Date() });
  CacheService.getScriptCache().removeAll(['f_' + p.obj.token, 'a_' + p.obj.token, 'c_' + p.obj.token, 'q_' + p.obj.token]);
  return { ok: true };
}

/* ---------------- TANYA JAWAB ---------------- */
function tanyaMulai(b) {
  const set = pengaturan();
  const p = cariPeserta(b.token);
  if (!p || p.obj.status !== 'berlangsung') throw new Error('Sesi tidak aktif');
  if (kadaluarsa(p.obj, set)) { tulisBaris(p, { status: 'selesai', selesai: new Date() }); throw new Error(PESAN_SELESAI(p.obj)); }
  const o = p.obj;
  let daftar = o.pertanyaan, sumber = o.sumber;
  if (!daftar.length) {
    const n = Number(set.jumlahPertanyaan) || 3;
    const khusus = baris(o.khusus);
    if (khusus.length) { daftar = khusus; sumber = 'dosen'; }
    else {
      const bank = o.jenis === 'UTS' ? set.bankUTS : set.bankUAS;
      const info = pemakaianBank(bank, o.jenis, o.token);
      daftar = pilihAcak(bank, n, info.pakai);
      for (let coba = 0; coba < 30 && info.kombinasi[daftar.slice().sort().join('\n')]; coba++) {
        const acak = {}; Object.keys(info.pakai).forEach(k => { acak[k] = info.pakai[k] + Math.random() * (coba + 1); });
        daftar = pilihAcak(bank, n, acak);               // kombinasi sama dengan peserta lain: undi ulang
      }
      sumber = 'bank';
    }
    daftar = daftar.concat(o.tambahan).map(q => isiJudul(q, o.judul)).slice(0, 30);
    tulisBaris(p, { pertanyaan: JSON.stringify(daftar), tambahan: '', dijawab: 0, sumber: sumber });
  }
  CacheService.getScriptCache().put('q_' + o.token, JSON.stringify(daftar), 21600);
  return { ok: true, pertanyaan: daftar, dijawab: p.obj.dijawab, waktuJawab: Number(set.waktuJawab) || 90, sumber: sumber };
}

function tanyaProgres(b) {
  const p = cariPeserta(b.token);
  if (!p || p.obj.status !== 'berlangsung') return { ok: false, error: 'Sesi tidak aktif' };
  const no = Math.max(0, Math.min(p.obj.pertanyaan.length, Math.floor(Number(b.dijawab) || 0)));
  if (no > p.obj.dijawab) tulisBaris(p, { dijawab: no, aktif: new Date() });
  return { ok: true };
}

function adminPertanyaan(b) {
  const p = cariPeserta(b.token);
  if (!p) throw new Error('Peserta tidak ditemukan');
  tulisBaris(p, { khusus: baris(b.teks).join('\n').slice(0, 6000) });
  return { ok: true, sudahDimulai: p.obj.pertanyaan.length > 0 };
}

/* ---------------- ADMIN ---------------- */
function adminData() {
  const set = pengaturan();
  const daftar = semua(shPeserta(), KOLOM_PESERTA.length).filter(r => r[P.token]).map(keObj);
  const live = daftar.length ? CacheService.getScriptCache().getAll(daftar.map(o => 'a_' + o.token)) : {};
  daftar.forEach(o => {
    let a = null;
    try { a = live['a_' + o.token] ? JSON.parse(live['a_' + o.token]) : null; } catch (e) { a = null; }
    o.online = !!a && Date.now() - a.t < 30000;
    o.info = a ? a.info : null;
    o.layar = a ? a.layar : false;
    o.sisa = o.status === 'berlangsung' ? sisaDetik(o, set) : null;
    o.terkunci = !!o.perangkat; delete o.perangkat;
    o.kadaluarsa = kadaluarsa(o, set);
  });
  return { ok: true, peserta: daftar, pengaturan: set, bankBawaan: { UTS: BANK_UTS, UAS: BANK_UAS }, sheetUrl: SpreadsheetApp.getActiveSpreadsheet().getUrl() };
}

function adminFrames(b) {
  const tokens = (Array.isArray(b.tokens) ? b.tokens : []).map(normalToken).filter(Boolean).slice(0, 60);
  const got = tokens.length ? CacheService.getScriptCache().getAll(tokens.map(t => 'f_' + t)) : {};
  const frames = {};
  tokens.forEach(t => { try { if (got['f_' + t]) frames[t] = JSON.parse(got['f_' + t]); } catch (e) { /* abaikan */ } });
  return { ok: true, frames };
}

function adminTambah(b) {
  const sh = shPeserta();
  const rows = semua(sh, KOLOM_PESERTA.length);
  // b.jenis: 'UTS', 'UAS', atau 'KEDUANYA' (satu token UTS + satu token UAS per mahasiswa)
  const daftarJenis = b.jenis === 'KEDUANYA' ? ['UTS', 'UAS'] : [b.jenis === 'UTS' ? 'UTS' : 'UAS'];
  const ada = {}, tokenAda = {};
  rows.forEach(r => { ada[String(r[P.nim]).trim() + '|' + String(r[P.jenis])] = true; tokenAda[String(r[P.token])] = true; });
  const baru = [], dilewati = [];
  let kelas = String(b.kelas || '').trim().slice(0, 40);
  String(b.daftar || '').split(/\r?\n/).forEach(baris => {
    if (baris.trim().charAt(0) === '#') { kelas = baris.trim().replace(/^#+\s*/, '').replace(/^kelas\s+/i, '').slice(0, 40); return; }
    const x = baris.split(/[;\t|]/).map(s => s.trim());
    const nama = (x[0] || '').slice(0, 120), nim = (x[1] || '').slice(0, 40), judul = (x[2] || '').slice(0, 200);
    if (!nama) return;
    daftarJenis.forEach(jenis => {
      if (nim && ada[nim + '|' + jenis]) { dilewati.push(nama + ' (' + jenis + ')'); return; }
      let t;
      do { t = ''; for (let i = 0; i < 6; i++) t += HURUF[Math.floor(Math.random() * HURUF.length)]; } while (tokenAda[t]);
      tokenAda[t] = true;
      if (nim) ada[nim + '|' + jenis] = true;
      const row = new Array(KOLOM_PESERTA.length).fill('');
      row[P.token] = t; row[P.nama] = nama.toUpperCase(); row[P.nim] = nim; row[P.jenis] = jenis; row[P.judul] = judul;
      row[P.status] = 'belum'; row[P.pelanggaran] = 0; row[P.dibuat] = new Date(); row[P.sesi] = 0; row[P.kelas] = kelas;
      baru.push(row);
    });
  });
  if (baru.length) sh.getRange(sh.getLastRow() + 1, 1, baru.length, KOLOM_PESERTA.length).setValues(baru);
  return { ok: true, dibuat: baru.length, dilewati };
}

function adminHapus(b) {
  const p = cariPeserta(b.token);
  if (!p) throw new Error('Peserta tidak ditemukan');
  p.sh.deleteRow(p.baris);
  hapusPelanggaran(p.obj.token);
  hapusRekaman(p.obj.token);
  CacheService.getScriptCache().removeAll(['f_', 'a_', 'c_', 'v_'].map(k => k + p.obj.token));
  return { ok: true };
}

function adminReset(b) {
  const p = cariPeserta(b.token);
  if (!p) throw new Error('Peserta tidak ditemukan');
  tulisBaris(p, { status: 'belum', mulai: '', selesai: '', pelanggaran: 0, nilai: '', catatan: '', aktif: '', sesi: 0,
    pertanyaan: '', tambahan: '', dijawab: '', sumber: '', perangkat: '' });
  hapusPelanggaran(p.obj.token);
  hapusRekaman(p.obj.token);
  CacheService.getScriptCache().removeAll(['f_', 'a_', 'c_', 'q_'].map(k => k + p.obj.token));
  return { ok: true };
}

function adminLepasPerangkat(b) {
  const p = cariPeserta(b.token);
  if (!p) throw new Error('Peserta tidak ditemukan');
  if (p.obj.status === 'selesai') throw new Error('Presentasi sudah selesai. Pakai Reset bila peserta harus mengulang dari awal.');
  tulisBaris(p, { perangkat: '' });
  return { ok: true };
}

function adminDetail(b) {
  const p = cariPeserta(b.token);
  if (!p) throw new Error('Peserta tidak ditemukan');
  const o = p.obj;
  o.sisa = o.status === 'berlangsung' ? sisaDetik(o, pengaturan()) : null;
  o.terkunci = !!o.perangkat; delete o.perangkat;
  const langgar = semua(shPelanggaran(), KOLOM_PELANGGARAN.length)
    .filter(r => String(r[1]) === o.token)
    .map(r => ({ waktu: ms(r[0]), jenis: String(r[4]), foto: String(r[5] || '') }));
  return { ok: true, peserta: o, pelanggaran: langgar, pengaturan: pengaturan() };
}

function adminNilai(b) {
  // Satu nilai langsung (0–100) + catatan opsional. Nilai kosong = hapus nilai.
  const p = cariPeserta(b.token);
  if (!p) throw new Error('Peserta tidak ditemukan');
  const ubah = {};
  if ('nilai' in b) {
    const v = String(b.nilai == null ? '' : b.nilai).trim().replace(',', '.');
    if (v !== '' && (isNaN(Number(v)) || Number(v) < 0 || Number(v) > 100)) throw new Error('Nilai harus angka 0–100');
    ubah.nilai = v === '' ? '' : Math.round(Number(v) * 10) / 10;
  }
  if ('catatan' in b) ubah.catatan = String(b.catatan || '').slice(0, 2000);
  tulisBaris(p, ubah);
  return { ok: true, nilai: p.obj.nilai };
}

function adminPengaturan(b) {
  const s = Object.assign(pengaturan(), b.pengaturan || {});
  s.durasiUTS = Math.max(1, Math.min(240, Math.round(Number(s.durasiUTS) || 15)));
  s.durasiUAS = Math.max(1, Math.min(240, Math.round(Number(s.durasiUAS) || 15)));
  s.dibukaUTS = !!s.dibukaUTS;
  s.dibukaUAS = !!s.dibukaUAS;
  s.wajibLayar = !!s.wajibLayar;
  s.tanyaJawab = !!s.tanyaJawab;
  s.jumlahPertanyaan = Math.max(1, Math.min(10, Math.round(Number(s.jumlahPertanyaan) || 3)));
  s.waktuJawab = Math.max(15, Math.min(600, Math.round(Number(s.waktuJawab) || 90)));
  delete s.durasi; delete s.dibuka; delete s.jenis;
  s.namaUjian = String(s.namaUjian || BAWAAN.namaUjian).slice(0, 120);
  s.mataKuliah = String(s.mataKuliah || '').slice(0, 120);
  Object.keys(s).forEach(k => { if (!(k in BAWAAN)) delete s[k]; });   // simpan hanya pengaturan yang dikenal
  const props = PropertiesService.getScriptProperties();
  ['UTS', 'UAS'].forEach(j => {
    const bawaan = j === 'UTS' ? BANK_UTS : BANK_UAS;
    let t = String(s['bank' + j] == null ? '' : s['bank' + j]).replace(/\r/g, '').trim();
    if (!t || t === bawaan) { simpanBank(props, j, null); t = bawaan; }   // kosong = kembali ke bank bawaan
    else t = simpanBank(props, j, t);
    s['bank' + j] = t;
  });
  const simpan = Object.assign({}, s); delete simpan.bankUTS; delete simpan.bankUAS;
  props.setProperty('pengaturan', JSON.stringify(simpan));
  return { ok: true, pengaturan: s, bankBawaan: { UTS: BANK_UTS, UAS: BANK_UAS } };
}

function adminPerintah(b) {
  const token = normalToken(b.token);
  const cache = CacheService.getScriptCache();
  let c = {};
  try { c = JSON.parse(cache.get('c_' + token) || '{}'); } catch (e) { c = {}; }
  if (b.pesan) c.pesan = String(b.pesan).slice(0, 300);
  if (b.akhiri) c.akhiri = true;
  if (b.pesan || b.akhiri) cache.put('c_' + token, JSON.stringify(c), 600);
  if (b.pertanyaan) {
    // pertanyaan langsung dari dosen: masuk ke daftar tanya jawab peserta
    const p = cariPeserta(token);
    if (!p) throw new Error('Peserta tidak ditemukan');
    const q = isiJudul(String(b.pertanyaan).trim().slice(0, 500), p.obj.judul);
    if (p.obj.pertanyaan.length) {
      const daftar = p.obj.pertanyaan.concat([q]);
      tulisBaris(p, { pertanyaan: JSON.stringify(daftar) });
      cache.put('q_' + token, JSON.stringify(daftar), 21600);
      return { ok: true, ke: 'langsung', urutan: daftar.length };
    }
    tulisBaris(p, { tambahan: JSON.stringify(p.obj.tambahan.concat([q])) });
    return { ok: true, ke: 'antrian' };
  }
  return { ok: true };
}

function adminRekamanDaftar(b) {
  const token = normalToken(b.token);
  const folder = folderPeserta(token, false);
  if (!folder) return { ok: true, segmen: [], folderUrl: null };
  const seg = {};
  const it = folder.getFiles();
  while (it.hasNext()) {
    const f = it.next();
    const m = /^([A-Z0-9]+)_(\d{3}-\d{3})_(\d{4})\.part$/.exec(f.getName());
    if (!m || m[1] !== token) continue;
    (seg[m[2]] = seg[m[2]] || []).push({ id: f.getId(), no: Number(m[3]), ukuran: f.getSize() });
  }
  const daftar = Object.keys(seg).sort().map(k => {
    const bagian = seg[k].sort((a, b) => a.no - b.no);
    return { segmen: k, bagian, ukuran: bagian.reduce((a, x) => a + x.ukuran, 0) };
  });
  return { ok: true, segmen: daftar, folderUrl: folder.getUrl() };
}

function adminRekamanAmbil(b) {
  const token = normalToken(b.token);
  const ids = (Array.isArray(b.ids) ? b.ids : []).slice(0, 40);
  const hasil = {};
  let total = 0;
  ids.forEach(id => {
    if (total > 20e6) return;
    const f = DriveApp.getFileById(String(id));
    if (f.getName().indexOf(token + '_') !== 0) return;   // hanya file milik token ini
    const bytes = f.getBlob().getBytes();
    total += bytes.length;
    hasil[id] = Utilities.base64Encode(bytes);
  });
  return { ok: true, data: hasil };
}
