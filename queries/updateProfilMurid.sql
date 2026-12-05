-- query ini digunakan untuk mengupdate informasi email, not telp, atau alamat dari Murid
UPDATE Murid 
SET Email = @Email, NoTelp = @NoTelp, Alamat = @Alamat 
WHERE idMurid = @idMurid;

-- digunakan pada halaman profilMurid.html jika user murid ingin mengganti informasi/datanya