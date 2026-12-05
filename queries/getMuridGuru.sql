-- query ini digunakan untuk mengambil data murid yang diajar oleh seorang Guru
SELECT 
    m.idMurid,
    m.Nama AS NamaMurid,
    m.NISN,
    m.Email,
    m.NoTelp,
    m.Alamat,
    -- Menggabungkan semua kelas yang diambil oleh murid ini dengan guru terkait
    STRING_AGG(CONCAT(mp.Nama_Mapel, ' (', j.Jenjang, ' - ', j.Hari, ' ', LEFT(CONVERT(VARCHAR, j.Jam_Mulai, 108), 5), ')'), ', ') AS DaftarKelas
FROM Murid m
-- 🛠️ PERBAIKAN: Menghubungkan lewat tabel Mendaftar, bukan Kursus lagi
INNER JOIN Mendaftar md ON m.idMurid = md.idMurid
INNER JOIN JadwalKetersediaanGuru j ON md.idKetersediaanGuru = j.idKetersediaanGuru
INNER JOIN Mapel mp ON j.idMapel = mp.idMapel
WHERE j.idGuru = @idGuru
GROUP BY m.idMurid, m.Nama, m.NISN, m.Email, m.NoTelp, m.Alamat

-- digunakan pada halaman daftarMurid.html, frontend untuk Guru