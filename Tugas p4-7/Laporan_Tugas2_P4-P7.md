# LAPORAN PRAKTIKUM TUGAS 2 (PERTEMUAN 4 – 7)
**Jalur A: PlayCanvas WebAR (Browser-Only)**

| Komponen | Keterangan |
| :--- | :--- |
| **Mata Kuliah / Prodi** | Augmented Reality Advanced (RKK-0601) / S1 Rekayasa Perangkat Lunak |
| **Dosen Pengampu** | Rosidin, S. Kom., M. Kom. (STMIK IKMI Cirebon) |
| **Cakupan Penugasan** | TUGAS PRAKTIKUM 2 (P4 Cloud, P5 IoT, P6 Cahaya/FPS, & P7 UX/Fallback) |
| **Ketentuan Jalur** | Jalur A (PlayCanvas WebAR) |
| **Referensi Dosen (GitHub)** | https://github.com/oci-cmd/ar-advanced-26/tree/tugas-2-p4-p7 |

---

## A. IDENTITAS MAHASISWA, PILIHAN JALUR, & TAUTAN WAJIB

| Komponen Identitas / Tautan | Isi Lengkap Mahasiswa *(Ganti Tanda Kurung)* |
| :--- | :--- |
| **Nama Lengkap / NIM / Kelas** | `[ISI NAMA LENGKAP]` / `[ISI NIM]` / `[RPL 5A atau 5B - 2024]` |
| **Jalur Praktikum yang Dipilih** | **( ✓ ) Jalur A: PlayCanvas WebAR** [keterbatasan laptop]<br>(   ) Jalur B: Unity 3D AR Foundation [support All Smartphone API 24+] |
| **Link Aplikasi Publik (PlayCanvas)** | `[https://playcanv.as/p/...]` *(Gunakan link Publish `playcanv.as`, bukan `launch.playcanvas.com`)* |
| **Link Repositori GitHub Pribadi** | `[https://github.com/<username>/AR_Lanjut_Tugas2_<NIM>]`<br>Status Undang `oci-cmd`: `[Sudah / Belum]` \| Uji Visibilitas: `[Public / Private]` |
| **Link Video Demo Uji (30–60 dtk)** | `[https://drive.google.com/...]` *(Wajib memperlihatkan HUD Nama/NIM & semua tombol berfungsi)* |
| **Spesifikasi Perangkat Uji** | `[Merk/Tipe HP atau Laptop: ... \| OS/Browser: ... \| Support WebXR/ARCore: Ya/Tidak \| Gyro: Ya/Tidak]` |

---

## B. BUKTI PENGUJIAN TERSTRUKTUR (OUTPUT SETARA UNITY & PLAYCANVAS)

| Aspek | Skenario Pengujian Wajib | Target Output Standar | Hasil Pengamatan Nyata Mahasiswa *(Isi Setelah Uji Coba)* |
| :--- | :--- | :--- | :--- |
| **1. Cloud (P4)** | Klik `Sync Cloud` saat endpoint online (Public) dan saat offline/Private. | **Online:** `SYNC #N (ms)` & data JSON terbaca.<br>**Offline/Private:** `OFFLINE CACHE` tanpa crash. | **Online:** `[SYNC #..., latensi ... ms, suhu JSON ... °C]`<br>**Offline:** `[Pesan Info = Offline Cache aktif - ...]` |
| **2. IoT (P5)** | Klik `P5: Ubah Suhu IoT` (siklus 3 tahap). | Hijau `AMAN (26.5°C, 58%)` → Oranye `SIAGA (33.8°C, 67%)` → Merah `DARURAT (41.2°C, 74%)`. | `[Catat suhu, kelembapan, & warna tiap tahap yang tampil pada kubus & HUD]`<br>**Perbedaan simulator lokal vs sensor fisik ESP32/DHT22 + Cloud:** Simulator lokal mengubah state langsung di memori browser untuk pengujian instan alarm visual tanpa menimpa server, sedangkan ESP32/DHT22 membaca kondisi lingkungan nyata lalu mengirim data ke Cloud JSON/API secara berkala. |
| **3. Cahaya & FPS (P6)** | Klik `Uji Cahaya Redup` bolak-balik sambil mengamati FPS & permukaan. | `TERANG (1.30)` ↔ `REDUP (0.35)`, FPS Min ter-reset, kubus meredup jelas. | **TERANG:** `[FPS ... (Min ...)]` \| **REDUP:** `[FPS ... (Min ...)]`<br>**Catatan kestabilan di alas polos/bermotif:** `[Catat hasil uji pelacakan/tampilan di permukaan polos vs bermotif]` |
| **4. Skala UX (P7)** | Klik `P7: Skala TERKUNCI` ↔ `P7: Skala BEBAS` & `P7: Uji +Skala`. | `TERKUNCI 1:1 = 0.25 m` (ditolak saat diperbesar) vs `BEBAS = 0.36 m`. | `[Apakah skala berubah 0.25 m ↔ 0.36 m dan ditolak saat terkunci?]`<br>**Contoh kasus industri vs edukasi:** Pada kasus industri (misalnya penempatan furnitur/mesin lab), skala wajib dikunci 1:1 (0.25 m) agar ukuran nyata akurat terhadap ruangan. Pada kasus edukasi (misalnya anatomi/poster), skala bebas (0.36 m) memudahkan pengguna memperbesar detail objek. |
| **5. Reset & Fallback (P7)** | Klik `Reset Posisi Kubus` dan `P7: Mode 3D Orbit`. | **Reset:** kubus kembali tepat `1.2 m` di depan kamera.<br>**Orbit (PC):** kamera mati & alas meja muncul. | **Hasil Reset 1.2 m:** `[Apakah kubus kembali ke koordinat z ≈ -1.2 m di depan kamera?]`<br>**Mode 3D Orbit:** `[Apakah aliran kamera WebRTC mati bersih (indikator kamera mati) dan Plane alas meja muncul?]` |

---

## C. DOKUMENTASI SCREENSHOT ASLI (WAJIB 6 SLOT BUKTI)

| 1. Editor (PlayCanvas + Script) | 2. Uji Cloud (SYNC # Online / Offline) |
| :--- | :--- |
| *[TEMPEL GAMBAR 1]*<br>Tampilkan Hierarchy, Scene/Viewport, dan Inspector 4 Script terpasang pada Entity `Camera` dengan Nama/NIM Anda. | *[TEMPEL GAMBAR 2]*<br>Tampilkan HUD menunjukkan `SYNC #N (ms)` dari JSON publik dan/atau status `OFFLINE CACHE`. |
| **3. Uji IoT (SIAGA / DARURAT Merah)** | **4. Uji Cahaya (TERANG vs REDUP)** |
| *[TEMPEL GAMBAR 3]*<br>Tampilkan kubus berubah warna ORANYE (`33.8°C`) atau MERAH (`41.2°C`) beserta HUD suhu/kelembapan. | *[TEMPEL GAMBAR 4]*<br>Tampilkan perbedaan kubus saat mode Cahaya REDUP (`0.35`) vs TERANG (`1.30`) & angka FPS Min. |
| **5. Skala (0.25 vs 0.36 m) / Reset / Orbit** | **6. GitHub Repo & Kolaborator `oci-cmd`** |
| *[TEMPEL GAMBAR 5]*<br>Tampilkan bukti ukuran kubus BEBAS `0.36 m`, Reset `1.2 m`, atau Mode 3D Orbit aktif (kamera mati). | *[TEMPEL GAMBAR 6]*<br>Tampilkan daftar file di repo GitHub Anda dan menu Collaborators memuat `oci-cmd` (jika Private). |

---

## D. LAMPIRAN KODE SUMBER (JALUR A: PLAYCANVAS WEBAR)

Seluruh kode sumber berikut telah disimpan pada folder `Assets/scripts/` dan root proyek untuk di-backup ke repositori GitHub:

1. `Assets/scripts/ar_tugas2_playcanvas.js` (Pengendali Utama P4–P7, WebRTC Fallback, Cloud Sync & Offline Cache, Reset 1.2 m, & 4 Baris HUD)
2. `Assets/scripts/p5_iotTelemetry.js` (Simulator Telemetri IoT Lokal: `AMAN` → `SIAGA` → `DARURAT`)
3. `Assets/scripts/p6_cvExperimentHud.js` (Uji Cahaya Dinamis `1.30` ↔ `0.35` & FPS Min Diagnostik)
4. `Assets/scripts/p7_uxFallbackController.js` (Ergonomi Thumb Zone, Kunci Skala 1:1 `0.25 m` vs `0.36 m`, & Mode 3D Orbit Fallback)
5. `cloud_status.json` (Skema 8 Field Identik Unity 3D)

*(Saat menyusun PDF akhir di Word/Google Docs dari `Template Laporan Praktikum 4 - 7.docx`, salin isi kelima file tersebut ke Bagian D setelah mengganti `[ISI NAMA LENGKAP]` dan `[ISI NIM]` dengan data Anda sendiri.)*

---

## E. PERNYATAAN KEASLIAN KARYA

Saya menyatakan dengan jujur bahwa aplikasi, repositori GitHub, video demo, tangkapan layar, serta laporan Tugas 2 (P4–P7) ini adalah hasil pengerjaan mandiri dan siap mempertanggungjawabkannya saat evaluasi kelas.

Cirebon, `[Tanggal Pengumpulan]` 2026/2027

( .................................................. )  
NIM: `[ISI NIM ANDA]`
