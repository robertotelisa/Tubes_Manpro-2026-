-- query ini untuk menginput/memasukkan data ke database
INSERT INTO Guru (Nama, NIP, Email, passwordEmail, NoTelp, Alamat)
VALUES (@Nama, @NIP, @email, @passwordEmail, @NoTelp, @Alamat);

-- query ini digunakan untuk langsung minta ID yang baru saja dibuat oleh baris di atas
SELECT SCOPE_IDENTITY() AS idGuruBaru;

-- digunakan pada pendaftaran akun Guru (registerGuru.html) untuk memasukkan data user ke database