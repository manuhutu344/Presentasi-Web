/* Penghubung ke "database": Google Apps Script yang mengelola Google Sheet & Drive.
   Alamat Apps Script dan kode rahasianya hanya ada di server (variabel lingkungan),
   tidak pernah terlihat oleh peserta. */
export const dynamic = "force-dynamic";
export const maxDuration = 60;          // berjaga-jaga bila Google Drive lambat menyimpan rekaman

const balas = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export async function POST(req) {
  const url = process.env.GAS_URL;
  if (!url) return balas({ ok: false, error: "GAS_URL belum diatur di server (lihat README)." });
  let data;
  try { data = await req.json(); } catch { return balas({ ok: false, error: "Data tidak valid" }, 400); }
  if (!data || typeof data !== "object" || typeof data.aksi !== "string") return balas({ ok: false, error: "Aksi tidak valid" }, 400);
  data.rahasia = process.env.GAS_SECRET || "";
  try {
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(data),
      redirect: "follow",
      cache: "no-store"
    });
    const teks = await r.text();
    if (!teks.trim().startsWith("{")) return balas({ ok: false, error: "Apps Script tidak menjawab dengan benar (periksa GAS_URL & izin akses deployment)." });
    return new Response(teks, { headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  } catch (e) {
    return balas({ ok: false, error: "Tidak dapat menghubungi Apps Script: " + (e && e.message) });
  }
}
