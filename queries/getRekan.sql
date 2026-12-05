-- file: queries/getRekanJadwal.sql
SELECT 
    j.idKetersediaanGuru,
    g.Nama AS NamaGuru,
    m.Nama_Mapel,
    j.idMapel,
    j.Jenjang,
    j.Hari,
    LEFT(CONVERT(VARCHAR, j.Jam_Mulai, 108), 5) AS Jam_Mulai, 
    LEFT(CONVERT(VARCHAR, j.Jam_Akhir, 108), 5) AS Jam_Akhir
FROM JadwalKetersediaanGuru j
INNER JOIN Guru g ON j.idGuru = g.idGuru
INNER JOIN Mapel m ON j.idMapel = m.idMapel
WHERE j.idGuru <> @idGuru -- Menggunakan operator <> (tidak sama dengan) untuk menyaring rekan saja