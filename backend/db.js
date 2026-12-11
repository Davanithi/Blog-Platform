const mysql = require('mysql2');

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '6385603175',
    database: 'blog_platform',
    port: 3306,
    allowPublicKeyRetrieval: true
});

db.connect((err) => {
    if (err) {
        console.log('Database connection failed:', err.message);
    } else {
        console.log('MySQL Database Connected Successfully!');
    }
});

module.exports = db;