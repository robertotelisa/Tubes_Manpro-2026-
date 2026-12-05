-- query ini dijalankan untuk mengecek apakah password yang diinput user baru adalah nomor telepon unik yang belum pernah dipakai user lain
SELECT NoTelp FROM Guru WHERE NoTelp = @NoTelp
UNION
SELECT NoTelp FROM Murid WHERE NoTelp = @NoTelp

-- digunakan pada pendaftaran akun user (Guru/Murid) untuk memastikan keunikan nomor telepon setiap user