-- query ini digunakan untuk memanggil data Guru
SELECT Nama, NIP, Email, NoTelp, Alamat 
FROM Guru 
WHERE idGuru = @idGuru;

-- digunakan pada halaman profilGuru.html untuk menampilkan data Guru kepada user guru
