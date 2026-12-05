-- query untuk menginput data ke tabel Kursus di db
INSERT INTO Kursus (Tanggal_Awal_Kursus, Tanggal_Akhir_Kursus) 
OUTPUT INSERTED.idKursus 
VALUES (@Awal, @Akhir);

-- digunakan pada pendaftaranLes.html, saat murid mendaftar les