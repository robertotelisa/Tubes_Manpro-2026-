-- query ini digunakan untuk menginput data ke tabel Mendaftar di db
INSERT INTO Mendaftar (idMurid, idKursus, idKetersediaanGuru) 
VALUES (@idMurid, @idKursus, @idKetersediaanGuru);

-- digunakan pada pendaftaranLes.html, untuk menyimpan Kursus dan Jadwal Ketersediaan Guru mana yang didaftarkan Murid