-- query ini digunakan untuk mengecek email yang diinput apakah sudah ada di database, baik di tabel Guru ataupun Murid
SELECT email FROM Guru WHERE email = @email
UNION
SELECT email FROM Murid WHERE email = @email

-- digunakan pada pendaftaran akun Guru ataupun Murid untuk memastikan email setiap orang unik