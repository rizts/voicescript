# Manual Testing Scenarios — VoiceScript

Dokumen ini berisi rangkaian skenario untuk menguji fungsionalitas aplikasi VoiceScript secara manual dari hulu ke hilir.

---

## 1. Skenario Utama (Happy Path)
Tujuan: Memastikan alur dasar aplikasi berjalan normal.

| Step | Aksi | Hasil yang Diharapkan |
| :--- | :--- | :--- |
| 1 | Buka Dashboard | Data statistik (Total, New, Active, Completed) tampil benar. |
| 2 | Klik "Create New Job" | Form registrasi muncul. |
| 3 | Isi data (Case: "Sengketa Lahan", 30 min, Physical Jakarta) | Redirect ke halaman detail Job yang baru dibuat. |
| 4 | Klik "Assign Reporter" | Status berubah ke **ASSIGNED**, muncul nama reporter dan catatan "same_city". |
| 5 | Klik "Start AI Transcription" | Loader muncul, status berubah ke **TRANSCRIBED** setelah 1-2 detik. |
| 6 | Klik Tab "Transcript & AI" | Teks transkrip sidang mock tampil dengan detail yang sesuai. |
| 7 | Klik "AI Summary" | Muncul ringkasan sidang di atas teks transkrip. |
| 8 | Pilih Editor dari dropdown (di tab Details) | Editor berhasil ditugaskan ke Job tersebut. |
| 9 | Klik "Mark as Reviewed" | Status berubah menjadi **REVIEWED**. |
| 10 | Klik "Complete Job" | Status menjadi **COMPLETED**. |
| 11 | Cek Tab "Payment Summary" | Muncul rincian biaya: (Reporter 30m x Rate) + (Editor Fee). |

---

## 2. Skenario Edge Case & Validasi

- **Status Transition Barrier**: Coba ubah status secara manual lewat API (jika bisa) atau cek tombol UI. Tombol "Complete" tidak boleh muncul sebelum status "REVIEWED".
- **Geolocation Matching**: Buat Job Physical di "Surabaya". Pastikan sistem mendahulukan reporter Surabaya. Jika tidak ada yang available, pastikan statusnya "remote_fallback".
- **Input Validation**: Coba buat Job dengan durasi 0 atau tanpa nama case. Pastikan ada alert error.

---

## 3. Pembuatan Sampel Audio Sidang (Source Testing)

Karena aplikasi ini di masa depan akan menerima file audio asli, Anda membutuhkan sampel audio bertema hukum/sidang. Berikut cara menghasilkannya menggunakan AI:

### A. AI Text-to-Speech (TTS) — Rekomendasi Utama
Gunakan script percakapan dan ubah menjadi audio dengan karakter suara yang berbeda untuk Hakim, Pengacara, dan Saksi.

**Tools:**
1. **ElevenLabs (Terbaik)**: Mendukung multiple voices yang sangat natural.
2. **OpenAI TTS**: API yang murah dan berkualitas tinggi.
3. **Microsoft Azure Speech Studio**: Punya fitur personifikasi suara yang sangat baik.

### B. Alur Pembuatan (Multi-Voice Audio)
1. **TTS Single Voice**: Generate audio untuk tiap baris dialog secara terpisah.
2. **Merging**: Gabungkan menggunakan tools seperti Audacity.

### C. Resource Publik
Cari di YouTube dengan kata kunci "Mock trial audio sample".