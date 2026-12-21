/* Pengaturan sisi peserta: kepekaan deteksi dan ukuran rekaman.
   (Durasi dan tanya jawab diatur dari halaman admin.) */

// Kepekaan deteksi kecurangan (boleh diubah)
export const DETEKSI = {
  skorOrang: 0.5,        // keyakinan minimum objek "orang"
  skorHP: 0.4,           // keyakinan minimum objek "HP"
  batasBanyakOrang: 3,   // pemeriksaan berturut-turut (±1 detik sekali) sebelum dicatat
  batasHP: 2,
  detikTidakTerlihat: 10, // peserta tidak ada di depan kamera selama 10 detik → dicatat
  ambangTunduk: 0.15,    // seberapa jauh kepala turun dari posisi normal sebelum dianggap menunduk (lebih kecil = lebih peka)
  batasTunduk: 3,        // menunduk ±3 detik baru dicatat
  jedaLapor: 20000       // pelanggaran yang sama dicatat lagi paling cepat tiap 20 detik
};

// Rekaman presentasi: dikirim ke Google Drive per bagian lewat Apps Script
export const REKAMAN = {
  potonganDetik: 30,     // ukuran satu bagian rekaman
  bitrateVideo: 300000,  // ±300 kbps, cukup untuk slide
  bitrateAudio: 48000
};
