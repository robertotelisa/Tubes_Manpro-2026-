-- Digunakan untuk mengambil jadwal guru
SELECT 
    j.idKetersediaanGuru,
    j.idMapel,
    m.Nama_Mapel,
    j.Jenjang,
    j.Hari,
    LEFT(CONVERT(VARCHAR, j.Jam_Mulai, 108), 5) AS Jam_Mulai, 
    LEFT(CONVERT(VARCHAR, j.Jam_Akhir, 108), 5) AS Jam_Akhir,
    COUNT(md.idMurid) AS TotalMurid,
    STRING_AGG(mu.Nama, ', ') AS NamaMurid
FROM JadwalKetersediaanGuru j
INNER JOIN Mapel m ON j.idMapel = m.idMapel
LEFT JOIN Mendaftar md ON j.idKetersediaanGuru = md.idKetersediaanGuru
LEFT JOIN Murid mu ON md.idMurid = mu.idMurid -- Tarik data muridnya
WHERE j.idGuru = @idGuru
GROUP BY 
    j.idKetersediaanGuru,
    j.idMapel,
    m.Nama_Mapel,
    j.Jenjang,
    j.Hari,
    j.Jam_Mulai,
    j.Jam_Akhir
ORDER BY j.Hari ASC, j.Jam_Mulai ASC;

-- logika : 
-- tab Semua Jadwal : itu dari tabel JadwalKetersediaanGuru di db
-- tab Kelas Aktif : itu dari tabel Kursus -> cari idGuru ybs -> cari idKetersediaanGuru -> tampilin data dari idKetersediaanGuru yang cocok
-- tab Menunggu Murid : dari tabel JadwalKetersediaanGuru, yang belum ada di Kursus 

