SELECT 
    j.idKetersediaanGuru,
    j.idMapel,
    m.Nama_Mapel,
    g.Nama AS NamaGuru,
    j.Jenjang,
    j.Hari,
    LEFT(CONVERT(VARCHAR, j.Jam_Mulai, 108), 5) AS Jam_Mulai, 
    LEFT(CONVERT(VARCHAR, j.Jam_Akhir, 108), 5) AS Jam_Akhir
FROM JadwalKetersediaanGuru j
INNER JOIN Guru g ON j.idGuru = g.idGuru
INNER JOIN Mapel m ON j.idMapel = m.idMapel
-- Filter: Jangan tampilkan jadwal yang idKetersediaanGuru-nya sudah ada di tabel Mendaftar
WHERE j.idKetersediaanGuru NOT IN (
    SELECT idKetersediaanGuru FROM Mendaftar
)
ORDER BY j.Hari ASC, j.Jam_Mulai ASC;