const mysql = require('mysql2');
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'root123', // Your password
  database: 'hostel_db'
});

connection.connect(err => {
  if (err) console.error("DB Error:", err);
  else console.log("✅ Database Connected");
});

module.exports = connection;