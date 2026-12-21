/* Logika halaman admin (dipindahkan dari admin.html). Dijalankan sekali oleh components/Admin.jsx. */
import { REKAMAN } from "./config";

export function jalankanAdmin() {

const $=id=>document.getElementById(id);
const STATUS={belum:["Belum masuk","abu"],siap:["Persiapan","warn"],berlangsung:["Presentasi",""],selesai:["Selesai","ok"]};
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const jam=t=>t?new Date(t).toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit",second:"2-digit"}):"–";
const tgl=t=>t?new Date(t).toLocaleString("id-ID",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):"–";
const mmss=s=>s==null?"--:--":String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
const mb=n=>(n/1048576).toFixed(1)+" MB";

let sandi=null; try{sandi=sessionStorage.getItem("sandiAdminPresentasi");}catch(e){}
let BANK_BAWAAN={},DATA=[],SET={},FRAMES={},diterima=0,tab="pantau",detailToken=null,tData=null,tFrame=null,urlVideo=[];

async function api(aksi,data){
  const res=await fetch("/api/gas",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.assign({aksi:aksi,sandi:sandi},data||{}))});
  const j=await res.json();
  if(!j.ok){ if(j.error==="Sandi admin salah"&&aksi!=="admin_login") keluar(); throw new Error(j.error||"Gagal"); }
  return j;
}
function toast(t){const e=$("toast");e.textContent=t;e.classList.remove("hidden");clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.add("hidden"),3500);}

$("loginBtn").onclick=async()=>{
  sandi=$("sandi").value; $("loginErr").textContent=""; $("loginBtn").disabled=true;
  try{ await api("admin_login"); try{sessionStorage.setItem("sandiAdminPresentasi",sandi);}catch(e){} $("sandi").value=""; mulaiApp(); }
  catch(e){ $("loginErr").textContent=e.message==="Failed to fetch"?"Tidak dapat terhubung ke server.":e.message; sandi=null; }
  $("loginBtn").disabled=false;
};
$("sandi").addEventListener("keydown",e=>{if(e.key==="Enter")$("loginBtn").click();});
function mulaiApp(){
  $("login").classList.add("hidden"); $("app").classList.remove("hidden");
  muat(); clearInterval(tData); tData=setInterval(muat,8000);
  clearInterval(tFrame); tFrame=setInterval(muatFrame,8000);
}
function keluar(){
  sandi=null; try{sessionStorage.removeItem("sandiAdminPresentasi");}catch(e){}
  clearInterval(tData); clearInterval(tFrame);
  $("app").classList.add("hidden"); $("login").classList.remove("hidden");
}
$("keluarBtn").onclick=keluar;

document.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>pilihTab(b.dataset.tab));
function pilihTab(t){
  tab=t;
  document.querySelectorAll(".tabs button").forEach(b=>b.setAttribute("aria-selected",b.dataset.tab===t));
  ["pantau","peserta","atur"].forEach(n=>$("tab-"+n).classList.toggle("hidden",n!==t));
  if(t==="atur") isiPengaturan();
  if(t==="pantau") muatFrame();
  try{sessionStorage.setItem("tabAdminPresentasi",t);}catch(e){}
}
try{const t=sessionStorage.getItem("tabAdminPresentasi");if(t)pilihTab(t);}catch(e){}

async function muat(){
  try{
    const r=await api("admin_data");
    DATA=r.peserta; SET=r.pengaturan; if(r.bankBawaan) BANK_BAWAAN=r.bankBawaan; diterima=Date.now();
    $("sheetLink").href=r.sheetUrl;
    render(); $("segar").textContent="Diperbarui "+jam(Date.now());
    if(tab==="pantau"&&!Object.keys(FRAMES).length) muatFrame();
  }catch(e){ $("segar").textContent=e.message==="Failed to fetch"?"Koneksi terputus…":e.message; }
}
const aktif=()=>DATA.filter(p=>p.status==="berlangsung"||(p.status==="siap"&&p.online));
async function muatFrame(){
  if(tab!=="pantau"||!sandi) return;
  const tokens=aktif().map(p=>p.token); if(!tokens.length) return;
  try{ const r=await api("admin_frames",{tokens:tokens}); FRAMES=r.frames||{}; perbaruiGambar(); }catch(e){}
}
const sisaKini=p=>p.sisa==null?null:Math.max(0,p.sisa-Math.floor((Date.now()-diterima)/1000));
const html={};
function ganti(id,h){ if(html[id]===h) return; html[id]=h; $(id).innerHTML=h; }

function render(){
  $("namaUjian").textContent=(SET.namaUjian||"Presentasi")+(SET.mataKuliah?" · "+SET.mataKuliah:"");
  $("nTotal").textContent=DATA.length;
  $("nJalan").textContent=DATA.filter(p=>p.status==="berlangsung").length;
  $("nSelesai").textContent=DATA.filter(p=>p.status==="selesai").length;
  $("nDinilai").textContent=DATA.filter(p=>p.nilai!=null).length;
  $("nLanggar").textContent=DATA.reduce((a,p)=>a+p.pelanggaran,0);
  ganti("statusSesi",["UTS","UAS"].map(j=>{
    const buka=!!SET["dibuka"+j];
    return `<span class="pil ${buka?"ok":"bad"}">${j} ${buka?"DIBUKA":"DITUTUP"}</span><span class="mut kecil">${esc(SET["durasi"+j])} menit</span><button class="btn kecil ${buka?"bahaya":"hijau"}" data-toggle="${j}">${buka?"Tutup":"Buka"} ${j}</button>`;
  }).join('<span style="width:18px"></span>')+'<span style="flex:1"></span><span class="mut kecil">Token yang sesinya ditutup tidak bisa masuk; yang sedang presentasi tetap lanjut.</span>');
  renderKartu(); renderTabel();
}
function chipInfo(p){
  const c=[`<span class="pil ${p.online?"ok":"bad"}"><span class="titik"></span>${p.online?"Terhubung":"Terputus"}</span>`];
  if(p.status==="berlangsung") c.push(`<span class="pil ${p.layar?"ok":(SET.wajibLayar?"bad":"warn")}">${p.layar?"Layar dibagikan":"Layar tidak dibagikan"}</span>`);
  const i=p.info;
  if(i&&p.online){
    c.push(`<span class="pil ${i.orang===1?"ok":"bad"}">Orang: ${esc(i.orang)}</span>`);
    if(i.hp) c.push('<span class="pil bad">HP terlihat</span>');
    if(i.orang===0&&i.wajah===false) c.push(`<span class="pil bad">Tidak di depan kamera${i.absenDetik?" · "+esc(i.absenDetik)+" dtk":""}</span>`);
    else if(i.tunduk) c.push('<span class="pil bad">Menunduk</span>');
    if(i.fase==="tanya") c.push(`<span class="pil warn">Tanya jawab ${esc(i.no||1)}/${esc(i.dari||"?")}</span>`);
  }
  if(p.pelanggaran) c.push(`<span class="pil bad">${p.pelanggaran} pelanggaran</span>`);
  return c.join("");
}
function renderKartu(){
  const a=aktif();
  if(!a.length){ ganti("kartu",'<div class="kosong">Belum ada peserta yang sedang presentasi. Buat dan bagikan token di tab <b>Peserta & Nilai</b>.</div>'); return; }
  a.sort((x,y)=>y.pelanggaran-x.pelanggaran);
  ganti("kartu",a.map(p=>{
    const st=STATUS[p.status], i=p.info||{};
    const waspada=(p.status==="berlangsung"&&(!p.online||(SET.wajibLayar&&!p.layar)))||(p.online&&(i.orang>1||i.hp||i.tunduk||(i.orang===0&&i.wajah===false)));
    return `<article class="kartu${waspada?" waspada":""}">
      <div class="gbr"><div class="lyr" data-t="${esc(p.token)}" data-k="layar">Menunggu layar…</div><div class="kam" data-t="${esc(p.token)}" data-k="kamera">Kamera…</div></div>
      <div class="isi">
        <div class="atas">
          <div><div class="nama">${esc(p.nama)}</div><div class="mut kecil">${p.kelas?"Kelas "+esc(p.kelas)+" · ":""}${esc(p.nim)}${p.judul?" · "+esc(p.judul):""}</div></div>
          <div><div class="sisa" data-sisa="${esc(p.token)}">--:--</div><span class="pil">${esc(p.jenis)}</span> <span class="pil ${st[1]}">${st[0]}</span></div>
        </div>
        <div class="chips">${chipInfo(p)}</div>
        <div class="aksi">
          <button class="btn kecil" data-detail="${esc(p.token)}">Detail & nilai</button>
          <button class="btn ghost kecil" data-pesan="${esc(p.token)}">Kirim pesan</button>
          ${SET.tanyaJawab&&p.status==="berlangsung"?`<button class="btn ghost kecil" data-tanyaq="${esc(p.token)}">Kirim pertanyaan</button>`:""}
          ${p.status==="berlangsung"?`<button class="btn bahaya kecil" data-akhiri="${esc(p.token)}">Akhiri</button>`:""}
        </div>
      </div></article>`;}).join(""));
  perbaruiGambar(); perbaruiJam();
}
function perbaruiGambar(){
  document.querySelectorAll("#kartu [data-k]").forEach(d=>{
    const f=FRAMES[d.dataset.t], src=f&&f[d.dataset.k]; if(!src) return;
    let img=d.querySelector("img");
    if(!img){ img=document.createElement("img"); img.alt=d.dataset.k; d.textContent=""; d.appendChild(img); }
    if(img.getAttribute("src")!==src) img.src=src;
  });
}
function perbaruiJam(){
  document.querySelectorAll("[data-sisa]").forEach(el=>{
    const p=DATA.find(x=>x.token===el.dataset.sisa);
    el.textContent=p&&p.status==="berlangsung"?(p.info&&p.info.fase==="tanya"?"T&J":mmss(sisaKini(p))):"--:--";
  });
}
const tJam=setInterval(perbaruiJam,1000);

function renderTabel(){
  isiPilihanKelas();
  const q=$("cari").value.trim().toLowerCase(), s=$("saring").value, jn=$("saringJenis").value, kl=$("saringKelas").value;
  const baris=DATA.filter(p=>(!s||p.status===s)&&(!jn||p.jenis===jn)&&(!kl||p.kelas===kl)&&(!q||[p.nama,p.nim,p.token,p.judul].some(v=>String(v||"").toLowerCase().includes(q))));
  if(!baris.length){ ganti("tabel",`<tr><td colspan="7" class="mut">${DATA.length?"Tidak ada yang cocok.":"Belum ada peserta. Tempel daftar NAMA;NIM;JUDUL di sebelah kiri."}</td></tr>`); return; }
  ganti("tabel",baris.map(p=>{
    const st=STATUS[p.status]||STATUS.belum;
    const nilai=p.nilai!=null?`<button class="btn-nilai" data-nilai="${esc(p.token)}" title="Ubah nilai" style="color:${p.nilai>=60?"var(--ok)":"var(--bad)"}">${esc(p.nilai)} ✎</button>`:(p.status==="selesai"?`<button class="btn-nilai kosong" data-nilai="${esc(p.token)}">Beri nilai</button>`:'<span class="mut">–</span>');
    return `<tr>
      <td><span class="token">${esc(p.token)}</span></td>
      <td><span class="pil ${p.jenis==="UTS"?"warn":""}">${esc(p.jenis)}</span></td>
      <td><b>${esc(p.nama)}</b><div class="mut kecil">${p.kelas?`<span class="pil">Kelas ${esc(p.kelas)}</span> `:""}${esc(p.nim)}${p.judul?" · "+esc(p.judul):""}</div></td>
      <td><span class="pil ${st[1]}">${st[0]}</span>${p.kadaluarsa?' <span class="pil bad" title="Waktu habis; token tertutup saat peserta mencoba masuk lagi">Waktu habis</span>':""}${p.terkunci&&p.status!=="selesai"?' <span class="pil" title="Token sudah terkunci ke satu perangkat">🔒 1 perangkat</span>':""}${p.mulai?`<div class="mut kecil">${tgl(p.mulai)}</div>`:""}</td>
      <td>${nilai}</td>
      <td>${p.pelanggaran?`<b style="color:var(--bad)">${p.pelanggaran}</b>`:"0"}</td>
      <td><div class="aksi">
        <button class="btn ghost kecil" data-salin="${esc(p.token)}">Salin</button>
        <button class="btn kecil" data-detail="${esc(p.token)}">Detail & nilai</button>
        <button class="btn ghost kecil" data-reset="${esc(p.token)}">Reset</button>
        <button class="btn ghost kecil" data-hapus="${esc(p.token)}" style="color:var(--bad);border-color:var(--bad)">Hapus</button>
      </div></td></tr>`;}).join(""));
}
$("cari").addEventListener("input",renderTabel);
$("saring").addEventListener("change",renderTabel);
$("saringJenis").addEventListener("change",renderTabel);
$("saringKelas").addEventListener("change",renderTabel);
function isiPilihanKelas(){
  const el=$("saringKelas"), pilih=el.value, daftar=[...new Set(DATA.map(p=>p.kelas).filter(Boolean))].sort();
  const html='<option value="">Semua kelas</option>'+daftar.map(k=>`<option value="${esc(k)}">Kelas ${esc(k)}</option>`).join("");
  if(el.dataset.isi!==html){ el.innerHTML=html; el.dataset.isi=html; el.value=daftar.includes(pilih)?pilih:""; }
}

$("tambahBtn").onclick=async()=>{
  const d=$("daftar").value.trim(); $("tambahErr").textContent="";
  if(!d){ $("tambahErr").textContent="Isi daftar peserta dulu."; return; }
  $("tambahBtn").disabled=true; $("tambahBtn").textContent="Membuat token…";
  try{
    const r=await api("admin_tambah",{daftar:d,jenis:$("tJenis").value,kelas:$("tKelas").value.trim()});
    toast(r.dibuat+" token dibuat"+(r.dilewati.length?", "+r.dilewati.length+" dilewati":""));
    if(r.dilewati.length) $("tambahErr").textContent="Dilewati karena sudah punya token jenis itu: "+r.dilewati.join(", ");
    $("daftar").value=""; await muat();
  }catch(e){ $("tambahErr").textContent=e.message; }
  $("tambahBtn").disabled=false; $("tambahBtn").textContent="Buat token";
};
async function salin(teks,pesan){ try{ await navigator.clipboard.writeText(teks); toast(pesan); }catch(e){ toast("Gagal menyalin otomatis"); } }
const terpilih=()=>{const jn=$("saringJenis").value,kl=$("saringKelas").value;return DATA.filter(p=>p.status!=="selesai"&&(!jn||p.jenis===jn)&&(!kl||p.kelas===kl)).sort((a,b)=>(a.kelas||"").localeCompare(b.kelas||"")||a.nama.localeCompare(b.nama)||a.jenis.localeCompare(b.jenis));};
$("salinSemua").onclick=()=>salin("KELAS\tNAMA\tNIM\tJENIS\tJUDUL\tTOKEN\n"+terpilih().map(p=>[p.kelas,p.nama,p.nim,p.jenis,p.judul,p.token].join("\t")).join("\n"),"Daftar token disalin — bisa ditempel ke Excel atau grup chat");
$("cetakBtn").onclick=()=>{
  const list=terpilih();
  if(!list.length){ toast("Tidak ada token untuk dicetak"); return; }
  $("cetak").innerHTML=list.map(p=>`<div class="slip"><div style="font-size:12px">${esc(SET.mataKuliah||SET.namaUjian||"Presentasi")}</div><b>${esc(p.nama)}</b><div style="font-size:12px">NIM ${esc(p.nim)}${p.kelas?" · Kelas "+esc(p.kelas):""}${p.judul?" · "+esc(p.judul):""}</div><div style="margin-top:6px;font-size:13px;font-weight:700">Token presentasi ${esc(p.jenis)}:</div><div class="token">${esc(p.token)}</div></div>`).join("");
  window.print();
};

$("rekapBtn").onclick=()=>{
  const m={};
  const kl=$("saringKelas").value;
  DATA.filter(p=>!kl||p.kelas===kl).forEach(p=>{ const k=p.nim||p.nama; (m[k]=m[k]||{nama:p.nama,nim:p.nim,kelas:p.kelas||""})[p.jenis]=p.nilai; });
  const f=v=>v==null?"":String(v).replace(".",",");
  const baris=Object.values(m).sort((a,b)=>a.kelas.localeCompare(b.kelas)||a.nama.localeCompare(b.nama)).map(x=>[x.kelas,x.nama,x.nim,f(x.UTS),f(x.UAS)].join("\t"));
  salin("KELAS\tNAMA\tNIM\tNILAI UTS\tNILAI UAS\n"+baris.join("\n"),"Rekap nilai"+(kl?" kelas "+kl:"")+" disalin — tempel ke Excel");
};
function tanya(judul,teks,o){
  o=o||{};
  return new Promise(ok=>{
    $("tJudul").textContent=judul; $("tTeks").textContent=teks;
    $("tInput").classList.toggle("hidden",!o.input); $("tInput").value="";
    $("tAngka").classList.toggle("hidden",!o.angka); $("tAngka").value=o.angka&&o.awal!=null?o.awal:"";
    $("tYa").textContent=o.ya||"Ya"; $("tYa").className="btn"+(o.bahaya?" bahaya":"");
    $("tanya").classList.remove("hidden"); if(o.input) $("tInput").focus(); if(o.angka){ $("tAngka").focus(); $("tAngka").select(); }
    $("tAngka").onkeydown=e=>{ if(e.key==="Enter") $("tYa").click(); };
    $("tYa").onclick=()=>{ $("tanya").classList.add("hidden"); ok(o.angka?{nilai:$("tAngka").value.trim()}:o.input?$("tInput").value.trim():true); };
    $("tBatal").onclick=()=>{ $("tanya").classList.add("hidden"); ok(false); };
  });
}

document.addEventListener("click",async e=>{
  const b=e.target.closest("[data-detail],[data-pesan],[data-akhiri],[data-salin],[data-reset],[data-hapus],[data-putar],[data-toggle],[data-nilai],[data-tanyaq],[data-simpankhusus],[data-lepas]");
  if(!b) return;
  const d=b.dataset;
  if(d.putar) return putarSegmen(b);
  if(d.toggle) return toggleSesi(d.toggle);
  if(d.simpankhusus) return simpanKhusus(b);
  const token=d.detail||d.pesan||d.akhiri||d.salin||d.reset||d.hapus||d.nilai||d.tanyaq||d.lepas;
  const p=DATA.find(x=>x.token===token), nama=p?p.nama:token;
  try{
    if(d.detail) return bukaDetail(token);
    if(d.salin) return salin(token,"Token "+nama+" disalin");
    if(d.nilai){
      const h=await tanya("Nilai "+(p?p.jenis+" ":"")+nama,"Ketik nilai 0–100, lalu tekan Enter. Kosongkan untuk menghapus nilai.",{angka:true,awal:p&&p.nilai,ya:"Simpan"});
      if(!h) return;
      await api("admin_nilai",{token:token,nilai:h.nilai}); toast(h.nilai===""?"Nilai dihapus":"Nilai "+h.nilai+" tersimpan untuk "+nama); return muat();
    }
    if(d.tanyaq){
      const q=await tanya("Pertanyaan untuk "+nama,"Pertanyaan ditambahkan ke sesi tanya jawab peserta. Bila peserta sedang tanya jawab, pertanyaan muncul setelah pertanyaan yang sedang dijawab.",{input:true,ya:"Kirim pertanyaan"});
      if(!q) return;
      const r=await api("admin_perintah",{token:token,pertanyaan:q});
      return toast(r.ke==="langsung"?"Pertanyaan ke-"+r.urutan+" ditambahkan":"Pertanyaan masuk antrean — ditanyakan saat sesi tanya jawab dimulai");
    }
    if(d.pesan){
      const isi=await tanya("Pesan untuk "+nama,"Pesan muncul di layar dan jendela mengambang peserta dalam ±8 detik.",{input:true,ya:"Kirim"});
      if(!isi) return; await api("admin_perintah",{token:token,pesan:isi}); return toast("Pesan dikirim");
    }
    if(d.akhiri){
      if(!await tanya("Akhiri presentasi "+nama+"?","Rekaman disimpan dan sesi peserta ditutup.",{ya:"Akhiri",bahaya:true})) return;
      await api("admin_perintah",{token:token,akhiri:true}); return toast("Perintah mengakhiri dikirim");
    }
    if(d.lepas){
      if(!await tanya("Izinkan "+nama+" login dari perangkat lain?","Kunci perangkat dilepas. Login berikutnya, dari perangkat mana pun, akan menjadi perangkat terkunci yang baru. Waktu, pelanggaran, dan rekaman tetap tersimpan.",{ya:"Izinkan"})) return;
      await api("admin_lepas_perangkat",{token:token}); toast("Kunci perangkat dilepas untuk "+nama); await muat(); return bukaDetail(token);
    }
    if(d.reset){
      if(!await tanya("Reset "+nama+"?","Token bisa dipakai login lagi dari awal (perangkat mana pun). Nilai, catatan pelanggaran, dan REKAMAN peserta ini dihapus (rekaman dipindah ke Sampah Google Drive).",{ya:"Reset",bahaya:true})) return;
      await api("admin_reset",{token:token}); toast("Token direset"); return muat();
    }
    if(d.hapus){
      if(!await tanya("Hapus "+nama+"?","Peserta, token, nilai, pelanggaran, dan rekamannya dihapus (rekaman dipindah ke Sampah Google Drive).",{ya:"Hapus",bahaya:true})) return;
      await api("admin_hapus",{token:token}); toast("Peserta dihapus"); return muat();
    }
  }catch(err){ toast(err.message); }
});

/* ---------- detail ---------- */
function bersihkanVideo(){ urlVideo.forEach(u=>URL.revokeObjectURL(u)); urlVideo=[]; }
async function bukaDetail(token){
  detailToken=token; bersihkanVideo();
  $("detail").classList.remove("hidden");
  $("dRekaman").innerHTML='<span class="mut">Memuat…</span>'; $("dLanggar").innerHTML=""; $("rErr").textContent="";
  try{
    const r=await api("admin_detail",{token:token});
    const p=r.peserta, st=STATUS[p.status]||STATUS.belum;
    $("dJudul").textContent=p.nama+" — Presentasi "+p.jenis;
    $("dSub").innerHTML=`${p.kelas?"Kelas "+esc(p.kelas)+" · ":""}NIM ${esc(p.nim)}${p.judul?" · <b>"+esc(p.judul)+"</b>":""} · token <span class="token" style="font-size:13px">${esc(p.token)}</span> · <span class="pil ${st[1]}">${st[0]}</span>`
      +(p.mulai?" · mulai "+tgl(p.mulai):"")+(p.selesai?" · selesai "+tgl(p.selesai)+" ("+Math.max(1,Math.round((p.selesai-p.mulai)/60000))+" menit)":"")
      +(p.status!=="selesai"?(p.terkunci?` · 🔒 terkunci ke 1 perangkat <button class="btn ghost kecil" data-lepas="${esc(p.token)}">Izinkan perangkat lain</button>`:" · belum login di perangkat mana pun"):" · token sudah tidak bisa dipakai login");
    $("rNilai").value=p.nilai==null?"":p.nilai; $("rCatatan").value=p.catatan||"";
    renderTanya(p,r.pengaturan||SET);
    $("dJmlLanggar").textContent=r.pelanggaran.length;
    $("dLanggar").innerHTML=r.pelanggaran.length?r.pelanggaran.map(v=>`<div class="foto">${v.foto?`<img src="${esc(v.foto)}" alt="Bukti" data-zoom>`:'<div class="mut kecil">Tanpa foto</div>'}<div><b>${esc(v.jenis)}</b><span>${jam(v.waktu)}${p.mulai?" · menit ke-"+Math.max(0,Math.floor((v.waktu-p.mulai)/60000)):""}</span></div></div>`).join(""):'<p class="mut">Tidak ada pelanggaran tercatat.</p>';
    muatDaftarRekaman(p);
  }catch(e){ $("dRekaman").innerHTML=`<p class="err">${esc(e.message)}</p>`; }
}
let SEGMEN=[];
async function muatDaftarRekaman(p){
  try{
    const r=await api("admin_rekaman_daftar",{token:p.token});
    SEGMEN=r.segmen;
    const sub=s=>Number(String(s.segmen).split("-")[1]);
    // jawaban tanya jawab (segmen 901, 902, …) ditaruh di bawah pertanyaannya
    SEGMEN.forEach((s,i)=>{
      if(sub(s)<901) return;
      const slot=document.querySelector(`#dTanya [data-jawab="${sub(s)-901}"]`);
      if(slot) slot.insertAdjacentHTML("beforeend",`<div class="segmen" id="seg${i}"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap"><span class="mut kecil">Rekaman jawaban · ${mb(s.ukuran)}</span><button class="btn kecil" data-putar="${i}">Putar jawaban</button></div><div class="kecil mut" data-st></div></div>`);
    });
    const pres=SEGMEN.map((s,i)=>[s,i]).filter(([s])=>sub(s)<901);
    if(!pres.length){ $("dRekaman").innerHTML='<p class="mut">Belum ada rekaman.'+(p.status==="berlangsung"?" Bagian pertama terkirim ±30 detik setelah presentasi dimulai.":"")+'</p>'; return; }
    $("dRekaman").innerHTML=pres.map(([s,i],n)=>`<div class="segmen" id="seg${i}">
        <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap">
          <div><b>Bagian ${n+1}</b> <span class="mut kecil">${s.bagian.length} potongan · ±${Math.max(1,Math.round(s.bagian.length*((typeof REKAMAN!=="undefined"&&REKAMAN.potonganDetik)||30)/60))} menit · ${mb(s.ukuran)}</span></div>
          <button class="btn kecil" data-putar="${i}">Muat & putar</button>
        </div>
        <div class="kecil mut" data-st></div></div>`).join("")
      +(pres.length>1?'<p class="mut kecil">Rekaman terpecah menjadi beberapa bagian bila peserta memuat ulang halaman atau membagikan layar ulang.</p>':"")
      +(r.folderUrl?`<p class="kecil" style="margin-top:6px"><a href="${esc(r.folderUrl)}" target="_blank" rel="noopener">Buka folder di Google Drive</a></p>`:"");
  }catch(e){ $("dRekaman").innerHTML=`<p class="err">${esc(e.message)}</p>`; }
}
function b64keBytes(s){ const bin=atob(s), u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i); return u; }
async function putarSegmen(btn){
  const i=Number(btn.dataset.putar), s=SEGMEN[i], kotak=$("seg"+i), st=kotak.querySelector("[data-st]");
  btn.disabled=true;
  const bagian=s.bagian, isi=new Array(bagian.length);
  try{
    let k=0;
    while(k<bagian.length){
      const batch=[]; let ukuran=0;
      while(k<bagian.length&&batch.length<20&&(!batch.length||ukuran+bagian[k].ukuran<6e6)){ batch.push(k); ukuran+=bagian[k].ukuran; k++; }
      st.textContent="Mengambil rekaman dari Drive… "+k+"/"+bagian.length+" potongan";
      const r=await api("admin_rekaman_ambil",{token:detailToken,ids:batch.map(j=>bagian[j].id)});
      batch.forEach(j=>{ const d=r.data[bagian[j].id]; if(!d) throw new Error("Potongan "+(j+1)+" tidak terbaca"); isi[j]=b64keBytes(d); });
    }
    const blob=new Blob(isi,{type:"video/webm"}), url=URL.createObjectURL(blob); urlVideo.push(url);
    const p=DATA.find(x=>x.token===detailToken)||{nama:detailToken};
    st.innerHTML=`<a href="${url}" download="${esc((p.nama||"rekaman").replace(/[^\w\- ]+/g,"").trim()+"-bagian-"+(i+1))}.webm">Unduh video (${mb(blob.size)})</a>`;
    const v=document.createElement("video"); v.controls=true; v.src=url; kotak.appendChild(v);
    v.addEventListener("loadedmetadata",()=>{ if(v.duration===Infinity){ v.currentTime=1e101; v.addEventListener("timeupdate",function f(){ v.removeEventListener("timeupdate",f); v.currentTime=0; }); } },{once:true});
    btn.remove();
  }catch(e){ st.textContent="Gagal: "+e.message; btn.disabled=false; }
}
$("rNilai").addEventListener("keydown",e=>{ if(e.key==="Enter") $("rSimpan").click(); });
$("rSimpan").onclick=async()=>{
  $("rErr").textContent=""; $("rSimpan").disabled=true;
  try{
    const r=await api("admin_nilai",{token:detailToken,nilai:$("rNilai").value,catatan:$("rCatatan").value});
    toast(r.nilai==null?"Catatan tersimpan (nilai kosong)":"Nilai "+r.nilai+" tersimpan"); muat();
  }catch(e){ $("rErr").textContent=e.message; }
  $("rSimpan").disabled=false;
};
$("dTutup").onclick=()=>{ $("detail").classList.add("hidden"); detailToken=null; bersihkanVideo(); $("dRekaman").innerHTML=""; };
$("dMuat").onclick=()=>detailToken&&bukaDetail(detailToken);
document.addEventListener("click",e=>{ const img=e.target.closest("img[data-zoom]"); if(img){ $("zoom").querySelector("img").src=img.src; $("zoom").classList.remove("hidden"); } });
$("zoom").onclick=()=>$("zoom").classList.add("hidden");
document.addEventListener("keydown",e=>{ if(e.key!=="Escape") return; if(!$("zoom").classList.contains("hidden")) return $("zoom").classList.add("hidden"); if(!$("tanya").classList.contains("hidden")) return $("tBatal").click(); if(!$("detail").classList.contains("hidden")) $("dTutup").click(); });

function isiPengaturan(){
  $("aNama").value=SET.namaUjian||""; $("aMatkul").value=SET.mataKuliah||"";
  $("aDurasiUTS").value=SET.durasiUTS||15; $("aDurasiUAS").value=SET.durasiUAS||15; $("aLayar").checked=!!SET.wajibLayar;
  $("aDibukaUTS").checked=!!SET.dibukaUTS; $("aDibukaUAS").checked=!!SET.dibukaUAS;
  $("aTJ").checked=!!SET.tanyaJawab; $("aJmlTanya").value=SET.jumlahPertanyaan||3; $("aWaktuJawab").value=SET.waktuJawab||90;
  $("aBankUTS").value=SET.bankUTS||""; $("aBankUAS").value=SET.bankUAS||""; infoBank();
}
function hitungBank(t){ const l=String(t||"").split(/\n/).map(x=>x.trim()).filter(Boolean), kel={}; let k="RPS";
  l.forEach(x=>{ if(x[0]==="#"){ const m=x.replace(/^#+\s*/,"").match(/^\[([^\]]+)\]/); k=m?m[1].trim():"RPS"; } else kel[k]=(kel[k]||0)+1; });
  return {soal:l.filter(x=>x[0]!=="#").length, topik:l.filter(x=>x[0]==="#").length, kel}; }
function infoBank(){ ["UTS","UAS"].forEach(j=>{ const h=hitungBank($("aBank"+j).value), ks=Object.keys(h.kel);
  $("infoBank"+j).textContent="("+h.soal+" pertanyaan"+(h.topik?", "+h.topik+" topik":"")+(ks.length>1?": "+ks.map(k=>k+" "+h.kel[k]).join(", "):"")+")"; }); }
$("aBankUTS").addEventListener("input",infoBank); $("aBankUAS").addEventListener("input",infoBank);
$("bankRPS").onclick=()=>{ if(!BANK_BAWAAN.UTS) return; if(!confirm("Ganti isi kedua bank dengan bank bawaan (UTS: Desain, Use Case, Flowchart, ERD; UAS: RPS, Program, Fullstack)? Klik Simpan sesudahnya.")) return;
  $("aBankUTS").value=BANK_BAWAAN.UTS; $("aBankUAS").value=BANK_BAWAAN.UAS; infoBank(); };
$("simpanTJ").onclick=async()=>{
  $("aturErr2").textContent="";
  try{ await simpanPengaturan({tanyaJawab:$("aTJ").checked,jumlahPertanyaan:Number($("aJmlTanya").value),waktuJawab:Number($("aWaktuJawab").value),bankUTS:$("aBankUTS").value,bankUAS:$("aBankUAS").value}); isiPengaturan(); toast("Pengaturan tanya jawab disimpan"); }
  catch(e){ $("aturErr2").textContent=e.message; }
};
function renderTanya(p,set){
  const el=$("dTanya");
  if(!set.tanyaJawab&&!p.pertanyaan.length){ el.innerHTML='<p class="mut">Tanya jawab tidak aktif (lihat Pengaturan).</p>'; return; }
  const SUMBER={dosen:"Pertanyaan khusus dari dosen",bank:"Diambil acak dari bank pertanyaan"};
  if(p.pertanyaan.length){
    el.innerHTML=(p.sumber?`<p style="margin-bottom:8px"><span class="pil">${esc(SUMBER[p.sumber]||p.sumber)}</span></p>`:"")+`<ol class="tj-list">${p.pertanyaan.map((q,k)=>`<li><div class="q">${k+1}. ${esc(q)}</div>
      <div>${k<p.dijawab?'<span class="pil ok">Sudah dijawab</span>':(p.status==="berlangsung"?(k===p.dijawab?'<span class="pil warn">Sedang/berikutnya</span>':'<span class="pil abu">Belum</span>'):'<span class="pil bad">Tidak dijawab</span>')}</div>
      <div data-jawab="${k}"></div></li>`).join("")}</ol>`;
    return;
  }
  const bank=hitungBank(p.jenis==="UTS"?set.bankUTS:set.bankUAS).soal;
  el.innerHTML=`<label for="dKhusus">Pertanyaan khusus untuk ${esc(p.nama)} <span class="mut" style="font-weight:400">(opsional, satu per baris)</span>
      <textarea id="dKhusus" style="min-height:90px" placeholder="Kosongkan agar diambil acak ${esc(set.jumlahPertanyaan||3)} pertanyaan dari bank ${esc(p.jenis)} (${bank} pertanyaan)">${esc(p.khusus)}</textarea></label>
    ${p.tambahan.length?`<p class="kecil" style="margin:6px 0">Pertanyaan langsung yang menunggu: ${p.tambahan.map(esc).join(" · ")}</p>`:""}
    <button class="btn kecil" style="margin-top:6px" data-simpankhusus="${esc(p.token)}">Simpan pertanyaan khusus</button>`;
}
async function simpanKhusus(b){
  b.disabled=true;
  try{ const r=await api("admin_pertanyaan",{token:b.dataset.simpankhusus,teks:$("dKhusus").value}); toast(r.sudahDimulai?"Tersimpan, tetapi tanya jawab peserta ini sudah dimulai":"Pertanyaan khusus disimpan"); }
  catch(e){ toast(e.message); }
  b.disabled=false;
}
async function simpanPengaturan(ubah){ const r=await api("admin_pengaturan",{pengaturan:ubah}); SET=r.pengaturan; render(); }
$("simpanAtur").onclick=async()=>{
  $("aturErr").textContent="";
  try{ await simpanPengaturan({namaUjian:$("aNama").value,mataKuliah:$("aMatkul").value,durasiUTS:Number($("aDurasiUTS").value),durasiUAS:Number($("aDurasiUAS").value),wajibLayar:$("aLayar").checked,dibukaUTS:$("aDibukaUTS").checked,dibukaUAS:$("aDibukaUAS").checked}); isiPengaturan(); toast("Pengaturan disimpan"); }
  catch(e){ $("aturErr").textContent=e.message; }
};
async function toggleSesi(j){
  const buka=!SET["dibuka"+j];
  if(!await tanya((buka?"Buka":"Tutup")+" sesi presentasi "+j+"?",buka?"Peserta bisa masuk dengan token "+j+".":"Token "+j+" yang belum dipakai tidak bisa masuk. Peserta yang sedang presentasi tetap lanjut.",{ya:buka?"Buka":"Tutup",bahaya:!buka})) return;
  const ubah={}; ubah["dibuka"+j]=buka;
  try{ await simpanPengaturan(ubah); toast("Sesi "+j+(buka?" dibuka":" ditutup")); }catch(e){ toast(e.message); }
}


if(sandi) mulaiApp(); else $("sandi").focus();

  return () => { clearInterval(tData); clearInterval(tFrame); clearInterval(tJam); };
}
