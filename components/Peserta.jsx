"use client";
import { useEffect } from "react";
import "@/styles/peserta.css";
import { jalankanPeserta } from "@/lib/peserta";

/* Markup statis; seluruh perilaku ada di lib/peserta.js (dijalankan sekali setelah halaman tampil). */
export default function Peserta() {
  useEffect(() => jalankanPeserta(), []);
  return (
    <div className="hal-peserta">



<section id="start"><div className="wrap"><div className="card">
  <h1 id="judulUjian">Presentasi UTS / UAS</h1>
  <div className="sub" id="subUjian">Ruang presentasi daring</div>
  <div className="info">
    <div>🎤 Jenis: <b id="infoJenis">Presentasi UTS / UAS</b> — token UTS dan UAS berbeda</div>
    <div>⏱️ Durasi presentasi: <b id="infoDurasi">15 menit</b> — berakhir otomatis saat waktu habis</div>
    <div>🖥️ Layar dan suara Anda <b>direkam</b> lalu dinilai dosen</div>
    <div>📷 Kamera, mikrofon<span id="infoLayar">, dan berbagi seluruh layar</span> wajib aktif</div>
    <div>❓ Setelah presentasi: <b>tanya jawab</b> — jawab lisan di depan kamera</div>
    <div>🚫 Terdeteksi otomatis: orang lain di kamera, HP, menunduk, dan meninggalkan kamera</div>
  </div>

  <div id="stepToken">
    <div className="field">
      <label htmlFor="token">Token Presentasi (UTS atau UAS)</label>
      <input id="token" className="tokeninput" type="text" maxLength="12" placeholder="••••••" autoComplete="off" spellCheck="false" />
      <div className="err" id="tokenErr"></div>
    </div>
    <button className="btn" style={{width:"100%"}} id="tokenBtn">Lanjut</button>
  </div>

  <div id="stepSiap" className="hidden">
    <div className="peserta-box">
      <div><span>Peserta</span><b id="siapNama">—</b><span id="siapNim"></span></div>
      <a href="#" id="bukanSaya">Bukan Anda?</a>
    </div>

    <div className="pratinjau">
      <div id="slotCamSiap">
        <div className="vbox" id="camBox">
          <video id="camVideo" autoPlay muted playsInline></video>
          <div className="kosong" id="camKosong">Kamera belum aktif</div>
        </div>
      </div>
      <div id="slotLayarSiap">
        <div className="vbox layar" id="layarBox">
          <video id="layarVideo" autoPlay muted playsInline></video>
          <div className="kosong" id="layarKosong">Layar belum dibagikan</div>
        </div>
      </div>
    </div>

    <div className="cekrow" id="rowKamera">
      <div className="baris">
        <div><b>1. Kamera &amp; mikrofon</b><div className="ket" id="ketKamera">Klik Aktifkan, lalu Izinkan kamera dan mikrofon.</div></div>
        <button className="btn ghost" id="btnKamera">Aktifkan</button>
      </div>
      <div className="mic" title="Level suara mikrofon"><i id="micBarSiap"></i></div>
    </div>
    <div className="cekrow" id="rowLayar">
      <div className="baris">
        <div><b>2. Bagikan layar</b><div className="ket" id="ketLayar">Buka slide Anda dulu, lalu pilih <b>Seluruh layar</b>.</div></div>
        <button className="btn ghost" id="btnLayar">Bagikan</button>
      </div>
    </div>
    <div className="cekrow" id="rowAturan">
      <b>3. Aturan</b>
      <ul className="aturan">
        <li>Hanya Anda yang boleh terlihat di kamera; HP tidak boleh terlihat.</li>
        <li>Tetap berada di depan kamera dan hadapkan wajah ke layar; <b>menunduk</b> (melihat catatan/HP di bawah) tercatat.</li>
        <li>Kamera, mikrofon, dan berbagi layar menyala sampai selesai.</li>
        <li>Setiap pelanggaran dicatat dengan foto dan ditinjau dosen.</li>
        <li><b>Token hanya untuk satu kali login di perangkat ini.</b> Jangan pindah perangkat atau browser; setelah presentasi selesai, token tidak bisa dipakai lagi.</li>
      </ul>
      <label className="setuju"><input type="checkbox" id="setuju" /> Saya memahami dan menyetujui aturan di atas.</label>
    </div>
    <div className="err" id="startErr"></div>
    <button className="btn" style={{width:"100%"}} id="startBtn" disabled>Mulai Presentasi</button>
  </div>
</div></div></section>


<section id="stage" className="hidden"><div className="wrap">
  <div className="top">
    <div className="who"><span id="whoJudul">Presentasi</span><b id="whoName">—</b></div>
    <div id="timer">15:00</div>
  </div>
  <div className="layout">
    <div className="panggung">
      <div className="judul">LAYAR YANG DILIHAT DOSEN</div>
      <div id="slotLayarStage"></div>
      <div className="tombol-p">
        <button className="btn" id="btnPip">🗗 Jendela Mengambang</button>
        <span style={{flex:"1"}}></span>
        <button className="btn" style={{background:"var(--bad)"}} id="btnAkhiri">Akhiri Presentasi</button>
      </div>
      <div className="langkah-p">
        1. Klik <b>Jendela Mengambang</b> agar kamera, sisa waktu, dan peringatan tetap terlihat di atas slide.<br />
        2. Pindah ke slide Anda (PowerPoint / Google Slides / PDF) dan mulailah presentasi.<br />
        3. Bicaralah dengan jelas — suara Anda ikut direkam bersama layar.
      </div>
    </div>
    <div className="nav">
      <div id="slotMini"><div id="mini">
        <div id="sisa">15:00</div>
        <div id="slotCamStage"></div>
        <div className="chips">
          <span className="pil" id="chOrang">Orang: –</span>
          <span className="pil" id="chHp">HP: –</span>
          <span className="pil" id="chTunduk">Wajah: –</span>
          <span className="pil" id="chLayar">Layar: –</span>
          <span className="pil" id="chRekam">Rekam: –</span>
        </div>
        <div className="mic" title="Level suara mikrofon"><i id="micBar"></i></div>
        <div id="peringatan" className="peringatan hidden" role="alert"></div>
        <div id="pesanBox" className="pesan hidden" role="alert"><span id="pesanTeks"></span><br /><button id="pesanTutup">Mengerti</button></div>
        <button className="btn" style={{background:"var(--bad)"}} id="reCamBtn" hidden>Aktifkan Kamera Lagi</button>
        <button className="btn" style={{background:"var(--bad)"}} id="reLayarBtn" hidden>Bagikan Layar Lagi</button>
      </div></div>
      <h3 style={{margin:"14px 0 8px"}}><span className="diamond"></span>Catatan pelanggaran</h3>
      <ul className="log" id="log"></ul>
      <div className="progress" id="logKosong" style={{margin:"0"}}>Belum ada pelanggaran.</div>
    </div>
  </div>
</div></section>


<section id="tanya" className="hidden"><div className="wrap">
  <div className="top">
    <div className="who"><span id="tjAtas">Sesi tanya jawab</span><b id="tjNama">—</b></div>
    <div id="tjTimer">--</div>
  </div>
  <div className="layout">
    <div className="panggung" id="tjPanggung">
      <div id="tjIntro" style={{display:"grid",gap:"12px"}}>
        <div className="judul">SESI TANYA JAWAB</div>
        <h2 style={{color:"var(--accent)",fontSize:"24px"}}>Presentasi selesai — sekarang tanya jawab</h2>
        <p className="mut" id="tjAlasan"></p>
        <div className="info">
          <div>❓ <b id="tjJumlah">3 pertanyaan</b> seputar presentasi Anda, muncul satu per satu.</div>
          <div>🎤 Jawab <b>secara lisan</b> sambil menghadap kamera. Jawaban direkam (kamera + suara).</div>
          <div>⏱️ Waktu menjawab <b id="tjWaktu">90 detik</b> per pertanyaan. Ada 3 detik untuk bersiap.</div>
          <div>↩️ Pertanyaan yang sudah lewat tidak bisa diulang.</div>
        </div>
        <button className="btn" id="tjMulai" disabled>Memuat pertanyaan…</button>
      </div>
      <div id="tjSoal" className="hidden" style={{display:"grid",gap:"14px"}}>
        <div className="judul" id="tjNomor">PERTANYAAN 1 DARI 3</div>
        <div className="tj-teks" id="tjTeks"></div>
        <div className="tj-status" id="tjStatus">Bersiap…</div>
        <div className="tj-bar" id="tjBarBox"><i id="tjBar"></i></div>
        <div className="tombol-p"><span style={{flex:"1"}}></span><button className="btn" id="tjSelesai" disabled>Selesai Menjawab ›</button></div>
      </div>
    </div>
    <div className="nav"><div id="slotMiniTanya"></div></div>
  </div>
</div></section>


<section id="result" className="hidden"><div className="wrap"><div className="card">
  <h1 style={{color:"var(--accent)",marginBottom:"4px"}}>Presentasi Selesai</h1>
  <div className="sub" id="resWho" style={{color:"var(--muted)",marginBottom:"20px"}}></div>
  <div className="scorebox pass" id="scorebox">
    <div className="num" id="scoreNum">⏳</div>
    <div className="verdict" id="verdict">Mengunggah rekaman…</div>
  </div>
  <div id="resSent" style={{textAlign:"center",fontSize:"14px",marginBottom:"18px"}}></div>
  <div className="stats">
    <div className="stat"><div className="v" id="stDurasi">0</div><div className="k">Menit presentasi</div></div>
    <div className="stat"><div className="v" id="stJawab">–</div><div className="k">Pertanyaan dijawab</div></div>
    <div className="stat"><div className="v" style={{color:"var(--bad)"}} id="stLanggar">0</div><div className="k">Pelanggaran</div></div>
  </div>
  <p style={{textAlign:"center",color:"var(--muted)",fontSize:"14px"}}>Nilai akan diberikan dosen setelah meninjau rekaman presentasi Anda.</p>
</div></div></section>

<div className="modal hidden" id="modal"><div className="box">
  <h3 id="mTitle"></h3><p id="mMsg"></p>
  <div className="row" id="mRow"></div>
</div></div>

<div className="foot">Ruang presentasi UTS / UAS · kamera, layar, dan suara direkam untuk penilaian</div>

    </div>
  );
}
