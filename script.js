// ==========================================
// ⚠️ GANTI DENGAN URL APLIKASI WEB GOOGLE APPS SCRIPT-MU
// ==========================================
const API_URL = "https://script.google.com/macros/s/AKfycbyYT2tX1gQy2QFxjaaj1mkfrEoqoJgQ6lOshC_m-bJhutS18HUQjQj8XIHGCp2PJfxs3Q/exec";

// Mengambil elemen-elemen HTML yang dibutuhkan
const inputNomor = document.getElementById("inputNomor");
const btnCari = document.getElementById("btnCari");
const loading = document.getElementById("loading");
const boxHasil = document.getElementById("boxHasil");

// Event Listener saat tombol "Cek Hasil" diklik
btnCari.addEventListener("click", lakukanPencarian);

// Event Listener agar user bisa tekan tombol "Enter" di keyboard untuk mencari
inputNomor.addEventListener("keypress", function(e) {
    if (e.key === "Enter") {
        lakukanPencarian();
    }
});

// Fungsi utama untuk mengambil data dari API Google Sheets
async function lakukanPencarian() {
    const nomor = inputNomor.value.trim();

    // Validasi jika input kosong
    if (nomor === "") {
        alert("Silakan masukkan nomor pendaftaran terlebih dahulu!");
        return;
    }

    // Tampilkan loading spinner dan sembunyikan kotak hasil sebelumnya
    loading.classList.remove("d-none");
    boxHasil.classList.add("d-none");
    boxHasil.innerHTML = ""; // Kosongkan hasil lama

    try {
        // Mengambil data dari Google Apps Script secara asynchronous (Fetch API)
        const response = await fetch(`${API_URL}?no_pendaftaran=${encodeURIComponent(nomor)}`);
        const result = await response.json();

        // Sembunyikan loading setelah data diterima
        loading.classList.add("d-none");

        if (result.status === "success") {
            // Jika data ditemukan, panggil fungsi untuk menampilkan hasil
            tampilkanHasil(result.data);
        } else if (result.status === "not_found") {
            // Jika nomor tidak terdaftar
            boxHasil.innerHTML = `
                <div class="alert alert-warning border-0 shadow-sm rounded-4 p-4 fade-in">
                    <h5 class="fw-bold text-warning-emphasis">⚠️ Data Tidak Ditemukan</h5>
                    <p class="mb-0 text-muted">${result.message}</p>
                </div>
            `;
            boxHasil.classList.remove("d-none");
        } else {
            throw new Error(result.message);
        }

    } catch (error) {
        loading.classList.add("d-none");
        alert("Terjadi kesalahan sistem atau URL API salah. Silakan periksa kembali.");
        console.error("Error:", error);
    }
}

// Fungsi untuk menyusun tampilan Hasil Kelulusan secara dinamis
function tampilkanHasil(siswa) {
    let htmlContent = "";

    // MEMBEDAKAN TAMPILAN BERDASARKAN STATUS KELULUSAN
    if (siswa.status.toUpperCase() === "DITERIMA") {
        
        // 1. JALANKAN ANIMASI KEMBANG API (CONFETTI)
        jalankanKembangApi();

        // 2. STRUKTUR HTML UNTUK SISWA YANG DITERIMA (HIJAU)
        htmlContent = `
            <div class="card border-0 shadow rounded-4 p-4 mb-4 text-start bg-white fade-in border-start border-5 border-success">
                <div class="text-center mb-4">
                    <h1 class="display-4">🎉</h1>
                    <h3 class="fw-bold text-success">SELAMAT! ANDA NYATAKAN DITERIMA</h3>
                    <p class="text-muted">Pemetaan Calon Murid Kelas 1 SPMB SDN Drajidan</p>
                </div>
                <hr>
                <table class="table table-borderless fs-6">
                    <tr><td class="text-muted" width="35%">No. Pendaftaran</td><td class="fw-bold">: ${siswa.no_pendaftaran}</td></tr>
                    <tr><td class="text-muted">Nama Calon Murid</td><td class="fw-bold">: ${siswa.nama_siswa}</td></tr>
                    <tr><td class="text-muted">Jenis Kelamin</td><td>: ${siswa.jenis_kelamin}</td></tr>
                    <tr><td class="text-muted">Alamat</td><td>: ${siswa.alamat}</td></tr>
                </table>
                <hr>
                <div class="p-3 bg-success-subtle text-success-emphasis rounded-3">
                    <h6 class="fw-bold">📌 Informasi Daftar Ulang:</h6>
                    <p class="mb-0 small">${siswa.catatan || 'Silakan hubungi pihak sekolah untuk informasi daftar ulang.'}</p>
                </div>
            </div>
        `;

    } else {
        
        // 3. STRUKTUR HTML UNTUK SISWA YANG TIDAK DITERIMA (BIRU/ABU-ABU RAMAH)
        // Menyusun daftar sekolah rekomendasi dalam bentuk tombol link WA
        let listRekomendasi = "";
        if (siswa.rekomendasi && siswa.rekomendasi.length > 0) {
            siswa.rekomendasi.forEach(sekolah => {
                // Format teks pesan otomatis saat klik link WhatsApp
                const pesanWA = encodeURIComponent(`Halo Admin ${sekolah.nama_sekolah}, saya ingin bertanya mengenai pendaftaran murid baru di sekolah Bapak/Ibu. Apakah masih ada kuota untuk pendaftaran siswa baru?.`);
                const linkWA = `https://wa.me/${sekolah.no_wa_admin}?text=${pesanWA}`;

                listRekomendasi += `
                    <a href="${linkWA}" target="_blank" class="btn btn-whatsapp d-flex justify-content-between align-items-center p-3 mb-2 rounded-3 text-decoration-none shadow-sm">
                        <span>🏫 <strong>${sekolah.nama_sekolah}</strong></span>
                        <span class="badge bg-white text-success rounded-pill px-3 py-2">Hubungi Admin 💬</span>
                    </a>
                `;
            });
        } else {
            listRekomendasi = "<p class='text-muted small italic'>Belum ada rekomendasi sekolah alternatif saat ini.</p>";
        }

        htmlContent = `
            <div class="card border-0 shadow rounded-4 p-4 mb-4 text-start bg-white fade-in border-start border-5 border-secondary">
                <div class="text-center mb-4">
                    <h3 class="fw-bold text-secondary">Terima Kasih Telah Mendaftar</h3>
                    <p class="text-muted">Hasil Pemetaan Calon Murid Kelas 1  SPMB SDN Drajidan</p>
                </div>
                <hr>
                <table class="table table-borderless fs-6 mb-3">
                    <tr><td class="text-muted" width="35%">No. Pendaftaran</td><td class="fw-bold">: ${siswa.no_pendaftaran}</td></tr>
                    <tr><td class="text-muted">Nama Calon Murid</td><td class="fw-bold">: ${siswa.nama_siswa}</td></tr>
                    <tr><td class="text-muted">Status Seleksi</td><td class="text-danger fw-bold">: Belum Diterima</td></tr>
                </table>
                
                <blockquote class="blockquote bg-light p-3 rounded-3 fs-6 border-start border-3 border-warning text-muted">
                    "${siswa.catatan || 'Tetap semangat! Masih banyak jalan dan kesempatan emas menantimu di masa depan.'}"
                </blockquote>
                
                <hr class="my-4">
                
                <h5 class="fw-bold text-dark mb-3">📋 Rekomendasi Sekolah Alternatif</h5>
                <p class="text-muted small mb-3">Kamu bisa langsung klik nama sekolah di bawah ini untuk terhubung langsung dengan WhatsApp Admin sekolah tersebut:</p>
                <div class="wrapper-rekomendasi">
                    ${listRekomendasi}
                </div>
            </div>
        `;
    }

    // Masukkan konten HTML yang sudah dibuat ke dalam Box Hasil di halaman website
    boxHasil.innerHTML = htmlContent;
    boxHasil.classList.remove("d-none");
}

// Fungsi Pembantu untuk memicu efek kembang api durasi 2 detik
function jalankanKembangApi() {
    var duration = 2 * 1000;
    var end = Date.now() + duration;

    (function frame() {
        confetti({
            particleCount: 4,
            angle: 60,
            spread: 55,
            origin: { x: 0, y: 0.8 }
        });
        confetti({
            particleCount: 4,
            angle: 120,
            spread: 55,
            origin: { x: 1, y: 0.8 }
        });

        if (Date.now() < end) {
            requestAnimationFrame(frame);
        }
    }());
}