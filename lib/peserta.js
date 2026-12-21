/* Logika halaman peserta (dipindahkan dari presentasi.html).
   Dijalankan sekali oleh components/Peserta.jsx; mengembalikan fungsi pembersih. */
import { DETEKSI, REKAMAN } from "./config";

export function jalankanPeserta() {

// Elemen dirujuk sekali di awal agar tetap bisa dipakai saat dipindah ke jendela mengambang
const EL={}; document.querySelectorAll(".hal-peserta [id]").forEach(n=>EL[n.id]=n);
document.querySelectorAll(".hal-peserta video").forEach(v=>{ v.muted=true; });
const $=id=>EL[id]||document.getElementById(id);
const SESI={token:null,nama:"",nim:"",jenis:"",judul:"",durasi:15,wajibLayar:true,sesi:1,mulai:0,tanyaJawab:true,waktuJawab:90};
const TJ={aktif:false,list:[],dijawab:0,menjawab:false,akhir:0,waktu:90};
const KAM={stream:null}, LAYAR={stream:null,aktif:false};
const PROCTOR={model:null,face:null,running:false,info:{orang:0,hp:0,wajah:true,tunduk:false},hitung:{},terakhir:{},jumlah:0,log:[]};
let akhirWaktu=0, selesai=false, sibukDeteksi=false, audioCtx=null, analyser=null, micData=null, pip=null, peringatan2=false;

// ---------- server ----------
/* Identitas perangkat: token terkunci ke browser pertama yang dipakai login (satu kali login, satu perangkat). */
const ID_PERANGKAT=(()=>{
  const kunci="idPerangkatPresentasi", buat=()=>(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2,12));
  try{ let v=localStorage.getItem(kunci); if(!v){ v=buat(); localStorage.setItem(kunci,v); } return v; }
  catch(e){ try{ let v=sessionStorage.getItem(kunci); if(!v){ v=buat(); sessionStorage.setItem(kunci,v); } return v; }catch(e2){ return buat(); } }
})();
async function api(aksi,data){
  const res=await fetch("/api/gas",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.assign({aksi:aksi},data||{}))});
  const j=await res.json();
  if(!j.ok) throw new Error(j.error||"Gagal terhubung ke server");
  return j;
}
async function apiUlang(aksi,data,kali){
  kali=kali||4;
  for(let i=0;i<kali;i++){
    try{ return await api(aksi,data); }
    catch(e){ if(/tidak aktif|tidak dikenal|tidak valid/i.test(e.message)||i===kali-1) throw e; await tidur(2000*(i+1)); }
  }
}
const tidur=ms=>new Promise(r=>setTimeout(r,ms));
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const jamStr=t=>new Date(t).toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit",second:"2-digit"});

// ---------- pewaktu yang tetap jalan saat tab tidak aktif ----------
const ticker=new Worker(URL.createObjectURL(new Blob(["const t={};onmessage=e=>{const d=e.data;clearInterval(t[d.id]);if(!d.stop)t[d.id]=setInterval(()=>postMessage(d.id),d.ms)}"],{type:"text/javascript"})));
const tugas={}; ticker.onmessage=e=>tugas[e.data]&&tugas[e.data]();
const setiap=(id,ms,fn)=>{tugas[id]=fn;ticker.postMessage({id:id,ms:ms});};
const henti=id=>{delete tugas[id];ticker.postMessage({id:id,stop:true});};

function bunyi(frek,lama){
  if(!audioCtx) return;
  try{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.frequency.value=frek||880;g.gain.value=.12;o.connect(g).connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+(lama||.25));}catch(e){}
}

// ---------- LANGKAH 1: token ----------
$("token").addEventListener("input",function(){this.value=this.value.toUpperCase().replace(/[^A-Z0-9]/g,"");$("tokenErr").textContent="";});
$("token").addEventListener("keydown",e=>{if(e.key==="Enter")$("tokenBtn").click();});
$("tokenBtn").onclick=async()=>{
  const token=$("token").value.trim();
  if(token.length<4){$("tokenErr").textContent="Masukkan token dari pengawas.";return;}
  $("tokenBtn").disabled=true;$("tokenErr").style.color="var(--muted)";$("tokenErr").textContent="Memeriksa token…";
  try{
    const r=await api("masuk",{token:token,perangkat:ID_PERANGKAT});
    Object.assign(SESI,{token:r.token,nama:r.nama,nim:r.nim,judul:r.judul,durasi:r.durasi,wajibLayar:r.wajibLayar,tanyaJawab:r.tanyaJawab!==false,waktuJawab:r.waktuJawab||90});
    $("judulUjian").textContent="Presentasi "+r.jenis;
    $("subUjian").textContent=[r.mataKuliah,r.namaUjian&&r.namaUjian!=="Presentasi"?r.namaUjian:""].filter(Boolean).join(" — ")||"Ruang presentasi daring";
    document.title="Presentasi "+r.jenis+" · "+r.nama;
    SESI.jenis=r.jenis;
    $("infoJenis").textContent="Presentasi "+r.jenis;
    $("infoDurasi").textContent=r.durasi+" menit";
    $("siapNama").textContent=r.nama;
    $("siapNim").textContent="NIM "+r.nim+(r.judul?" · "+r.judul:"");
    if(!r.wajibLayar){$("infoLayar").classList.add("hidden");$("ketLayar").textContent="Tidak wajib, tetapi disarankan agar dosen melihat slide Anda.";}
    if(r.status==="berlangsung"){
      $("startBtn").textContent="Lanjutkan Presentasi";
      $("startErr").style.color="var(--warn)";
      $("startErr").textContent="Presentasi Anda sudah berjalan dan waktunya tetap berjalan. Kejadian ini tercatat sebagai masuk ulang.";
    }
    $("stepToken").classList.add("hidden");$("stepSiap").classList.remove("hidden");
    muatModel();
  }catch(e){$("tokenErr").style.color="";$("tokenErr").textContent=e.message==="Failed to fetch"?"Tidak dapat terhubung ke server. Periksa internet Anda.":e.message;}
  $("tokenBtn").disabled=false;
};
$("bukanSaya").onclick=e=>{e.preventDefault();location.reload();};

// ---------- pendeteksi ----------
let modelJanji=null;
function muatModel(){
  if(modelJanji) return modelJanji;
  modelJanji=(async()=>{
    // model TensorFlow dimuat dari paket npm (dibundel Next.js); bobot model diunduh dari Google saat pertama dipakai
    const uji=process.env.NODE_ENV!=="production"&&window.__modelPengujian;   // hanya untuk pengujian lokal
    if(uji){ PROCTOR.model=uji.coco; PROCTOR.face=uji.face; }
    else{
      try{ const tf=await import("@tensorflow/tfjs"); tf.env().set("USE_SETTIMEOUTCUSTOM",true); await tf.ready(); }catch(e){}
      try{ const cocoSsd=await import("@tensorflow-models/coco-ssd"); PROCTOR.model=await cocoSsd.load(); }catch(e){}
      try{ const blazeface=await import("@tensorflow-models/blazeface"); PROCTOR.face=await blazeface.load(); }catch(e){}
    }
    perbaruiKetKamera(); cekSiap();
    if(PROCTOR.model||PROCTOR.face) setiap("deteksi",1000,deteksi);
  })();
  return modelJanji;
}
function perbaruiKetKamera(){
  if(!KAM.stream) return;
  const m=PROCTOR.model?"pendeteksi siap":(modelJanji&&!PROCTOR.face?"memuat pendeteksi…":"pendeteksi gagal dimuat — muat ulang halaman");
  $("ketKamera").textContent="Kamera & mikrofon aktif · "+m;
}

async function deteksi(){
  const v=$("camVideo");
  if(sibukDeteksi||!KAM.stream||v.readyState<2||!v.videoWidth) return;
  sibukDeteksi=true;
  try{
    let orang=0,hp=0,skorHp=0,wajah=true,rasio=null;
    if(PROCTOR.model){
      const pred=await PROCTOR.model.detect(v,20,.3);
      orang=pred.filter(p=>p.class==="person"&&p.score>=DETEKSI.skorOrang).length;
      const h=pred.filter(p=>p.class==="cell phone"&&p.score>=DETEKSI.skorHP);
      hp=h.length; skorHp=Math.max(0,...h.map(p=>p.score));
    }
    if(PROCTOR.face){
      const f=await PROCTOR.face.estimateFaces(v,false);
      wajah=!!(f&&f.length);
      if(!PROCTOR.model) orang=f?f.length:0;
      if(wajah) rasio=rasioTunduk(f[0]);
    }
    // menunduk: hidung turun mendekati mulut dibanding posisi kepala normal peserta,
    // atau badan terlihat tetapi wajah tidak (kepala menunduk dalam)
    if(rasio!=null) kalibrasiTunduk(rasio);
    const dasar=PROCTOR.dasarTunduk;
    const tunduk=!!PROCTOR.face&&((rasio!=null&&dasar!=null&&rasio>dasar+DETEKSI.ambangTunduk)||(orang>=1&&!wajah));
    Object.assign(PROCTOR.info,{orang:orang,hp:hp,wajah:wajah,tunduk:tunduk});
    perbaruiChip();
    if(PROCTOR.running&&!selesai){
      periksa("Terdeteksi lebih dari satu orang di kamera",orang>1,DETEKSI.batasBanyakOrang);
      periksa("HP terlihat di kamera ("+Math.round(skorHp*100)+"%)",hp>0,DETEKSI.batasHP,"hp");
      cekTidakAda(orang===0&&!wajah);
      periksa("Menunduk / wajah tidak menghadap kamera",tunduk,DETEKSI.batasTunduk,"tunduk");
    } else cekSiap();
  }catch(e){}
  sibukDeteksi=false;
}
// tidak ada di depan kamera: dihitung dengan jam, bukan jumlah pemeriksaan
function cekTidakAda(absen){
  const batas=(DETEKSI.detikTidakTerlihat||10)*1000;
  if(!absen){
    if(PROCTOR.absenSejak&&$("peringatan").dataset.absen){ $("peringatan").classList.add("hidden"); delete $("peringatan").dataset.absen; }
    PROCTOR.absenSejak=null; PROCTOR.absenLapor=0; PROCTOR.info.absenDetik=0;
    return;
  }
  const kini=Date.now();
  if(!PROCTOR.absenSejak){ PROCTOR.absenSejak=kini; bunyi(440,.25); }
  const lama=kini-PROCTOR.absenSejak, detik=Math.floor(lama/1000);
  PROCTOR.info.absenDetik=detik;
  if(lama<batas){
    tampilPeringatan("Anda tidak terlihat di kamera. Kembali ke depan kamera dalam "+Math.ceil((batas-lama)/1000)+" detik.");
    $("peringatan").dataset.absen="1";
    return;
  }
  delete $("peringatan").dataset.absen;
  // dicatat saat 10 detik, lalu dicatat lagi tiap 30 detik bila masih belum kembali
  if(!PROCTOR.absenLapor||kini-PROCTOR.absenLapor>=30000){
    PROCTOR.absenLapor=kini;
    lapor(detik<=Math.ceil(batas/1000)+1?"Peserta tidak ada di depan kamera selama "+Math.round(batas/1000)+" detik":"Peserta masih tidak ada di depan kamera ("+detik+" detik)");
  }
}
function rasioTunduk(f){
  const lm=f&&f.landmarks;
  if(!lm||lm.length<4) return null;
  const mataY=(lm[0][1]+lm[1][1])/2, jarak=lm[3][1]-mataY;
  if(!(jarak>2)) return null;
  return (lm[2][1]-mataY)/jarak;   // ±0,5 saat tegak, naik saat menunduk
}
function kalibrasiTunduk(r){
  // posisi kepala normal diambil dari persiapan (atau 8 pemeriksaan pertama bila langsung masuk)
  const S=PROCTOR.sampelTunduk=PROCTOR.sampelTunduk||[];
  if(PROCTOR.running&&S.length>=8) return;
  S.push(r); if(S.length>20) S.shift();
  const urut=S.slice().sort((a,b)=>a-b);
  PROCTOR.dasarTunduk=urut[Math.floor(urut.length/2)];
}
function periksa(jenis,kondisi,batas,kunci){
  kunci=kunci||jenis;
  if(!kondisi){PROCTOR.hitung[kunci]=0;return;}
  PROCTOR.hitung[kunci]=(PROCTOR.hitung[kunci]||0)+1;
  if(PROCTOR.hitung[kunci]>=batas&&Date.now()-(PROCTOR.terakhir[kunci]||0)>DETEKSI.jedaLapor){
    PROCTOR.terakhir[kunci]=Date.now(); lapor(jenis);
  }
}
function foto(v,lebar,kualitas){
  try{
    if(!v||v.readyState<2||!v.videoWidth) return "";
    const c=document.createElement("canvas"); c.width=lebar; c.height=Math.round(lebar*v.videoHeight/v.videoWidth);
    c.getContext("2d").drawImage(v,0,0,c.width,c.height);
    return c.toDataURL("image/jpeg",kualitas);
  }catch(e){return "";}
}
let tPeringatan=null;
function tampilPeringatan(t){
  $("peringatan").textContent="⚠ "+t; $("peringatan").classList.remove("hidden");
  clearTimeout(tPeringatan); tPeringatan=setTimeout(()=>$("peringatan").classList.add("hidden"),8000);
}
function lapor(jenis){
  if(!PROCTOR.running||selesai) return;
  const f=foto($("camVideo"),320,.55);
  PROCTOR.jumlah++;
  PROCTOR.log.unshift({jenis:jenis,waktu:Date.now(),foto:f});
  $("logKosong").classList.add("hidden");
  $("log").innerHTML=PROCTOR.log.map(v=>`<li>${v.foto?`<img src="${v.foto}" alt="">`:"<div></div>"}<div><b>${esc(v.jenis)}</b>${jamStr(v.waktu)}</div></li>`).join("");
  tampilPeringatan(jenis+" (total "+PROCTOR.jumlah+")");
  bunyi(880,.3);
  apiUlang("pelanggaran",{token:SESI.token,jenis:jenis,foto:f},3).catch(()=>{});
}

function pil(id,teks,kelas){const e=$(id);e.textContent=teks;e.className="pil"+(kelas?" "+kelas:"");}
function perbaruiChip(){
  const i=PROCTOR.info;
  pil("chOrang","Orang: "+i.orang,i.orang===1?"ok":"bad");
  pil("chHp",i.hp?"HP terlihat":"HP: tidak ada",i.hp?"bad":"ok");
  pil("chTunduk",i.tunduk?"Menunduk":"Wajah tegak",i.tunduk?"bad":"ok");
  pil("chLayar",LAYAR.aktif?"Layar dibagikan":"Layar mati",LAYAR.aktif?"ok":(SESI.wajibLayar?"bad":"warn"));
  pil("chRekam",REK.rec?("Merekam"+(REK.tertunda?" · unggah "+REK.tertunda:"")):"Tidak merekam",REK.rec?"bad":"warn");
}

// ---------- LANGKAH 2: kamera, mikrofon, layar ----------
$("btnKamera").onclick=nyalakanKamera;
$("reCamBtn").onclick=nyalakanKamera;
async function nyalakanKamera(){
  $("btnKamera").disabled=true;
  try{ audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)(); audioCtx.resume(); }catch(e){}
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
    gagalKamera("Browser ini tidak mendukung kamera. Gunakan Chrome atau Edge terbaru."); return;
  }
  try{
    const st=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480},facingMode:"user"},audio:{echoCancellation:true,noiseSuppression:true}});
    KAM.stream=st;
    $("camVideo").srcObject=st; $("camVideo").play().catch(()=>{});
    $("camKosong").classList.add("hidden");
    $("rowKamera").className="cekrow ok"; $("btnKamera").textContent="Aktif";
    $("reCamBtn").hidden=true;
    perbaruiKetKamera();
    try{
      const src=audioCtx.createMediaStreamSource(st); analyser=audioCtx.createAnalyser(); analyser.fftSize=512;
      src.connect(analyser); micData=new Uint8Array(analyser.frequencyBinCount);
    }catch(e){}
    st.getTracks().forEach(t=>t.addEventListener("ended",()=>{
      if(KAM.stream!==st) return;
      KAM.stream=null; st.getTracks().forEach(x=>x.stop());
      $("camKosong").classList.remove("hidden");
      if(PROCTOR.running&&!selesai){ lapor(t.kind==="audio"?"Mikrofon dimatikan / terputus":"Kamera dimatikan / terputus"); $("reCamBtn").hidden=false; hentikanRekam(); perbaruiChip(); }
      else gagalKamera("Kamera/mikrofon terputus. Aktifkan lagi.");
    }));
    if(PROCTOR.running&&!selesai&&!TJ.aktif) mulaiRekam();
    cekSiap();
  }catch(e){
    gagalKamera(e.name==="NotAllowedError"?"Izin kamera/mikrofon ditolak. Klik ikon gembok di bilah alamat, izinkan, lalu coba lagi.":
      e.name==="NotReadableError"?"Kamera sedang dipakai aplikasi lain (Zoom/Meet). Tutup aplikasi itu lalu coba lagi.":"Gagal menyalakan kamera: "+e.message);
  }
}
function gagalKamera(t){ $("rowKamera").className="cekrow gagal"; $("ketKamera").textContent=t; $("btnKamera").disabled=false; $("btnKamera").textContent="Aktifkan"; cekSiap(); }

setiap("mic",250,()=>{
  if(!analyser||!KAM.stream) return;
  analyser.getByteFrequencyData(micData);
  let s=0; for(let i=0;i<micData.length;i++) s+=micData[i];
  const w=Math.min(100,Math.round(s/micData.length*2.2))+"%";
  $("micBar").style.width=w; $("micBarSiap").style.width=w;
});

$("btnLayar").onclick=bagikanLayar;
$("reLayarBtn").onclick=bagikanLayar;
async function bagikanLayar(){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getDisplayMedia){ ketLayar("Browser ini tidak mendukung berbagi layar. Gunakan Chrome/Edge di laptop atau komputer.",false); return; }
  try{
    const st=await navigator.mediaDevices.getDisplayMedia({video:{displaySurface:"monitor",frameRate:{ideal:10,max:15}},audio:false,monitorTypeSurfaces:"include",selfBrowserSurface:"exclude"});
    const tr=st.getVideoTracks()[0];
    const surf=tr.getSettings().displaySurface;
    if(surf&&surf!=="monitor"){ st.getTracks().forEach(t=>t.stop()); ketLayar("Yang dibagikan harus SELURUH LAYAR (bukan jendela/tab). Coba lagi.",false); return; }
    if(LAYAR.stream) LAYAR.stream.getTracks().forEach(t=>t.stop());
    LAYAR.stream=st; LAYAR.aktif=true;
    $("layarVideo").srcObject=st; $("layarVideo").play().catch(()=>{});
    $("layarKosong").classList.add("hidden");
    $("reLayarBtn").hidden=true;
    tr.addEventListener("ended",()=>{
      if(LAYAR.stream!==st) return;
      LAYAR.stream=null; LAYAR.aktif=false;
      $("layarKosong").classList.remove("hidden");
      if(PROCTOR.running&&!selesai){ lapor("Berhenti membagikan layar"); $("reLayarBtn").hidden=false; if(!TJ.aktif) hentikanRekam().then(()=>{ if(!SESI.wajibLayar) mulaiRekam(); }); }
      else ketLayar("Berbagi layar terhenti. Bagikan lagi.",false);
      perbaruiChip(); cekSiap();
    });
    ketLayar("Seluruh layar dibagikan",true);
    if(PROCTOR.running&&!selesai&&!TJ.aktif) mulaiRekam();
    perbaruiChip(); cekSiap();
  }catch(e){ ketLayar(e.name==="NotAllowedError"?"Berbagi layar dibatalkan. Klik Bagikan, pilih Seluruh layar, lalu Bagikan.":"Gagal berbagi layar: "+e.message,false); }
}
function ketLayar(t,ok){ $("rowLayar").className="cekrow "+(ok?"ok":"gagal"); $("ketLayar").textContent=t; $("btnLayar").textContent=ok?"Ganti":"Bagikan"; }
$("setuju").onchange=cekSiap;

function cekSiap(){
  if(PROCTOR.running||selesai) return;
  const kurang=[];
  if(!KAM.stream) kurang.push("aktifkan kamera & mikrofon");
  if(SESI.wajibLayar&&!LAYAR.aktif) kurang.push("bagikan seluruh layar");
  if(!PROCTOR.model&&!PROCTOR.face) kurang.push("tunggu pendeteksi siap");
  if(!$("setuju").checked) kurang.push("setujui aturan");
  if(KAM.stream&&(PROCTOR.model||PROCTOR.face)){
    if(PROCTOR.info.orang===0) kurang.push("pastikan wajah Anda terlihat di kamera");
    if(PROCTOR.info.orang>1) kurang.push("pastikan hanya Anda yang terlihat");
    if(PROCTOR.info.hp>0) kurang.push("jauhkan HP dari kamera");
  }
  $("startBtn").disabled=kurang.length>0;
  if(!$("startErr").textContent||$("startErr").dataset.auto){
    $("startErr").dataset.auto="1";
    $("startErr").style.color=kurang.length?"var(--muted)":"var(--ok)";
    $("startErr").textContent=kurang.length?"Belum bisa mulai: "+kurang.join(", ")+".":"Semua siap. Silakan mulai presentasi.";
  }
}

// ---------- rekaman (dikirim ke Google Drive per bagian) ----------
const MIME=["video/webm;codecs=vp8,opus","video/webm;codecs=vp9,opus","video/webm"].find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m))||"";
const REK={rec:null,sub:0,antrian:Promise.resolve(),tertunda:0,gagal:[]};
function blobKeBase64(b){ return new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>{const t=String(r.result),i=t.indexOf("base64,");ok(i<0?"":t.slice(i+7));};r.onerror=no;r.readAsDataURL(b);}); }
async function unggahBagian(segmen,no,blob){
  try{ const data=await blobKeBase64(blob); await apiUlang("rekaman",{token:SESI.token,segmen:segmen,no:no,data:data},6); }
  catch(e){ REK.gagal.push({segmen:segmen,no:no,blob:blob}); }
}
function mulaiRekam(opsi){
  opsi=opsi||{};
  if(!window.MediaRecorder||REK.rec) return;
  const video=opsi.kamera?(KAM.stream?KAM.stream.getVideoTracks():[]):(LAYAR.aktif?LAYAR.stream.getVideoTracks():(KAM.stream&&!SESI.wajibLayar?KAM.stream.getVideoTracks():[]));
  if(!video.length||!KAM.stream) return;
  const stream=new MediaStream([...video,...KAM.stream.getAudioTracks()]);
  let rec;
  try{ rec=new MediaRecorder(stream,{mimeType:MIME||undefined,videoBitsPerSecond:REKAMAN.bitrateVideo,audioBitsPerSecond:REKAMAN.bitrateAudio}); }
  catch(e){ return; }
  let segmen=opsi.segmen;
  if(!segmen){ REK.sub++; segmen=SESI.sesi+"-"+REK.sub; }
  let no=0;
  rec.ondataavailable=e=>{
    if(!e.data||!e.data.size) return;
    const n=++no, blob=e.data;
    REK.tertunda++; perbaruiChip(); perbaruiUnggah();
    REK.antrian=REK.antrian.then(()=>unggahBagian(segmen,n,blob)).finally(()=>{REK.tertunda--;perbaruiChip();perbaruiUnggah();});
  };
  rec.start(REKAMAN.potonganDetik*1000);
  REK.rec=rec; perbaruiChip();
}
function hentikanRekam(){
  const rec=REK.rec; REK.rec=null; perbaruiChip();
  if(!rec||rec.state==="inactive") return Promise.resolve();
  return new Promise(ok=>{ rec.addEventListener("stop",()=>setTimeout(ok,0),{once:true}); try{rec.stop();}catch(e){ok();} });
}
async function tungguUnggah(){ while(REK.tertunda>0) await REK.antrian; }
function perbaruiUnggah(){
  if(!selesai) return;
  $("resSent").innerHTML=REK.tertunda>0?`<span style="color:var(--muted)">Mengunggah rekaman… ${REK.tertunda} bagian tersisa. <b>Jangan tutup halaman ini.</b></span>`:"";
}

// ---------- pantauan pengawas ----------
async function kirimFrame(){
  if(selesai||!KAM.stream) return;
  try{
    const r=await api("frame",{token:SESI.token,kamera:foto($("camVideo"),320,.55),layar:LAYAR.aktif?foto($("layarVideo"),560,.45):"",info:PROCTOR.info});
    if(r.pesan){
      $("pesanTeks").textContent="📢 Pesan pengawas: "+r.pesan;
      $("pesanBox").classList.remove("hidden"); bunyi(660,.5);
    }
    if(TJ.aktif&&Array.isArray(r.pertanyaan)&&r.pertanyaan.length>TJ.list.length){ TJ.list=r.pertanyaan; tampilNomor(); }
    if(r.akhiri&&PROCTOR.running) akhiri("Presentasi diakhiri oleh pengawas.");
  }catch(e){}
}
$("pesanTutup").onclick=()=>$("pesanBox").classList.add("hidden");

// ---------- LANGKAH 3: mulai ----------
$("startBtn").onclick=async()=>{
  $("startBtn").disabled=true; delete $("startErr").dataset.auto;
  $("startErr").style.color="var(--muted)"; $("startErr").textContent="Memulai…";
  let r;
  try{ r=await api("mulai",{token:SESI.token,perangkat:ID_PERANGKAT,foto:foto($("camVideo"),320,.55)}); }
  catch(e){ $("startErr").style.color=""; $("startErr").textContent=e.message; $("startBtn").disabled=false; return; }
  SESI.sesi=r.sesi; akhirWaktu=Date.now()+r.sisa*1000; SESI.mulai=Date.now();
  PROCTOR.running=true;
  $("whoName").textContent=SESI.nama+"  ·  "+SESI.nim;
  $("whoJudul").textContent="Presentasi "+SESI.jenis+(SESI.judul?" · "+SESI.judul:"");
  $("slotCamStage").appendChild($("camBox"));
  $("slotLayarStage").appendChild($("layarBox"));
  $("camVideo").play().catch(()=>{}); $("layarVideo").play().catch(()=>{});
  $("start").classList.add("hidden"); $("stage").classList.remove("hidden");
  if(r.fase!=="tanya") mulaiRekam();
  setiap("jam",1000,jam); jam();
  setiap("frame",8000,kirimFrame); kirimFrame();
  perbaruiChip();
  if(r.fase==="tanya"){ mulaiTanya("Anda masuk kembali saat sesi tanya jawab berlangsung.",r); return; }
  bukaPip(true);
  if(r.sisa<=0) selesaiPresentasi("Waktu presentasi sudah habis.");
};

function jam(){
  const sisa=Math.max(0,Math.ceil((akhirWaktu-Date.now())/1000));
  const t=String(Math.floor(sisa/60)).padStart(2,"0")+":"+String(sisa%60).padStart(2,"0");
  $("timer").textContent=t; $("sisa").textContent=t;
  $("timer").classList.toggle("low",sisa<=60); $("sisa").classList.toggle("low",sisa<=120);
  if(pip) pip.document.title="Sisa "+t;
  if(sisa<=120&&sisa>0&&!peringatan2){ peringatan2=true; $("pesanTeks").textContent="⏱ Sisa waktu 2 menit. Bersiaplah menutup presentasi."; $("pesanBox").classList.remove("hidden"); bunyi(520,.5); }
  if(sisa<=0) selesaiPresentasi("Waktu presentasi habis.");
}

// ---------- jendela mengambang ----------
$("btnPip").onclick=()=>bukaPip(false);
async function bukaPip(diam){
  try{
    if("documentPictureInPicture" in window){
      if(pip){ pip.close(); return; }
      const w=await documentPictureInPicture.requestWindow({width:340,height:520});
      document.querySelectorAll("style,link[rel=stylesheet]").forEach(n=>w.document.head.appendChild(n.cloneNode(true)));
      w.document.body.className="pip hal-peserta";
      w.document.body.appendChild($("mini")); $("camVideo").play().catch(()=>{});
      pip=w; $("btnPip").textContent="🗗 Tutup Jendela Mengambang";
      w.addEventListener("pagehide",()=>{ (TJ.aktif?$("slotMiniTanya"):$("slotMini")).appendChild($("mini")); $("camVideo").play().catch(()=>{}); pip=null; $("btnPip").textContent="🗗 Jendela Mengambang"; });
    } else if(document.pictureInPictureEnabled&&!diam){
      if(document.pictureInPictureElement) await document.exitPictureInPicture(); else await $("camVideo").requestPictureInPicture();
    } else if(!diam){
      tampilPeringatan("Browser ini tidak mendukung jendela mengambang. Gunakan Chrome atau Edge terbaru.");
    }
  }catch(e){ if(!diam) tampilPeringatan("Jendela mengambang tidak dapat dibuka: "+e.message); }
}

// ---------- akhiri ----------
$("btnAkhiri").onclick=()=>showModal(SESI.tanyaJawab?"Selesai presentasi?":"Akhiri presentasi?",
  SESI.tanyaJawab?"Setelah ini sesi tanya jawab dimulai. Anda tidak bisa kembali ke presentasi.":"Rekaman akan disimpan dan token ini tidak bisa dipakai lagi.",[
  {t:"Batal",cls:"ghost",fn:hideModal},
  {t:"Ya, Selesai",cls:"",fn:()=>{hideModal();selesaiPresentasi("Anda menyelesaikan presentasi.");}}
]);
function selesaiPresentasi(alasan){
  if(SESI.tanyaJawab) mulaiTanya(alasan); else akhiri(alasan);
}

// ---------- tanya jawab ----------
async function mulaiTanya(alasan,data){
  if(TJ.aktif||selesai) return; TJ.aktif=true;
  henti("jam"); if(pip) pip.close();
  hentikanRekam();
  bunyi(660,.4);
  $("stage").classList.add("hidden"); $("tanya").classList.remove("hidden");
  $("slotMiniTanya").appendChild($("mini")); $("sisa").classList.add("hidden");
  $("camVideo").play().catch(()=>{});
  $("tjNama").textContent=SESI.nama+"  ·  "+SESI.nim;
  $("tjAtas").textContent="Tanya jawab "+SESI.jenis+(SESI.judul?" · "+SESI.judul:"");
  $("tjAlasan").textContent=alasan;
  PROCTOR.info.fase="tanya";
  setiap("frame",4000,kirimFrame);
  window.scrollTo(0,0);
  let r=data;
  while(!r){
    try{ r=await apiUlang("tanya_mulai",{token:SESI.token},2); }
    catch(e){ $("tjMulai").textContent="Gagal memuat pertanyaan — mencoba lagi…"; await tidur(4000); if(selesai) return; }
  }
  TJ.list=r.pertanyaan||[]; TJ.dijawab=r.dijawab||0; TJ.waktu=r.waktuJawab||SESI.waktuJawab;
  if(!TJ.list.length){ akhiri(alasan); return; }
  $("tjJumlah").textContent=TJ.list.length+" pertanyaan";
  $("tjWaktu").textContent=TJ.waktu+" detik";
  $("tjMulai").disabled=false;
  $("tjMulai").textContent=TJ.dijawab?"Lanjutkan ke pertanyaan "+(TJ.dijawab+1):"Mulai Menjawab";
  tampilNomor();
}
function tampilNomor(){
  const k=Math.min(TJ.dijawab+1,TJ.list.length);
  $("tjNomor").textContent="PERTANYAAN "+k+" DARI "+TJ.list.length;
  PROCTOR.info.no=k; PROCTOR.info.dari=TJ.list.length;
}
$("tjMulai").onclick=()=>{ $("tjIntro").classList.add("hidden"); $("tjSoal").classList.remove("hidden"); tanyaBerikut(); };
function tanyaBerikut(){
  if(selesai) return;
  const k=TJ.dijawab;
  if(k>=TJ.list.length){ akhiri("Presentasi dan tanya jawab selesai."); return; }
  tampilNomor();
  $("tjTeks").textContent=TJ.list[k];
  $("tjSelesai").disabled=true;
  $("tjBarBox").classList.remove("low"); $("tjBar").style.width="100%";
  let siap=3;
  $("tjStatus").textContent="Baca pertanyaannya. Rekaman dimulai dalam "+siap+"…";
  $("tjTimer").textContent=String(TJ.waktu)+"s";
  bunyi(520,.2);
  setiap("tj",1000,()=>{
    siap--;
    if(siap>0){ $("tjStatus").textContent="Baca pertanyaannya. Rekaman dimulai dalam "+siap+"…"; return; }
    henti("tj"); mulaiJawab(k);
  });
}
function mulaiJawab(k){
  TJ.menjawab=true; TJ.akhir=Date.now()+TJ.waktu*1000;
  mulaiRekam({kamera:true,segmen:SESI.sesi+"-"+(901+k)});
  $("tjStatus").innerHTML='<span class="rec"></span> Merekam jawaban — silakan menjawab sambil menghadap kamera';
  $("tjSelesai").disabled=false;
  bunyi(880,.15);
  const tik=()=>{
    const sisa=Math.max(0,Math.ceil((TJ.akhir-Date.now())/1000));
    $("tjTimer").textContent=sisa+"s";
    $("tjBar").style.width=(sisa/TJ.waktu*100)+"%";
    $("tjBarBox").classList.toggle("low",sisa<=10);
    if(sisa<=0) selesaiJawab();
  };
  tik(); setiap("tj",1000,tik);
}
function selesaiJawab(){
  if(!TJ.menjawab) return; TJ.menjawab=false;
  henti("tj"); $("tjSelesai").disabled=true;
  hentikanRekam();
  TJ.dijawab++;
  apiUlang("tanya_progres",{token:SESI.token,dijawab:TJ.dijawab},3).catch(()=>{});
  setTimeout(tanyaBerikut,800);
}
$("tjSelesai").onclick=selesaiJawab;
async function akhiri(alasan){
  if(selesai) return; selesai=true; PROCTOR.running=false;
  henti("jam"); henti("frame"); henti("deteksi"); henti("tj");
  if(pip) pip.close();
  $("stage").classList.add("hidden"); $("tanya").classList.add("hidden"); $("result").classList.remove("hidden");
  $("stJawab").textContent=TJ.list.length?TJ.dijawab+" / "+TJ.list.length:"–";
  $("resWho").textContent=SESI.nama+" · "+SESI.nim+" — "+alasan;
  $("stDurasi").textContent=Math.max(1,Math.round((Date.now()-SESI.mulai)/60000));
  $("stLanggar").textContent=PROCTOR.jumlah;
  window.scrollTo(0,0);
  await hentikanRekam(); perbaruiUnggah();
  await tungguUnggah();
  await kirimSelesai();
}
async function kirimSelesai(){
  if(REK.gagal.length){
    const daftar=REK.gagal.splice(0);
    for(const g of daftar) await unggahBagian(g.segmen,g.no,g.blob);
  }
  try{ await apiUlang("selesai",{token:SESI.token},5); }catch(e){}
  if(REK.gagal.length){
    $("scoreNum").textContent="⚠"; $("verdict").textContent="Sebagian rekaman belum terkirim";
    $("scorebox").className="scorebox fail";
    $("resSent").innerHTML=`<span style="color:var(--bad)">${REK.gagal.length} bagian rekaman gagal diunggah. Periksa internet, lalu klik Kirim ulang. Jangan tutup halaman ini.</span><br><button class="btn" id="kirimUlang" style="margin-top:8px">Kirim ulang</button>`;
    document.getElementById("kirimUlang").onclick=()=>{ $("resSent").textContent="Mengirim ulang…"; kirimSelesai(); };
    return;
  }
  [KAM.stream,LAYAR.stream].forEach(s=>s&&s.getTracks().forEach(t=>t.stop()));
  $("scoreNum").textContent="✓"; $("verdict").textContent="Rekaman Terkirim";
  $("scorebox").className="scorebox pass";
  $("resSent").innerHTML='<span style="color:var(--ok)">Rekaman presentasi tersimpan. Anda boleh menutup halaman ini.</span>';
}

function showModal(title,msg,btns){
  $("mTitle").textContent=title;$("mMsg").textContent=msg;
  const row=$("mRow");row.innerHTML="";
  btns.forEach(b=>{const el=document.createElement("button");el.className="btn "+b.cls;el.textContent=b.t;el.onclick=b.fn;row.appendChild(el);});
  $("modal").classList.remove("hidden");
}
function hideModal(){$("modal").classList.add("hidden");}

window.addEventListener("beforeunload",e=>{
  const perlu=(PROCTOR.running&&!selesai)||(selesai&&(REK.tertunda>0||REK.gagal.length>0));
  if(!perlu) return; e.preventDefault(); e.returnValue="";
});
if(!window.isSecureContext) $("tokenErr").textContent="Halaman harus dibuka lewat https:// agar kamera dan berbagi layar dapat digunakan.";

$("token").focus();

  return () => {
    try { ticker.terminate(); } catch (e) {}
    [KAM.stream, LAYAR.stream].forEach(s => s && s.getTracks().forEach(t => t.stop()));
  };
}
