"use client";
import { useEffect } from "react";
import "@/styles/admin.css";
import { jalankanAdmin } from "@/lib/admin";

export default function Admin() {
  useEffect(() => jalankanAdmin(), []);
  return (
    <div className="hal-admin">


<section id="login"><div className="wrap"><div className="card">
  <h1>Admin Presentasi</h1>
  <p className="mut" style={{marginBottom:"20px"}}>Token peserta, pemantauan, rekaman, dan penilaian</p>
  <label htmlFor="sandi">Sandi admin<input id="sandi" type="password" autoComplete="current-password" /></label>
  <div className="err" id="loginErr"></div>
  <button className="btn" style={{width:"100%",marginTop:"8px"}} id="loginBtn">Masuk</button>
  <p className="mut kecil" style={{marginTop:"14px"}}>Sandi diatur di Code.gs (ADMIN_PASSWORD) pada Apps Script.</p>
</div></div></section>

<section id="app" className="hidden"><div className="wrap">
  <div className="top">
    <div><span className="mut kecil">Admin</span><b id="namaUjian">Presentasi</b></div>
    <nav className="tabs" role="tablist">
      <button role="tab" data-tab="pantau" aria-selected="true">Pantau Langsung</button>
      <button role="tab" data-tab="peserta" aria-selected="false">Peserta &amp; Nilai</button>
      <button role="tab" data-tab="atur" aria-selected="false">Pengaturan</button>
    </nav>
    <div style={{display:"flex",gap:"10px",alignItems:"center"}}>
      <span className="mut kecil" id="segar"></span>
      <button className="btn ghost kecil" id="keluarBtn">Keluar</button>
    </div>
  </div>

  <div className="stats">
    <div className="stat"><div className="v" id="nTotal">0</div><div className="k">Peserta terdaftar</div></div>
    <div className="stat"><div className="v" id="nJalan" style={{color:"var(--accent)"}}>0</div><div className="k">Sedang presentasi</div></div>
    <div className="stat"><div className="v" id="nSelesai" style={{color:"var(--ok)"}}>0</div><div className="k">Selesai presentasi</div></div>
    <div className="stat"><div className="v" id="nDinilai" style={{color:"var(--warn)"}}>0</div><div className="k">Sudah dinilai</div></div>
    <div className="stat"><div className="v" id="nLanggar" style={{color:"var(--bad)"}}>0</div><div className="k">Pelanggaran</div></div>
  </div>

  <div id="tab-pantau">
    <div className="panel baris-status" id="statusSesi"></div>
    <p className="mut kecil" style={{margin:"0 2px 10px"}}>Layar (besar) dan kamera (pojok) tiap peserta diperbarui ±8 detik. Suara tidak disiarkan langsung — dengarkan dari rekaman di tombol Detail. Kartu bergaris merah: lebih dari satu orang, HP terlihat, menunduk, tidak di depan kamera, peserta terputus, atau layar tidak dibagikan.</p>
    <div className="kartu-grid" id="kartu"></div>
  </div>

  <div id="tab-peserta" className="hidden">
    <div className="dua">
      <div className="panel">
        <h2><span className="diamond"></span>Tambah peserta</h2>
        <label htmlFor="tJenis" style={{marginBottom:"12px"}}>Buat token untuk
          <select id="tJenis">
            <option value="KEDUANYA">UTS dan UAS — 2 token berbeda per mahasiswa</option>
            <option value="UTS">UTS saja</option>
            <option value="UAS">UAS saja</option>
          </select>
        </label>
        <label htmlFor="tKelas" style={{marginBottom:"12px"}}>Kelas <span className="mut" style={{fontWeight:"400"}}>(opsional, misalnya A)</span><input id="tKelas" maxLength="40" placeholder="A" /></label>
        <label htmlFor="daftar">Satu peserta per baris: <span className="mut">NAMA;NIM;JUDUL (judul boleh kosong). Baris <b># A</b> mengatur kelas untuk baris di bawahnya.</span></label>
        <textarea id="daftar" style={{minHeight:"160px"}} placeholder={"# A\nMARIA MAGDALENA YUNITA RUMAROPEN;202265024\n# B\nDJUNA FAJARIZKA SAPUTRA;202265094"}></textarea>
        <div className="err" id="tambahErr"></div>
        <button className="btn" id="tambahBtn">Buat token</button>
        <p className="mut kecil" style={{marginTop:"10px"}}>Mahasiswa yang sudah punya token untuk jenis yang sama dilewati, jadi token UAS bisa dibuat belakangan tanpa mengganggu token UTS. Bisa ditempel langsung dari Excel (kolom Nama, NIM, Judul).<br /><b>Sekali login:</b> token terkunci ke perangkat pertama yang dipakai masuk, dan tidak bisa dipakai lagi setelah presentasi selesai (termasuk bila waktu habis tanpa menekan Akhiri). Bila perangkat peserta rusak, buka <b>Detail</b> → <b>Izinkan perangkat lain</b>.</p>
      </div>
      <div className="panel">
        <h2><span className="diamond"></span>Daftar peserta</h2>
        <div className="alat">
          <input id="cari" type="search" placeholder="Cari nama, NIM, judul, atau token" />
          <select id="saringKelas" style={{maxWidth:"150px"}}><option value="">Semua kelas</option></select>
          <select id="saringJenis" style={{maxWidth:"150px"}}>
            <option value="">UTS &amp; UAS</option>
            <option value="UTS">UTS</option>
            <option value="UAS">UAS</option>
          </select>
          <select id="saring">
            <option value="">Semua status</option>
            <option value="belum">Belum masuk</option>
            <option value="siap">Persiapan</option>
            <option value="berlangsung">Presentasi</option>
            <option value="selesai">Selesai</option>
          </select>
        </div>
        <div className="alat">
          <button className="btn ghost kecil" id="salinSemua">Salin semua token</button>
          <button className="btn ghost kecil" id="cetakBtn">Cetak kartu token</button>
          <button className="btn ghost kecil" id="rekapBtn">Salin rekap nilai UTS &amp; UAS</button>
          <a className="btn ghost kecil" id="sheetLink" href="#" target="_blank" rel="noopener">Buka Google Sheet</a>
        </div>
        <div className="scroll">
          <table className="tbl">
            <thead><tr><th>Token</th><th>Jenis</th><th>Peserta</th><th>Status</th><th>Nilai</th><th>Pelanggaran</th><th></th></tr></thead>
            <tbody id="tabel"></tbody>
          </table>
        </div>
      </div>
    </div>
  </div>

  <div id="tab-atur" className="hidden">
    <div className="panel">
      <h2><span className="diamond"></span>Pengaturan presentasi</h2>
      <div className="pengaturan">
        <label htmlFor="aNama">Nama sesi (tampil di halaman peserta)<input id="aNama" maxLength="120" /></label>
        <label htmlFor="aMatkul">Mata kuliah<input id="aMatkul" maxLength="120" /></label>
        <label className="cek" style={{alignSelf:"end"}}><input type="checkbox" id="aLayar" /> Wajib berbagi seluruh layar</label>
        <label htmlFor="aDurasiUTS">Durasi presentasi UTS (menit)<input id="aDurasiUTS" type="number" min="1" max="240" /></label>
        <label htmlFor="aDurasiUAS">Durasi presentasi UAS (menit)<input id="aDurasiUAS" type="number" min="1" max="240" /></label>
        <div style={{display:"grid",gap:"10px",alignContent:"end"}}>
          <label className="cek"><input type="checkbox" id="aDibukaUTS" /> Sesi UTS dibuka</label>
          <label className="cek"><input type="checkbox" id="aDibukaUAS" /> Sesi UAS dibuka</label>
        </div>
      </div>
      <div className="err" id="aturErr"></div>
      <button className="btn" id="simpanAtur">Simpan pengaturan</button>
      <p className="mut kecil" style={{marginTop:"12px"}}>Perubahan durasi juga berlaku untuk peserta yang sedang presentasi.</p>
    </div>
    <div className="panel">
      <h2><span className="diamond"></span>Sesi tanya jawab setelah presentasi</h2>
      <div className="pengaturan">
        <label className="cek" style={{alignSelf:"end"}}><input type="checkbox" id="aTJ" /> Aktifkan tanya jawab (jawab lisan di depan kamera)</label>
        <label htmlFor="aJmlTanya">Jumlah pertanyaan per peserta<input id="aJmlTanya" type="number" min="1" max="10" /></label>
        <label htmlFor="aWaktuJawab">Waktu menjawab per pertanyaan (detik)<input id="aWaktuJawab" type="number" min="15" max="600" step="15" /></label>
      </div>
      <div className="dua" style={{gridTemplateColumns:"1fr 1fr"}}>
        <label htmlFor="aBankUTS">Bank pertanyaan UTS <span className="mut" id="infoBankUTS" style={{fontWeight:"400"}}></span><textarea id="aBankUTS" style={{minHeight:"260px",fontSize:"13px"}}></textarea></label>
        <label htmlFor="aBankUAS">Bank pertanyaan UAS <span className="mut" id="infoBankUAS" style={{fontWeight:"400"}}></span><textarea id="aBankUAS" style={{minHeight:"260px",fontSize:"13px"}}></textarea></label>
      </div>
      <p className="mut kecil" style={{margin:"8px 0 12px"}}>Urutan sumber pertanyaan: <b>pertanyaan khusus dosen</b> (bila diisi di Detail) → <b>bank</b>. <b>UTS = perancangan</b>: kelompok <b>[Desain]</b> UI/UX, <b>[Use Case]</b> diagram, <b>[Flowchart]</b>, dan <b>[ERD]</b>. <b>UAS = implementasi</b>: <b>RPS Pemrograman Berbasis Web (D65303)</b> Sub-CPMK 1–14, <b>[Program]</b> dari kode repo <b>manuhutu344/Program</b>, dan <b>[Fullstack]</b> React, Express, Node.js, MySQL. Satu pertanyaan per baris; baris <b>#</b> adalah judul topik, dan <b># [Nama] …</b> memasukkannya ke kelompok Nama. Setiap peserta mendapat pertanyaan dari <b>kelompok dan topik yang berbeda-beda</b>, sistem mengutamakan pertanyaan yang <b>paling jarang dipakai peserta lain</b>, dan <b>kombinasinya tidak pernah sama</b> antarpeserta. <b>{"{"}judul{"}"}</b> diganti judul web peserta. <button type="button" className="link" id="bankRPS">Kembalikan ke bank bawaan</button><br />Pertanyaan khusus per mahasiswa bisa diisi di <b>Detail &amp; nilai</b>, dan pertanyaan langsung bisa dikirim dari <b>Pantau Langsung</b>.</p>
      <div className="err" id="aturErr2"></div>
      <button className="btn" id="simpanTJ">Simpan pengaturan tanya jawab</button>
    </div>
  </div>
</div></section>

<div className="modal hidden" id="detail"><div className="box">
  <div className="dkepala">
    <div><h2 id="dJudul">—</h2><div className="mut kecil" id="dSub"></div></div>
    <div className="aksi"><button className="btn ghost kecil" id="dMuat">Muat ulang</button><button className="btn kecil" id="dTutup">Tutup</button></div>
  </div>
  <div className="dgrid">
    <section>
      <h3><span className="diamond"></span>Rekaman presentasi (layar + suara)</h3>
      <div id="dRekaman" className="mut kecil">Memuat…</div>
      <h3 style={{marginTop:"16px"}}><span className="diamond"></span>Tanya jawab</h3>
      <div id="dTanya" className="kecil"></div>
      <h3 style={{marginTop:"16px"}}><span className="diamond"></span>Nilai</h3>
      <div className="beri-nilai">
        <label htmlFor="rNilai">Nilai (0–100)<input id="rNilai" className="angka" type="number" min="0" max="100" step="0.5" inputMode="decimal" placeholder="–" /></label>
        <button className="btn" id="rSimpan">Simpan nilai</button>
      </div>
      <label htmlFor="rCatatan">Catatan dosen <span className="mut" style={{fontWeight:"400"}}>(opsional)</span><textarea id="rCatatan" style={{minHeight:"70px"}} maxLength="2000"></textarea></label>
      <div className="err" id="rErr"></div>
    </section>
    <section>
      <h3><span className="diamond"></span>Pelanggaran (<span id="dJmlLanggar">0</span>)</h3>
      <div className="foto-list" id="dLanggar"></div>
    </section>
  </div>
</div></div>

<div className="modal hidden" id="tanya" style={{alignItems:"center"}}><div className="box sempit">
  <h3 id="tJudul"></h3><p id="tTeks"></p>
  <input id="tAngka" className="hidden angka" type="number" min="0" max="100" step="0.5" inputMode="decimal" placeholder="0–100" style={{maxWidth:"180px",margin:"0 auto 14px",display:"block"}} />
  <textarea id="tInput" className="hidden" style={{minHeight:"90px",marginBottom:"14px"}} maxLength="300" placeholder="Tulis pesan untuk peserta"></textarea>
  <div className="row"><button className="btn ghost" id="tBatal">Batal</button><button className="btn" id="tYa">Ya</button></div>
</div></div>
<div id="zoom" className="hidden"><img alt="Foto bukti" /></div>
<div id="toast" className="hidden"></div>
<div id="cetak"></div>


    </div>
  );
}
