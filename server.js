require('dotenv').config();
const express = require('express');
const sql = require('mssql');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

const config = {
    server: process.env.DB_SERVER,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

// ==========================================
// KONEKSI DATABASE (Global Pool)
// ==========================================
const poolPromise = sql.connect(config);

poolPromise
    .then(pool => {
        console.log(`Hore! Sukses terhubung ke database: ${pool.config.database} 🎉`);
        console.log("Pool siap!");
    }).catch(err => {
        console.error("Waduh, Gagal konek ke database: ", err.message);
    });

// ==========================================
// RUTE HALAMAN UTAMA (LANDING PAGE)
// ==========================================

// Ketika user membuka http://localhost:3000/ atau Linknya
app.get('/', (req, res) => {
    // Arahkan server untuk mengirim file landingPage.html
    res.sendFile(path.join(__dirname, 'public', 'landingPage.html'));
});

// Endpoint: Mengambil daftar mata pelajaran untuk form dropdown
app.get('/api/mapel', async (req, res) => {
    try {
        // 1. Tunggu koneksi database (pool) siap digunakan
        const pool = await poolPromise;

        // 2. Baca isi file query SQL dari folder 'queries'
        const queryMapel = fs.readFileSync(path.join(__dirname, 'queries', 'cekMapel.sql'), 'utf8');

        // 3. Eksekusi query tersebut ke Azure SQL
        const result = await pool.request().query(queryMapel);

        // 4. Kirim hasil baris data (recordset) ke Frontend dalam format JSON
        res.json(result.recordset);

    } catch (err) {
        console.error("Gagal mengambil data mapel:", err);
        // Jika gagal, kirim status 500 (Internal Server Error) dan pesan errornya
        res.status(500).json({ success: false, message: err.message });
    }
});

// ==========================================
// 1. BLOK AUTENTIKASI (Register & Login)
// ==========================================

// ENDPOINT: REGISTRASI GURU
app.post('/auth/register/guru', async (req, res) => {
    try {
        const pool = await poolPromise;
        const { Nama, NIP, email, passwordEmail, NoTelp, Alamat } = req.body;

        // 1. VALIDASI DASAR & FORMAT
        if (!Nama || !NIP || !email || !passwordEmail || !Alamat || !NoTelp) {
            return res.status(400).json({ success: false, message: "Semua field wajib diisi." });
        }
        if (passwordEmail.length < 6) {
            return res.status(400).json({ success: false, message: "Password minimal harus 6 karakter." });
        }
        
        // Pengecekan panjang nomor telepon (10-15 karakter) dan format angka
        const phoneRegex = /^[0-9\+\-\s]+$/;
        if (!phoneRegex.test(NoTelp) || NoTelp.length < 10 || NoTelp.length > 15) {
            return res.status(400).json({ success: false, message: "Format nomor telepon tidak valid. Gunakan 10-15 digit angka." });
        }

        // 2. CEK EMAIL (Di tabel Guru DAN Murid)
        const checkEmailQuery = fs.readFileSync(path.join(__dirname, 'queries', 'checkEmailExists.sql'), 'utf8');
        const emailResult = await pool.request()
            .input('email', sql.VarChar(100), email)
            .query(checkEmailQuery);
        
        if (emailResult.recordset.length > 0) {
            return res.status(400).json({ success: false, message: "Email sudah terdaftar. Silakan gunakan email lain." });
        }

        // 3. CEK NOMOR TELEPON (Di tabel Guru DAN Murid)
        const checkPhoneQuery = fs.readFileSync(path.join(__dirname, 'queries', 'checkPhoneExists.sql'), 'utf8');
        const phoneResult = await pool.request()
            .input('NoTelp', sql.VarChar(20), NoTelp)
            .query(checkPhoneQuery);

        if (phoneResult.recordset.length > 0) {
            return res.status(400).json({ success: false, message: "Nomor telepon sudah terdaftar. Silakan gunakan nomor lain." });
        }

        // 4. CEK NIP (Hanya di tabel Guru)
        const checkNipQuery = fs.readFileSync(path.join(__dirname, 'queries', 'checkNIPExists.sql'), 'utf8');
        const nipResult = await pool.request()
            .input('NIP', sql.VarChar(25), NIP)
            .query(checkNipQuery);

        if (nipResult.recordset.length > 0) {
            return res.status(400).json({ success: false, message: "NIP sudah terdaftar. Silakan periksa kembali NIP yang Anda masukkan." });
        }

        // 5. CEK PASSWORD (Apakah sudah pernah dipakai user lain?)
        const checkPassQuery = fs.readFileSync(path.join(__dirname, 'queries', 'checkPasswordExists.sql'), 'utf8');
        const passResult = await pool.request()
            .input('password', sql.VarChar(255), passwordEmail)
            .query(checkPassQuery);

        if (passResult.recordset.length > 0) {
            return res.status(400).json({ success: false, message: "Password terlalu umum atau sudah digunakan. Gunakan password yang unik." });
        }

        // 6. JIKA LOLOS SEMUA, INSERT KE DATABASE
        const queryRegister = fs.readFileSync(path.join(__dirname, 'queries', 'registerGuru.sql'), 'utf8');
        const result = await pool.request()
            .input('Nama', sql.VarChar(50), Nama)
            .input('NIP', sql.VarChar(25), NIP)
            .input('email', sql.VarChar(100), email)
            .input('passwordEmail', sql.VarChar(255), passwordEmail) 
            .input('NoTelp', sql.VarChar(20), NoTelp)
            .input('Alamat', sql.VarChar(sql.MAX), Alamat)
            .query(queryRegister);

        const idBaru = result.recordset[0].idGuruBaru;

        // Kirim ID tersebut kembali ke frontend di dalam objek 'data'
        res.json({ 
            success: true, 
            message: "Pendaftaran berhasil!",
            redirect: "homeGuru.html", // URL redirect kamu
            data: {
                idGuru: idBaru,
                Nama: Nama
            }
        });

        console.log(`[SUKSES] Akun Guru baru terdaftar: ${Nama}`);

    } catch (err) {
        console.error("Gagal mendaftar Guru:", err);
        res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// ENDPOINT: REGISTRASI MURID
app.post('/auth/register/murid', async (req, res) => {
    try {
        const pool = await poolPromise;
        const { Nama, NISN, email, passwordEmail, NoTelp, Alamat } = req.body;

        // 1. VALIDASI DASAR & FORMAT
        if (!Nama || !NISN || !email || !passwordEmail || !Alamat || !NoTelp) {
            return res.status(400).json({ success: false, message: "Semua field wajib diisi." });
        }
        if (passwordEmail.length < 6) {
            return res.status(400).json({ success: false, message: "Password minimal harus 6 karakter." });
        }
        
        // Pengecekan panjang nomor telepon (10-15 karakter) dan format angka
        const phoneRegex = /^[0-9\+\-\s]+$/;
        if (!phoneRegex.test(NoTelp) || NoTelp.length < 10 || NoTelp.length > 15) {
            return res.status(400).json({ success: false, message: "Format nomor telepon tidak valid. Gunakan 10-15 digit angka." });
        }

        // 2. CEK EMAIL (Di tabel Guru DAN Murid)
        const checkEmailQuery = fs.readFileSync(path.join(__dirname, 'queries', 'checkEmailExists.sql'), 'utf8');
        const emailResult = await pool.request()
            .input('email', sql.VarChar(100), email)
            .query(checkEmailQuery);
        
        if (emailResult.recordset.length > 0) {
            return res.status(400).json({ success: false, message: "Email sudah terdaftar. Silakan gunakan email lain." });
        }

        // 3. CEK NOMOR TELEPON (Di tabel Guru DAN Murid)
        const checkPhoneQuery = fs.readFileSync(path.join(__dirname, 'queries', 'checkPhoneExists.sql'), 'utf8');
        const phoneResult = await pool.request()
            .input('NoTelp', sql.VarChar(20), NoTelp)
            .query(checkPhoneQuery);

        if (phoneResult.recordset.length > 0) {
            return res.status(400).json({ success: false, message: "Nomor telepon sudah terdaftar. Silakan gunakan nomor lain." });
        }

        // 4. CEK NISN (Hanya di tabel Murid)
        const checkNisnQuery = fs.readFileSync(path.join(__dirname, 'queries', 'checkNISNExists.sql'), 'utf8');
        const nisnResult = await pool.request()
            .input('NISN', sql.VarChar(10), NISN)
            .query(checkNisnQuery);

        if (nisnResult.recordset.length > 0) {
            return res.status(400).json({ success: false, message: "NISN sudah terdaftar. Silakan periksa kembali NISN yang kamu masukkan." });
        }

        // 5. CEK PASSWORD (Apakah sudah pernah dipakai user lain?)
        const checkPassQuery = fs.readFileSync(path.join(__dirname, 'queries', 'checkPasswordExists.sql'), 'utf8');
        const passResult = await pool.request()
            .input('password', sql.VarChar(255), passwordEmail)
            .query(checkPassQuery);

        if (passResult.recordset.length > 0) {
            return res.status(400).json({ success: false, message: "Password terlalu umum atau sudah digunakan. Gunakan password yang unik." });
        }

        // 6. JIKA LOLOS SEMUA, INSERT KE DATABASE
        const queryRegister = fs.readFileSync(path.join(__dirname, 'queries', 'registerMurid.sql'), 'utf8');
        const result = await pool.request()
            .input('Nama', sql.VarChar(50), Nama)
            .input('NISN', sql.VarChar(10), NISN)
            .input('email', sql.VarChar(100), email)
            .input('passwordEmail', sql.VarChar(255), passwordEmail) 
            .input('NoTelp', sql.VarChar(20), NoTelp)
            .input('Alamat', sql.VarChar(sql.MAX), Alamat)
            .query(queryRegister);

        const idBaru = result.recordset[0].idMuridBaru;

        // Kirim ID tersebut kembali ke frontend di dalam objek 'data'
        res.json({ 
            success: true, 
            message: "Pendaftaran berhasil!",
            // ganti ini
            redirect: "homeMurid.html", // URL redirect kamu
            data: {
                idMurid: idBaru,
                Nama: Nama
            }
        });

        console.log(`[SUKSES] Akun Murid baru terdaftar: ${Nama}`);

    } catch (err) {
        console.error("Gagal mendaftar Murid:", err);
        res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// ENDPOINT: SMART LOGIN (GURU & MURID)
app.post('/auth/login', async (req, res) => {
    try {
        const pool = await poolPromise;
        const { email, passwordEmail } = req.body;

        // 1. Validasi Input Kosong
        if (!email || !passwordEmail) {
            return res.status(400).json({ success: false, message: "Email dan password wajib diisi." });
        }

        // 2. Eksekusi Query Smart Login
        const sqlLogin = fs.readFileSync(path.join(__dirname, 'queries', 'getUserForLogin.sql'), 'utf8');
        const loginResult = await pool.request()
            .input('email', sql.VarChar(100), email)
            .query(sqlLogin);

        const users = loginResult.recordset;

        // 3. Cek Apakah Email Ditemukan
        if (users.length === 0) {
            return res.status(401).json({ success: false, message: "Email tidak ditemukan di sistem." });
        }

        const user = users[0]; // Ambil data user yang cocok

        // 4. Verifikasi Password
        if (user.passwordEmail !== passwordEmail) {
            return res.status(401).json({ success: false, message: "Password yang Anda masukkan salah." });
        }

        // 5. Tentukan Halaman Tujuan (Redirect) Berdasarkan Role
        let redirectUrl = '';
        if (user.Role === 'guru') {
            redirectUrl = '/homeGuru.html';
        } else if (user.Role === 'murid') {
            // ganti ini nanti
            redirectUrl = '/homeMurid.html'; // Sesuaikan dengan nama file dashboard murid kamu
        }

        // 6. Kirim Respons Sukses ke Frontend
        console.log(`[LOGIN SUKSES] ${user.Nama} masuk sebagai ${user.Role}`);
        res.json({
            success: true,
            redirect: redirectUrl,
            userData: {
                idUser: user.idUser,
                Nama: user.Nama,
                Role: user.Role
            }
        });

    } catch (err) {
        console.error("Gagal melakukan proses login:", err);
        res.status(500).json({ success: false, message: "Terjadi kesalahan pada server database." });
    }
});


// ==========================================
// 2. BLOK GURU (Dashboard & Jadwal)
// ==========================================

// ENDPOINT: AMBIL JADWAL GURU
app.get('/api/jadwal/guru', async (req, res) => {
    try {
        const pool = await poolPromise;
        
        // Ambil ID Guru dari query URL (contoh: /api/jadwal/guru?idGuru=1)
        const idGuru = req.query.idGuru; 

        if (!idGuru) {
            return res.status(400).json({ success: false, message: "ID Guru tidak ditemukan" });
        }

        const sqlGetJadwal = fs.readFileSync(path.join(__dirname, 'queries', 'getJadwalGuru.sql'), 'utf8');
        const result = await pool.request()
            .input('idGuru', sql.Int, idGuru) // Pastikan tipe data sesuai (misal sql.Int atau sql.VarChar)
            .query(sqlGetJadwal);

        // Kirim semua data jadwal (baik yang aktif maupun menunggu) ke frontend
        res.json({ success: true, data: result.recordset });

    } catch (err) {
        console.error("Error fetching jadwal:", err);
        res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// ENDPOINT: SIMPAN JADWAL (AUTO-CHUNKING)
app.post('/api/jadwal/guru', async (req, res) => {
    try {
        const pool = await poolPromise;
        
        // Menangkap objek payload dari frontend (termasuk array 'slots')
        const { idGuru, idMapel, Jenjang, Hari, slots } = req.body;

        // Validasi dasar
        if (!idGuru || !idMapel || !Jenjang || !Hari || !slots || slots.length === 0) {
            return res.status(400).json({ success: false, message: "Data tidak lengkap atau slot waktu tidak valid." });
        }

        const sqlInsert = fs.readFileSync(path.join(__dirname, 'queries', 'insertJadwal.sql'), 'utf8');

        // Looping untuk memecah slot waktu
        for (const slot of slots) {
            await pool.request()
                .input('idGuru', sql.Int, parseInt(idGuru)) 
                .input('idMapel', sql.Int, parseInt(idMapel))
                .input('Jenjang', sql.VarChar(3), Jenjang)
                .input('Hari', sql.VarChar(7), Hari)
                .input('Jam_Mulai', sql.VarChar(8), `${slot.start}:00`) // Berubah jadi "08:00:00"
                .input('Jam_Akhir', sql.VarChar(8), `${slot.end}:00`)   // Berubah jadi "10:00:00"
                .query(sqlInsert);
        }

        console.log(`[SUKSES] Guru ID ${idGuru} menambahkan ${slots.length} blok jadwal.`);
        res.json({ success: true, message: "Jadwal berhasil disimpan!" });

    } catch (err) {
        console.error("Gagal menyimpan jadwal:", err);
        res.status(500).json({ success: false, message: "Terjadi kesalahan pada server database." });
    }
});

// ENDPOINT: HAPUS JADWAL 
app.delete('/api/jadwal/guru/:id', async (req, res) => {
    try {
        const pool = await poolPromise;
        const idKetersediaanGuru = req.params.id; // Menangkap ID dari URL (contoh: /api/jadwal/guru/5)

        const sqlDelete = fs.readFileSync(path.join(__dirname, 'queries', 'deleteJadwal.sql'), 'utf8');
        
        await pool.request()
            .input('idKetersediaanGuru', sql.Int, idKetersediaanGuru)
            .query(sqlDelete);

        console.log(`[SUKSES] Jadwal ketersediaan ID ${idKetersediaanGuru} dihapus.`);
        res.json({ success: true, message: "Jadwal berhasil dihapus." });

    } catch (err) {
        console.error("Gagal menghapus jadwal:", err);
        res.status(500).json({ success: false, message: "Gagal menghapus jadwal dari sistem." });
    }
});

// ENDPOINT: AMBIL DAFTAR MURID DARI GURU YBS
app.get('/api/guru/murid', async (req, res) => {
    try {
        const pool = await poolPromise;
        const idGuru = req.query.idGuru;

        if (!idGuru) {
            return res.status(400).json({ success: false, message: "ID Guru tidak valid." });
        }

        const sqlGetMurid = fs.readFileSync(path.join(__dirname, 'queries', 'getMuridGuru.sql'), 'utf8');
        const result = await pool.request()
            .input('idGuru', sql.Int, parseInt(idGuru))
            .query(sqlGetMurid);

        res.json({ success: true, data: result.recordset });
    } catch (err) {
        console.error("Gagal mengambil data murid:", err);
        res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// ENDPOINT: AMBIL JADWAL REKAN GURU
app.get('/api/jadwal/rekan', async (req, res) => {
    try {
        const pool = await poolPromise;
        const idGuru = req.query.idGuru;

        if (!idGuru) {
            return res.status(400).json({ success: false, message: "ID Guru tidak valid." });
        }

        // 🔍 SEBELUMNYA: 'getRekanJadwal.sql' -> UBAH JADI 'getRekan.sql'
        const sqlGetRekan = fs.readFileSync(path.join(__dirname, 'queries', 'getRekan.sql'), 'utf8');
        
        const result = await pool.request()
            .input('idGuru', sql.Int, parseInt(idGuru))
            .query(sqlGetRekan);

        res.json({ success: true, data: result.recordset });
    } catch (err) {
        console.error("Gagal mengambil jadwal rekan guru:", err);
        res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});


// ==========================================
// 3. BLOK MURID (Pencarian & Booking)
// ==========================================

// ENDPOINT: MURID CARI GURU (TAMPILKAN JADWAL TERSEDIA)
app.get('/api/murid/cari-guru', async (req, res) => {
    try {
        const pool = await poolPromise;
        
        // Baca query dari file getCariGuru.sql
        const sqlCariGuru = fs.readFileSync(path.join(__dirname, 'queries', 'getCariGuru.sql'), 'utf8');
        
        // Eksekusi query
        const result = await pool.request().query(sqlCariGuru);
        
        // Kirim hasil ke frontend
        res.json({ success: true, data: result.recordset });

    } catch (err) {
        console.error("Gagal mengambil daftar ketersediaan guru:", err);
        res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// Endpoint Booking Les (Transaksi)
app.post('/api/murid/booking', async (req, res) => {
    const { idMurid, idKetersediaanGuru, Tanggal_Awal_Kursus, Tanggal_Akhir_Kursus } = req.body;

    // 🚨 TAMBAHKAN BARIS INI UNTUK MELIHAT DATA ASLI DARI BROWSER
    console.log(`[CCTV Pendaftaran] idMurid: ${idMurid} | idJadwal: ${idKetersediaanGuru}`);

    const pool = await poolPromise;
    const transaction = new sql.Transaction(pool);

    try {
        await transaction.begin();

        // 1. Ambil Query dari file SQL
        const sqlKursus = fs.readFileSync(path.join(__dirname, 'queries', 'insertKursus.sql'), 'utf8');
        const sqlMendaftar = fs.readFileSync(path.join(__dirname, 'queries', 'insertMendaftar.sql'), 'utf8');

        // 2. Insert Kursus
        const resultKursus = await new sql.Request(transaction)
            .input('Awal', sql.Date, Tanggal_Awal_Kursus)
            .input('Akhir', sql.Date, Tanggal_Akhir_Kursus)
            .query(sqlKursus);

        const idBaru = resultKursus.recordset[0].idKursus;

        // 3. Insert Mendaftar
        await new sql.Request(transaction)
            .input('idMurid', sql.Int, idMurid)
            .input('idKursus', sql.Int, idBaru)
            .input('idKetersediaanGuru', sql.Int, idKetersediaanGuru)
            .query(sqlMendaftar);

        await transaction.commit();
        res.json({ success: true, message: "Berhasil daftar les!" });

    } catch (err) {
        await transaction.rollback();
        console.error("Gagal Booking:", err);
        res.status(500).json({ success: false, message: "Terjadi kesalahan sistem." });
    }
});

// ENDPOINT: MURID MELIHAT JADWAL LES
app.get('/api/murid/jadwal-les', async (req, res) => {
    try {
        const pool = await poolPromise;
        const idMurid = req.query.idMurid;

        // 1. Validasi ID Murid
        if (!idMurid) {
            return res.status(400).json({ success: false, message: "ID Murid tidak valid atau tidak ditemukan." });
        }

        // 2. Baca file SQL
        const sqlGetJadwalMurid = fs.readFileSync(path.join(__dirname, 'queries', 'getJadwalMurid.sql'), 'utf8');
        
        // 3. Eksekusi ke Database
        const result = await pool.request()
            .input('idMurid', sql.Int, parseInt(idMurid))
            .query(sqlGetJadwalMurid);

        // 4. Kirim hasil kembali ke Frontend
        res.json({ success: true, data: result.recordset });

    } catch (err) {
        console.error("Gagal mengambil jadwal les murid:", err);
        res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// ==========================================
// ENDPOINT: MURID BATALKAN KELAS (DELETE)
// ==========================================
app.delete('/api/murid/jadwal-les', async (req, res) => {
    // Menangkap data dari fetch body di frontend
    const { idMurid, idKursus, idKetersediaanGuru } = req.body;

    if (!idMurid || !idKursus) {
        return res.status(400).json({ success: false, message: "Data pembatalan tidak lengkap." });
    }

    const pool = await poolPromise;
    const transaction = new sql.Transaction(pool);

    try {
        await transaction.begin();

        // 1. Hapus data dari tabel Mendaftar terlebih dahulu (karena ada Foreign Key)
        const sqlDeleteMendaftar = fs.readFileSync(path.join(__dirname, 'queries', 'deleteMendaftar.sql'), 'utf8');
        await new sql.Request(transaction)
            .input('idMurid', sql.Int, parseInt(idMurid))
            .input('idKursus', sql.Int, parseInt(idKursus))
            .query(sqlDeleteMendaftar);

        // 2. Hapus data dari tabel Kursus
        const sqlDeleteKursus = fs.readFileSync(path.join(__dirname, 'queries', 'deleteKursus.sql'), 'utf8');
        await new sql.Request(transaction)
            .input('idKursus', sql.Int, parseInt(idKursus))
            .query(sqlDeleteKursus);

        await transaction.commit();
        res.json({ success: true, message: "Kelas berhasil dibatalkan." });

    } catch (err) {
        await transaction.rollback();
        console.error("Gagal membatalkan kelas:", err);
        res.status(500).json({ success: false, message: "Terjadi kesalahan sistem saat membatalkan kelas." });
    }
});


// ==========================================
// 4. BLOK PROFIL
// ==========================================

// ENDPOINT: PROFIL GURU
app.get('/api/guru/profil', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('idGuru', sql.Int, req.query.idGuru)
            .query(fs.readFileSync(path.join(__dirname, 'queries', 'getProfilGuru.sql'), 'utf8'));
        res.json({ success: true, data: result.recordset[0] });
    } catch (err) {
        res.status(500).json({ success: false, message: "Gagal mengambil profil guru." });
    }
});

// PUT PROFIL GURU
app.put('/api/guru/profil', async (req, res) => {
    try {
        const pool = await poolPromise;
        // Hanya menerima Email, NoTelp, dan Alamat
        const { idGuru, Email, NoTelp, Alamat } = req.body; 
        
        await pool.request()
            .input('idGuru', sql.Int, idGuru)
            .input('Email', sql.VarChar(100), Email)
            .input('NoTelp', sql.VarChar(20), NoTelp)
            .input('Alamat', sql.VarChar(sql.MAX), Alamat)
            .query(fs.readFileSync(path.join(__dirname, 'queries', 'updateProfilGuru.sql'), 'utf8'));
            
        res.json({ success: true, message: "Profil berhasil diperbarui!" });
    } catch (err) {
        res.status(500).json({ success: false, message: "Gagal memperbarui profil." });
    }
});

// ENDPOINT: PROFIL MURID
app.get('/api/murid/profil', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('idMurid', sql.Int, req.query.idMurid)
            .query(fs.readFileSync(path.join(__dirname, 'queries', 'getProfilMurid.sql'), 'utf8'));
        res.json({ success: true, data: result.recordset[0] });
    } catch (err) {
        res.status(500).json({ success: false, message: "Gagal mengambil profil murid." });
    }
});

// PUT PROFIL MURID
app.put('/api/murid/profil', async (req, res) => {
    try {
        const pool = await poolPromise;
        // Hanya menerima Email, NoTelp, dan Alamat
        const { idMurid, Email, NoTelp, Alamat } = req.body; 
        
        await pool.request()
            .input('idMurid', sql.Int, idMurid)
            .input('Email', sql.VarChar(100), Email)
            .input('NoTelp', sql.VarChar(20), NoTelp)
            .input('Alamat', sql.VarChar(sql.MAX), Alamat)
            .query(fs.readFileSync(path.join(__dirname, 'queries', 'updateProfilMurid.sql'), 'utf8'));
            
        res.json({ success: true, message: "Profil berhasil diperbarui!" });
    } catch (err) {
        res.status(500).json({ success: false, message: "Gagal memperbarui profil." });
    }
});


// ==========================================
// SERVER LISTENER (Biarkan di paling bawah)
// ==========================================
app.listen(PORT, () => {
    console.log(`Server web kamu sudah stand-by di http://localhost:${PORT}`);
});