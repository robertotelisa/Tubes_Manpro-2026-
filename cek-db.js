require('dotenv').config();
const sql = require('mssql');

const config = {
    server: process.env.DB_SERVER,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    options: {
        encrypt: false, 
        trustServerCertificate: true 
    }
};

async function testConnection() {
    console.log("⏳ Sedang mencoba mengetuk pintu SSMS...");
    try {
        const pool = await sql.connect(config);
        console.log(`✅ Hore! Pintu terbuka. Berhasil masuk ke database: ${pool.config.database}`);
        process.exit(0); // Matikan script dengan status sukses
    } catch (err) {
        console.error("❌ Waduh, masih kehalang satpam (Firewall) atau ada error lain:");
        console.error(err.message);
        process.exit(1); // Matikan script dengan status error
    }
}

testConnection();