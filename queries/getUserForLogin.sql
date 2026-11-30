-- Mengambil data dari tabel Guru
SELECT 
    idGuru AS idUser, 
    Nama, 
    passwordEmail, 
    NIP, 
    NULL AS NISN, 
    'guru' AS Role 
FROM Guru 
WHERE Email = @email

UNION

-- Mengambil data dari tabel Murid
SELECT 
    idMurid AS idUser, 
    Nama, 
    passwordEmail, 
    NULL AS NIP, 
    NISN, 
    'murid' AS Role 
FROM Murid 
WHERE Email = @email;