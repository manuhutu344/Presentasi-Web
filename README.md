# Presentasi UTS / UAS — versi Next.js (database Google Sheet)

Web ujian presentasi daring:
- **Token terpisah untuk UTS dan UAS.**
- **Selama presentasi:** kamera, mikrofon, dan berbagi layar wajib menyala. Kecurangan dideteksi otomatis, yaitu orang lain di kamera, HP, menunduk, dan tidak ada di depan kamera selama 10 detik.
- **Rekaman:** layar dan suara direkam ke Google Drive.
- **Sekali login:** token terkunci ke perangkat pertama yang dipakai masuk, dan tidak bisa dipakai lagi setelah UTS/UAS selesai (termasuk bila waktu habis tanpa menekan Akhiri).
- **Tanya jawab lisan:** setelah presentasi, peserta menjawab di depan kamera. **UTS** bertanya tentang perancangan (desain UI/UX, use case diagram, flowchart, ERD), sedangkan **UAS** tentang implementasi (RPS Pemrograman Berbasis Web, kode repo **manuhutu344/Program**, React + Express + Node.js + MySQL). Pertanyaan tiap peserta berbeda-beda dan kombinasinya tidak pernah sama. Ada juga pertanyaan khusus dosen, atau pertanyaan yang dikirim langsung dosen.
- **Tanpa AI berbayar:** tidak ada kunci API yang perlu diisi.
- **Halaman admin:** pantau langsung, putar rekaman, dan beri nilai satu angka.

## Arsitektur

```
Browser peserta / admin
        │  fetch("/api/gas")
        ▼
Next.js (Vercel)  ── app/api/gas/route.js ──►  Google Apps Script (Code.gs)
  halaman: /  dan /admin                          ├─ Google Sheet  → database (Peserta, Pelanggaran)
  GAS_URL & GAS_SECRET hanya di server            ├─ Google Drive  → rekaman presentasi & jawaban
                                                  └─ CacheService  → gambar pantauan langsung
```

**Kenapa database Sheet diakses lewat Apps Script, bukan langsung dari Next.js?**
- Google Sheets API dibatasi sekitar 60 tulisan per menit, sedangkan pantauan langsung butuh ratusan per menit.
- Akun Google biasa tidak bisa menyimpan rekaman ke Drive lewat akun layanan (service account).

Apps Script menyelesaikan kedua hal itu dengan Sheet dan Drive milik Anda sendiri. Next.js hanya berbicara dengan Apps Script lewat server, memakai kode rahasia, jadi peserta tidak pernah tahu alamatnya.

## Struktur folder

| Path | Isi |
|---|---|
| `app/page.js` | Halaman peserta (`/`) |
| `app/admin/page.js` | Halaman admin (`/admin`) |
| `app/api/gas/route.js` | Penghubung server ke Apps Script (menambahkan kode rahasia) |
| `components/Peserta.jsx`, `components/Admin.jsx` | Tampilan |
| `lib/peserta.js`, `lib/admin.js` | Logika halaman (kamera, deteksi, rekaman, tanya jawab, pantauan, penilaian) |
| `lib/config.js` | Kepekaan deteksi & ukuran potongan rekaman |
| `styles/` | Gaya tiap halaman |
| `google-apps-script/Code.gs` | Backend database (ditempel ke Apps Script) |
| `peserta.txt` | 136 mahasiswa Pemrograman Berbasis Web kelas A, B, C (format `# A` lalu `NAMA;NIM`), siap ditempel di admin |

## Langkah 1 — Google Sheet + Apps Script (database)

1. Buat Google Sheet baru, lalu buka **Ekstensi → Apps Script**.
2. Tempel seluruh isi `google-apps-script/Code.gs`, ganti `ADMIN_PASSWORD`, lalu **Simpan**.
3. Buka **Setelan proyek (ikon roda gigi) → Properti skrip → Tambahkan properti**:
   - Properti: `RAHASIA_SERVER`
   - Nilai: teks acak panjang, misalnya hasil `openssl rand -hex 24`. Simpan teks ini untuk `GAS_SECRET`.
4. Pilih **Terapkan → Deployment baru → Aplikasi web**, dengan setelan *Jalankan sebagai: Saya* dan *Akses: Siapa saja*. Klik **Terapkan**, lalu setujui izin Sheets dan Drive.
5. Salin URL yang berakhiran `/exec`.

> Akses "Siapa saja" tetap aman. Tanpa `RAHASIA_SERVER` yang benar, Apps Script menolak semua permintaan, sehingga hanya server Next.js Anda yang bisa memakainya.

## Langkah 2 — Jalankan di komputer (opsional, untuk mencoba)

```bash
npm install
cp .env.example .env.local     # isi GAS_URL dan GAS_SECRET
npm run dev                    # buka http://localhost:3000  dan  http://localhost:3000/admin
```

Kamera dan berbagi layar boleh dipakai di `localhost`. Untuk perangkat lain, aplikasinya harus dibuka lewat **https**, yang otomatis tersedia di Vercel.

## Langkah 3 — Online di Vercel (gratis)

1. Unggah folder ini ke repositori GitHub, tanpa `node_modules`, `.next`, dan `.env.local`.
2. Di vercel.com: **Add New → Project →** pilih repositori **→ Deploy**.
3. Buka **Project → Settings → Environment Variables**, tambahkan:
   - `GAS_URL` = URL `/exec` dari langkah 1
   - `GAS_SECRET` = teks yang sama dengan `RAHASIA_SERVER`
4. Buka **Deployments → Redeploy** agar variabel terbaca.
5. Bagikan alamatnya:
   - peserta: `https://nama-proyek.vercel.app/`
   - dosen: `https://nama-proyek.vercel.app/admin`

Atau lewat terminal: `npx vercel`, lalu `npx vercel env add GAS_URL`, `npx vercel env add GAS_SECRET`, dan `npx vercel --prod`.

## Langkah 4 — Pakai

Masuk ke `/admin` dengan `ADMIN_PASSWORD`, lalu:
- buat token (UTS/UAS/keduanya),
- atur durasi dan tanya jawab,
- bagikan token ke mahasiswa.

Alur lengkapnya ada di **`PANDUAN-PENGGUNAAN.md`**.

## Catatan teknis

- **Model deteksi** (TensorFlow.js COCO-SSD dan BlazeFace) dibundel dari npm. Bobot modelnya diunduh dari server Google saat halaman peserta pertama kali dipakai, jadi jaringan kampus tidak boleh memblokir `storage.googleapis.com`, `tfhub.dev`, dan `kaggle.com`.
- **Batas Vercel:**
  - Setiap permintaan maksimal 4,5 MB. Potongan rekaman 30 detik sekitar 1–1,5 MB, jadi aman.
  - Fungsi `/api/gas` diberi waktu hingga 60 detik untuk berjaga-jaga saat Google Drive lambat menyimpan rekaman.
- **Pemakaian:** pantauan mengirim satu permintaan tiap ±8 detik per peserta. Untuk 30 peserta selama 1 jam, itu sekitar 13.500 pemanggilan fungsi, masih jauh di bawah kuota paket gratis Vercel.
- Mengubah perilaku halaman cukup di `lib/peserta.js` / `lib/admin.js`. Mengubah kolom Sheet dilakukan di `Code.gs`, lalu buat versi deployment baru.
