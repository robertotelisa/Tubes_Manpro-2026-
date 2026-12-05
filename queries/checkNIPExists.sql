-- query ini dijalankan untuk mengecek apakah NIP yang diinput user baru adalah milih guru lain/sudah ada di database
SELECT NIP FROM Guru WHERE NIP = @NIP

-- digunakan pada pendaftaran akun Guru untuk memastikan NIP yang diinput bukan milih orang lain