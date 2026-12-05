-- query ini dijalankan untuk mengecek apakah password yang diinput user baru adalah password unik yang belum pernah dipakai user lain
SELECT passwordEmail FROM Guru WHERE passwordEmail = @password
UNION
SELECT passwordEmail FROM Murid WHERE passwordEmail = @password

-- digunakan pada pendaftaran akun user (Guru/Murid) untuk memastikan keunikan password setiap user