-- query ini untuk menginput/memasukkan data ke database
INSERT INTO Murid (Nama, NISN, Email, passwordEmail, NoTelp, Alamat)
VALUES (@Nama, @NISN, @email, @passwordEmail, @NoTelp, @Alamat)

-- query ini digunakan untuk langsung minta ID yang baru saja dibuat oleh baris di atas
SELECT SCOPE_IDENTITY() AS idMuridBaru;

-- digunakan pada pendaftaran akun Murid (registerMurid.html) untuk memasukkan data user ke database