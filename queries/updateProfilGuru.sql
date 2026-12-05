-- query ini digunakan untuk mengupdate informasi email, not telp, atau alamat dari Guru
UPDATE Guru 
SET Email = @Email, NoTelp = @NoTelp, Alamat = @Alamat 
WHERE idGuru = @idGuru;

-- digunakan pada halaman profilGuru.html jika user guru ingin mengganti informasi/datanya