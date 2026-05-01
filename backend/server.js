const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const path = require('path');
const db = require('./db');

const app = express();
const SECRET = "hostel_secret_key_99";

// --- MIDDLEWARE ---
app.use(cors());
app.use(express.json());

// Serve the frontend files from the 'frontend' folder
app.use(express.static(path.join(__dirname, '../frontend')));

// --- AUTHENTICATION ---
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    db.query('SELECT * FROM admin WHERE username=? AND password=?', [username, password], (err, r) => {
        if (err) return res.status(500).json({ error: "Database Error" });
        if (r && r.length > 0) {
            const token = jwt.sign({ username }, SECRET);
            return res.json({ token });
        }
        return res.status(401).json({ message: "Invalid credentials" });
    });
});

const verify = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) return res.status(403).json({ message: "No token provided" });

    jwt.verify(token, SECRET, (err, decoded) => {
        if (err) return res.status(401).json({ message: "Invalid or Expired Token" });
        req.user = decoded;
        next();
    });
};

// --- GET ROUTES (Fetch Data) ---

app.get('/students', verify, (req, res) => {
    db.query('SELECT * FROM student', (err, r) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(r);
    });
});

app.get('/rooms', verify, (req, res) => {
    db.query('SELECT * FROM room', (err, r) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(r);
    });
});

app.get('/hostels', verify, (req, res) => {
    db.query('SELECT * FROM hostel', (err, r) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(r);
    });
});

app.get('/wardens', verify, (req, res) => {
    db.query('SELECT * FROM warden', (err, r) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(r);
    });
});

app.get('/allocations', verify, (req, res) => {
    db.query('SELECT * FROM allocation', (err, r) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(r);
    });
});

app.get('/payments', verify, (req, res) => {
    db.query('SELECT * FROM payment', (err, r) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(r);
    });
});

// --- POST ROUTES (Add Data) ---

app.post('/students', verify, (req, res) => {
    const { sid, name, gender, course, year, phone, email } = req.body;
    db.query('INSERT INTO student VALUES (?,?,?,?,?,?,?)', [sid, name, gender, course, year, phone, email], err => {
        if (err) return res.status(500).json({ error: err.message });
        res.send("Student Registered Successfully");
    });
});

app.post('/rooms', verify, (req, res) => {
    const { rid, num, cap, floor, status, hid } = req.body;
    db.query('INSERT INTO room VALUES (?,?,?,?,?,?)', [rid, num, cap, floor, status, hid], err => {
        if (err) return res.status(500).json({ error: err.message });
        res.send("Room Created Successfully");
    });
});

app.post('/wardens', verify, (req, res) => {
    const { wid, name, phone } = req.body;
    db.query('INSERT INTO warden VALUES (?,?,?)', [wid, name, phone], err => {
        if (err) return res.status(500).json({ error: err.message });
        res.send("Warden Added to System");
    });
});

app.post('/hostels', verify, (req, res) => {
    const { hid, name, loc, total, type } = req.body;
    db.query('INSERT INTO hostel VALUES (?,?,?,?,?)', [hid, name, loc, total, type], err => {
        if (err) return res.status(500).json({ error: err.message });
        res.send("Hostel Profile Created");
    });
});

app.post('/allocations', verify, (req, res) => {
    const { aid, sid, rid, date, dur, stat, wid } = req.body;
    db.query('INSERT INTO allocation VALUES (?,?,?,?,?,?,?)', [aid, sid, rid, date, dur, stat, wid], err => {
        if (err) return res.status(500).json({ error: err.message });
        res.send("Room Allocated Successfully");
    });
});

app.post('/payments', verify, (req, res) => {
    const { pid, sid, amt, date, mode, stat } = req.body;
    db.query('INSERT INTO payment VALUES (?,?,?,?,?,?)', [pid, sid, amt, date, mode, stat], err => {
        if (err) return res.status(500).json({ error: err.message });
        res.send("Payment Transaction Recorded");
    });
});

// --- DELETE ROUTES (Remove Data) ---

app.delete('/students/:id', verify, (req, res) => {
    db.query('DELETE FROM student WHERE student_id = ?', [req.params.id], err => {
        if (err) return res.status(500).json({ error: err.message });
        res.send("Student Deleted");
    });
});

app.delete('/rooms/:id', verify, (req, res) => {
    db.query('DELETE FROM room WHERE room_id = ?', [req.params.id], err => {
        if (err) return res.status(500).json({ error: err.message });
        res.send("Room Removed");
    });
});

app.delete('/hostels/:id', verify, (req, res) => {
    db.query('DELETE FROM hostel WHERE hostel_id = ?', [req.params.id], err => {
        if (err) return res.status(500).json({ error: err.message });
        res.send("Hostel Removed");
    });
});

app.delete('/wardens/:id', verify, (req, res) => {
    db.query('DELETE FROM warden WHERE warden_id = ?', [req.params.id], err => {
        if (err) return res.status(500).json({ error: err.message });
        res.send("Warden Removed");
    });
});

app.delete('/allocations/:id', verify, (req, res) => {
    db.query('DELETE FROM allocation WHERE allocation_id = ?', [req.params.id], err => {
        if (err) return res.status(500).json({ error: err.message });
        res.send("Allocation/Checkout Processed");
    });
});

app.delete('/payments/:id', verify, (req, res) => {
    db.query('DELETE FROM payment WHERE payment_id = ?', [req.params.id], err => {
        if (err) return res.status(500).json({ error: err.message });
        res.send("Payment Record Deleted");
    });
});

// Start Server
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 Futuristic Dashboard Live: http://localhost:${PORT}`);
    console.log("✅ MySQL Connected & Ready");
});