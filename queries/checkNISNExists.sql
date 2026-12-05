-- query ini dijalankan untuk mengecek apakah NISN yang diinput user baru adalah milik murid lain/sudah ada di database
SELECT NISN FROM Murid WHERE NISN = @NISN

-- digunakan pada pendaftaran akun Murid untuk memastikan NISN yang diinput bukan milih orang lain