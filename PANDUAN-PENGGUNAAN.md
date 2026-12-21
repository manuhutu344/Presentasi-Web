# Panduan penggunaan

## Alur pemakaian

**Dosen, sebelum sesi**
1. Buka `halaman admin (`/admin`)` dan masuk dengan sandi.
2. Buka tab **Pengaturan**. Isi nama sesi, mata kuliah, **durasi UTS** dan **durasi UAS**, sesi mana yang dibuka, dan apakah berbagi layar wajib.
3. Buka tab **Peserta & Nilai**. Pada **Buat token untuk**, pilih *UTS dan UAS*, *UTS saja*, atau *UAS saja*.
   - Bila memilih *UTS dan UAS*, setiap mahasiswa mendapat **2 token berbeda**.
   - Bila memilih *UTS saja*, token UAS bisa dibuat belakangan dengan daftar yang sama. Mahasiswa yang sudah punya token UAS dilewati.
4. Tempel daftar `NAMA;NIM;JUDUL` (judul boleh kosong), lalu klik **Buat token**. Baris `# A` mengatur kelas untuk baris-baris di bawahnya. Isi berkas `peserta.txt` (kelas A, B, dan C, 136 mahasiswa) bisa langsung ditempel sekaligus.
5. Bagikan token lewat **Salin semua token** atau **Cetak kartu token**. Kartu menuliskan "Token presentasi UTS" atau "UAS". Pakai saringan **UTS / UAS** agar hanya token jenis itu yang disalin atau dicetak.

**Sekali login per token.**
- Token terkunci ke **perangkat dan browser pertama** yang dipakai untuk masuk. Kalau token dipakai di perangkat lain (misalnya diberikan ke teman), login ditolak dan percobaannya tercatat di daftar pelanggaran.
- Memuat ulang halaman di perangkat yang sama tetap boleh selama presentasi belum selesai, supaya peserta yang koneksinya putus bisa melanjutkan. Setiap masuk ulang tetap tercatat.
- Setelah presentasi **selesai**, token tidak bisa dipakai login lagi. Ini berlaku juga kalau peserta menutup browser tanpa menekan Akhiri: token tertutup otomatis setelah durasi presentasi, ditambah waktu tanya jawab, ditambah 15 menit. Di daftar peserta, token seperti ini ditandai **Waktu habis**.
- Token UTS dan token UAS berdiri sendiri. Selesai UTS tidak mengunci token UAS.
- Kalau laptop peserta rusak di tengah ujian, buka **Detail & nilai** lalu klik **Izinkan perangkat lain**. Waktu, rekaman, dan pelanggarannya tetap tersimpan.
- **Reset** membuat token bisa dipakai dari awal di perangkat mana pun, tetapi menghapus nilai dan rekamannya.

**Buka/tutup sesi.** UTS dan UAS dibuka dan ditutup sendiri-sendiri, dari tab **Pantau Langsung** atau dari **Pengaturan**. Misalnya, saat UTS berjalan sesi UAS bisa ditutup, sehingga token UAS belum bisa dipakai.

**Peserta** (pakai laptop/PC dengan Chrome atau Edge)
1. Buka alamat presentasi, lalu masukkan token.
2. Aktifkan kamera dan mikrofon. Pastikan bar suara bergerak saat berbicara.
3. Buka slide terlebih dulu, lalu klik **Bagikan** dan pilih **Seluruh layar**.
4. Centang aturan, lalu klik **Mulai Presentasi**.
5. **Jendela mengambang** terbuka dan berisi kamera, sisa waktu, peringatan, serta pesan dosen. Jendela ini tetap terlihat di atas slide.
6. Pindah ke slide dan lakukan presentasi. Waktu habis = presentasi berakhir otomatis.
7. Tunggu tulisan **"Rekaman Terkirim"** sebelum menutup halaman.

**Peserta: sesi tanya jawab (setelah presentasi)**
1. Saat waktu presentasi habis, atau peserta menekan **Selesai Presentasi**, halaman berpindah ke **Sesi Tanya Jawab**.
2. Pertanyaan muncul **satu per satu**. Ada 3 detik untuk membaca, lalu rekaman kamera + suara dimulai.
3. Peserta **menjawab lisan sambil menghadap kamera**, lalu menekan **Selesai Menjawab**. Bila waktu jawab habis, halaman otomatis pindah ke pertanyaan berikutnya. Pertanyaan yang sudah lewat tidak bisa diulang.
4. Deteksi kecurangan (orang lain, HP, meninggalkan kamera) tetap berjalan selama tanya jawab.

**Sumber pertanyaan** (atur di **Pengaturan → Sesi tanya jawab**):
- **Bank pertanyaan UTS** dan **Bank pertanyaan UAS** sudah terisi, dengan fokus yang berbeda:
  - **UTS = perancangan** (42 pertanyaan dalam 4 kelompok):
    - **[Desain]**: wireframe/mockup, navigasi, warna dan huruf, rancangan form, tampilan HP, pengguna dan UX.
    - **[Use Case]**: aktor, use case, system boundary, include/extend, generalisasi, dan skenario login.
    - **[Flowchart]**: simbol, flowchart login, tambah/hapus data, kondisi gagal, dan flowchart vs activity diagram.
    - **[ERD]**: entitas, atribut, primary/foreign key, kardinalitas, many to many, ERD ke `CREATE TABLE`, normalisasi, notasi Chen/crow's foot.
    - Sebagian pertanyaan meminta peserta **menunjukkan diagramnya di layar**. Ada juga yang memakai repo Program, misalnya use case diagram dan ERD tabel `user`/`data`, atau flowchart login `Auth.js`.
  - **UAS = implementasi** (144 pertanyaan dalam 3 kelompok):
    - **RPS Pemrograman Berbasis Web**, Sub-CPMK 1–14: HTML, CSS, JavaScript, PHP, MySQL, CRUD, session, keamanan, MVC, deployment.
    - **[Program]**: kode repo **github.com/manuhutu344/Program**, frontend React dan backend Express.
    - **[Fullstack]**: React, Express, Node.js, dan MySQL, termasuk pertanyaan menulis kode di editor.
  - **Pertanyaan setiap peserta berbeda-beda.** Setiap peserta mendapat pertanyaan dari kelompok dan topik yang berbeda. Sistem selalu memilih pertanyaan yang **paling jarang dipakai peserta lain**, dan **tidak pernah memberi kombinasi yang sama** dengan peserta lain berjenis sama. Pada simulasi 136 peserta, 136 kombinasi UTS dan 136 kombinasi UAS semuanya berbeda.
  - `{judul}` diganti judul web yang dipresentasikan, sehingga peserta menjawab **langsung pada web buatannya** sambil menunjukkan rancangan atau kodenya di layar.
  - Format: satu pertanyaan per baris. Baris `# …` adalah judul topik. Baris `# [Nama] …` memasukkan topik ke kelompok *Nama*; tanpa kurung, topik masuk kelompok RPS. Semakin banyak pertanyaan di bank, semakin kecil kemungkinan dua peserta berbagi pertanyaan yang sama.
  - Klik **Kembalikan ke bank bawaan** lalu **Simpan** untuk memakai lagi bank bawaan. Mengosongkan kotak lalu menyimpan juga mengembalikan bank bawaan.
- **Pertanyaan khusus per mahasiswa**: buka **Detail & nilai** sebelum peserta tanya jawab, isi daftar pertanyaannya, lalu simpan. Bila diisi, pertanyaan khusus ini yang dipakai, bukan pertanyaan dari bank.
- **Pertanyaan langsung**: klik **Kirim pertanyaan** di kartu peserta pada Pantau Langsung, misalnya setelah melihat slidenya. Bila dikirim saat presentasi, pertanyaan masuk antrean tanya jawab. Bila dikirim saat tanya jawab, pertanyaan ditambahkan setelah pertanyaan yang sedang dijawab.
- Waktu jawab per pertanyaan bisa diatur (bawaan 90 detik). Tanya jawab juga bisa dimatikan.

**Dosen, selama sesi** (tab **Pantau Langsung**)
- Layar setiap peserta tampil besar dengan kamera di pojok, diperbarui ±8 detik.
- Kartu bergaris merah berarti ada orang lain di kamera, HP terlihat, peserta terputus, atau layar tidak dibagikan.
- Dosen bisa **mengirim pesan** atau **mengakhiri** presentasi peserta.

**Dosen, penilaian** (tombol **Detail & nilai**)
- **Muat & putar** menyusun potongan rekaman dari Drive menjadi satu video (layar + suara). Video ini bisa juga diunduh.
- Di bagian **Tanya jawab**, setiap pertanyaan tampil dengan statusnya (sudah dijawab atau belum) dan tombol **Putar jawaban** untuk rekaman kamera + suara jawabannya.
- Ketik **satu nilai 0–100** (misalnya 70), tambahkan catatan bila perlu, lalu klik **Simpan nilai** atau tekan Enter. Nilai langsung tersimpan ke Sheet.
- Cara lebih cepat: di tabel peserta, klik **Beri nilai** (atau angka nilainya untuk mengubah), ketik angka, lalu tekan Enter.
- Nilai UTS dan UAS tersimpan terpisah, satu baris per token. Tombol **Salin rekap nilai UTS & UAS** menyalin tabel KELAS · NAMA · NIM · NILAI UTS · NILAI UAS yang siap ditempel ke Excel. Pilih kelas di saringan **Semua kelas** untuk menyalin rekap satu kelas saja.
- Foto setiap pelanggaran tampil di sebelah kanan.

## Deteksi kecurangan

Setiap pelanggaran berikut dicatat dengan foto, waktu, dan menit keberapa terjadinya:

| Kejadian | Kapan dicatat |
|---|---|
| Lebih dari satu orang di kamera | bertahan ±3 detik |
| HP terlihat di kamera | bertahan ±2 detik |
| **Tidak ada di depan kamera** (meninggalkan kursi / kamera ditutup) | tepat **10 detik**; peserta melihat hitung mundur peringatan; dicatat lagi tiap 30 detik bila belum kembali |
| **Menunduk** (melihat catatan / HP di bawah meja), atau wajah tidak menghadap kamera | bertahan ±3 detik |
| Kamera / mikrofon dimatikan | langsung |
| Berhenti membagikan layar | langsung, disertai tombol "Bagikan Layar Lagi" |
| Memuat ulang halaman (masuk ulang) | langsung; peserta melanjutkan dengan sisa waktu |

Cara kerja deteksi menunduk:
- Posisi kepala normal tiap peserta direkam otomatis saat persiapan, ketika ia duduk menghadap layar.
- Selama presentasi dan tanya jawab, posisi hidung dibandingkan dengan mata dan mulut. Bila kepala turun cukup jauh dari posisi normal, atau badan terlihat tetapi wajah tidak, selama ±3 detik, kejadian itu dicatat beserta fotonya.
- Melirik sebentar ke slide di layar tidak dihitung.

Kepekaan deteksi bisa diubah di `lib/config.js` (bagian `DETEKSI`). Untuk deteksi menunduk:
- `ambangTunduk`: makin kecil, makin peka.
- `batasTunduk`: lama menunduk (dalam detik) sebelum dicatat.

Untuk deteksi tidak ada di depan kamera, ubah `detikTidakTerlihat` (bawaan 10 detik).

## Memperbarui dari versi yang pernah memakai AI

Versi ini **tidak memakai AI sama sekali** dan tidak menghubungi layanan luar. Bila sebelumnya Anda sempat memasang versi dengan Pengawas AI atau pertanyaan AI:
1. Tempel `Code.gs` baru, lalu **Terapkan → Kelola deployment → Edit → Versi: Versi baru → Terapkan**.
2. Di editor Apps Script, buka menu **Pemicu** (ikon jam di kiri). Bila ada pemicu `pengawasAI`, hapus.
3. Buka **Setelan project** (ikon roda gigi) → **Properti skrip**. Hapus `ANTHROPIC_API_KEY` / `DEEPSEEK_API_KEY` bila ada.
4. Di admin, klik **Simpan** di Pengaturan sekali agar setelan AI lama terhapus.

## Hal yang perlu diketahui

- **Suara tidak disiarkan langsung.** Apps Script tidak bisa meneruskan siaran audio/video. Dosen bisa melihat layar dan kamera hampir langsung (±8 detik), sedangkan suara didengar dari rekaman. Bila ingin mendengar secara langsung, jalankan Google Meet berdampingan.
- **Ukuran rekaman** sekitar 2–2,5 MB per menit. Untuk 30 peserta × 15 menit, kira-kira 1 GB. Pastikan ruang Google Drive cukup.
- **Kapasitas.** Apps Script nyaman untuk ±30 peserta yang presentasi bersamaan. Untuk kelas besar, bagi menjadi beberapa sesi.
- **Reset dan Hapus** memindahkan rekaman peserta ke Sampah Google Drive. Rekaman masih bisa dipulihkan dalam 30 hari.
- Rekaman terbagi menjadi beberapa **bagian** bila peserta memuat ulang halaman atau membagikan layar ulang. Setiap bagian bisa diputar sendiri.
- Bila exam browser yang dipakai tidak mendukung berbagi layar, matikan **Wajib berbagi seluruh layar**. Dalam hal ini yang direkam adalah kamera + suara.
