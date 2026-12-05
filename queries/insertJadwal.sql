-- digunakan untuk memasukkan data Jadwal Ketersediaan Guru ke db
INSERT INTO JadwalKetersediaanGuru (idGuru, idMapel, Jenjang, Hari, Jam_Mulai, Jam_Akhir)
VALUES (@idGuru, @idMapel, @Jenjang, @Hari, @Jam_Mulai, @Jam_Akhir)