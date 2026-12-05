-- query ini digunakan untuk memanggil jadwal kursus yang sudah didaftar oleh Murid
SELECT 
    k.idKursus,
    m.Nama_Mapel,
    g.Nama AS NamaGuru,
    k.Tanggal_Awal_Kursus AS TanggalAwal,
    k.Tanggal_Akhir_Kursus AS TanggalAkhir,
    j.Hari,
    LEFT(CONVERT(VARCHAR, j.Jam_Mulai, 108), 5) AS Jam_Mulai, 
    LEFT(CONVERT(VARCHAR, j.Jam_Akhir, 108), 5) AS Jam_Akhir
FROM Mendaftar md
INNER JOIN Kursus k ON md.idKursus = k.idKursus
INNER JOIN JadwalKetersediaanGuru j ON md.idKetersediaanGuru = j.idKetersediaanGuru
INNER JOIN Guru g ON j.idGuru = g.idGuru
INNER JOIN Mapel m ON j.idMapel = m.idMapel
WHERE md.idMurid = @idMurid
ORDER BY j.Jam_Mulai ASC;

-- digunakan pada homeMurid.html
