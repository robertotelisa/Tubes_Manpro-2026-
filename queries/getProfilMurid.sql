-- query ini digunakan untuk memanggil data Murid
SELECT Nama, NISN, Email, NoTelp, Alamat 
FROM Murid 
WHERE idMurid = @idMurid;

-- digunakan pada halaman profilMurid.html untuk menampilkan data Murid kepada user murid

