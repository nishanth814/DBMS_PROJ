// ============================================
// server.js — Event Management System Backend
// ============================================

const express = require('express');
const mysql   = require('mysql');
const cors    = require('cors');
const path    = require('path');

const app  = express();
const PORT = 3000;

// ── Middleware ──────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// ── Database Connection ─────────────────────
const connection = mysql.createConnection({
  host     : 'localhost',
  user     : 'root',
  password : '',          // Change if your MySQL has a password
  database : 'eventdb'
});

connection.connect((err) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
    process.exit(1);
  }
  console.log('✅ Connected to MySQL database: eventdb');
});

// ============================================
// PARTICIPANT ROUTES (Full CRUD)
// ============================================

// GET all participants
app.get('/participants', (req, res) => {
  const sql = 'SELECT * FROM PARTICIPANT ORDER BY Participant_ID DESC';
  connection.query(sql, (err, results) => {
    if (err) return res.status(500).json({ success: false, message: err.message });
    res.json({ success: true, data: results });
  });
});

// GET single participant by ID
app.get('/participants/:id', (req, res) => {
  const sql = 'SELECT * FROM PARTICIPANT WHERE Participant_ID = ?';
  connection.query(sql, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ success: false, message: err.message });
    if (results.length === 0) return res.status(404).json({ success: false, message: 'Participant not found' });
    res.json({ success: true, data: results[0] });
  });
});

// POST add participant
app.post('/addParticipant', (req, res) => {
  const { Participant_Name, Email, Phone_Number, Age } = req.body;

  // Validation
  if (!Participant_Name || !Email) {
    return res.status(400).json({ success: false, message: 'Name and Email are required.' });
  }
  if (Age && (isNaN(Age) || Age < 1 || Age > 120)) {
    return res.status(400).json({ success: false, message: 'Age must be between 1 and 120.' });
  }

  const sql = 'INSERT INTO PARTICIPANT (Participant_Name, Email, Phone_Number, Age) VALUES (?, ?, ?, ?)';
  connection.query(sql, [Participant_Name, Email, Phone_Number || null, Age || null], (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ success: false, message: 'Email already exists.' });
      }
      return res.status(500).json({ success: false, message: err.message });
    }
    res.json({ success: true, message: 'Participant added successfully!', id: result.insertId });
  });
});

// PUT update participant
app.put('/updateParticipant/:id', (req, res) => {
  const { Participant_Name, Email, Phone_Number, Age } = req.body;

  if (!Participant_Name || !Email) {
    return res.status(400).json({ success: false, message: 'Name and Email are required.' });
  }
  if (Age && (isNaN(Age) || Age < 1 || Age > 120)) {
    return res.status(400).json({ success: false, message: 'Age must be between 1 and 120.' });
  }

  const sql = 'UPDATE PARTICIPANT SET Participant_Name=?, Email=?, Phone_Number=?, Age=? WHERE Participant_ID=?';
  connection.query(sql, [Participant_Name, Email, Phone_Number || null, Age || null, req.params.id], (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ success: false, message: 'Email already exists.' });
      }
      return res.status(500).json({ success: false, message: err.message });
    }
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Participant not found.' });
    res.json({ success: true, message: 'Participant updated successfully!' });
  });
});

// DELETE participant
app.delete('/deleteParticipant/:id', (req, res) => {
  const sql = 'DELETE FROM PARTICIPANT WHERE Participant_ID = ?';
  connection.query(sql, [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ success: false, message: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Participant not found.' });
    res.json({ success: true, message: 'Participant deleted successfully!' });
  });
});


// ============================================
// EVENT ROUTES (Full CRUD)
// ============================================

// GET all events (with joined names for display)
app.get('/events', (req, res) => {
  const sql = `
    SELECT e.Event_ID, e.Event_Name, e.Event_Description,
           e.Event_Start_Date, e.Event_End_Date,
           et.Event_Type_Name, v.Venue_Name,
           o.Organizer_Name, es.Status_Name
    FROM EVENT e
    LEFT JOIN EVENT_TYPE et ON e.Event_Type_ID = et.Event_Type_ID
    LEFT JOIN VENUE v ON e.Venue_ID = v.Venue_ID
    LEFT JOIN ORGANIZER o ON e.Organizer_ID = o.Organizer_ID
    LEFT JOIN EVENT_STATUS es ON e.Status_ID = es.Status_ID
    ORDER BY e.Event_ID DESC
  `;
  connection.query(sql, (err, results) => {
    if (err) return res.status(500).json({ success: false, message: err.message });
    res.json({ success: true, data: results });
  });
});

// GET single event
app.get('/events/:id', (req, res) => {
  const sql = 'SELECT * FROM EVENT WHERE Event_ID = ?';
  connection.query(sql, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ success: false, message: err.message });
    if (results.length === 0) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, data: results[0] });
  });
});

// POST add event
app.post('/addEvent', (req, res) => {
  const { Event_Name, Event_Description, Event_Start_Date, Event_End_Date,
          Event_Type_ID, Venue_ID, Organizer_ID, Status_ID } = req.body;

  if (!Event_Name || !Event_Start_Date || !Event_End_Date) {
    return res.status(400).json({ success: false, message: 'Event Name, Start Date, and End Date are required.' });
  }
  if (new Date(Event_Start_Date) > new Date(Event_End_Date)) {
    return res.status(400).json({ success: false, message: 'Start Date cannot be after End Date.' });
  }

  const sql = `INSERT INTO EVENT
    (Event_Name, Event_Description, Event_Start_Date, Event_End_Date, Event_Type_ID, Venue_ID, Organizer_ID, Status_ID)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

  connection.query(sql,
    [Event_Name, Event_Description || null, Event_Start_Date, Event_End_Date,
     Event_Type_ID || null, Venue_ID || null, Organizer_ID || null, Status_ID || 1],
    (err, result) => {
      if (err) return res.status(500).json({ success: false, message: err.message });
      res.json({ success: true, message: 'Event created successfully!', id: result.insertId });
    }
  );
});

// PUT update event
app.put('/updateEvent/:id', (req, res) => {
  const { Event_Name, Event_Description, Event_Start_Date, Event_End_Date,
          Event_Type_ID, Venue_ID, Organizer_ID, Status_ID } = req.body;

  if (!Event_Name || !Event_Start_Date || !Event_End_Date) {
    return res.status(400).json({ success: false, message: 'Event Name, Start Date, and End Date are required.' });
  }
  if (new Date(Event_Start_Date) > new Date(Event_End_Date)) {
    return res.status(400).json({ success: false, message: 'Start Date cannot be after End Date.' });
  }

  const sql = `UPDATE EVENT SET
    Event_Name=?, Event_Description=?, Event_Start_Date=?, Event_End_Date=?,
    Event_Type_ID=?, Venue_ID=?, Organizer_ID=?, Status_ID=?
    WHERE Event_ID=?`;

  connection.query(sql,
    [Event_Name, Event_Description || null, Event_Start_Date, Event_End_Date,
     Event_Type_ID || null, Venue_ID || null, Organizer_ID || null, Status_ID || 1, req.params.id],
    (err, result) => {
      if (err) return res.status(500).json({ success: false, message: err.message });
      if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Event not found.' });
      res.json({ success: true, message: 'Event updated successfully!' });
    }
  );
});

// DELETE event
app.delete('/deleteEvent/:id', (req, res) => {
  const sql = 'DELETE FROM EVENT WHERE Event_ID = ?';
  connection.query(sql, [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ success: false, message: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Event not found.' });
    res.json({ success: true, message: 'Event deleted successfully!' });
  });
});


// ============================================
// REGISTRATION ROUTES (Basic)
// ============================================

app.get('/registrations', (req, res) => {
  const sql = `
    SELECT r.Registration_ID, r.Registration_Date,
           p.Participant_Name, e.Event_Name
    FROM REGISTRATION r
    JOIN PARTICIPANT p ON r.Participant_ID = p.Participant_ID
    JOIN EVENT e ON r.Event_ID = e.Event_ID
    ORDER BY r.Registration_ID DESC
  `;
  connection.query(sql, (err, results) => {
    if (err) return res.status(500).json({ success: false, message: err.message });
    res.json({ success: true, data: results });
  });
});

app.post('/register', (req, res) => {
  const { Participant_ID, Event_ID } = req.body;
  if (!Participant_ID || !Event_ID) {
    return res.status(400).json({ success: false, message: 'Participant and Event are required.' });
  }

  // Check duplicate
  const checkSql = 'SELECT * FROM REGISTRATION WHERE Participant_ID=? AND Event_ID=?';
  connection.query(checkSql, [Participant_ID, Event_ID], (err, existing) => {
    if (err) return res.status(500).json({ success: false, message: err.message });
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'Participant already registered for this event.' });
    }

    const sql = 'INSERT INTO REGISTRATION (Registration_Date, Participant_ID, Event_ID) VALUES (CURDATE(), ?, ?)';
    connection.query(sql, [Participant_ID, Event_ID], (err2, result) => {
      if (err2) return res.status(500).json({ success: false, message: err2.message });
      res.json({ success: true, message: 'Registration successful!' });
    });
  });
});


// ============================================
// ATTENDANCE ROUTES (Basic)
// ============================================

app.get('/attendance', (req, res) => {
  const sql = `
    SELECT a.Attendance_ID, a.Attendance_Status,
           p.Participant_Name, s.Session_Title
    FROM ATTENDANCE a
    JOIN PARTICIPANT p ON a.Participant_ID = p.Participant_ID
    JOIN EVENT_SESSION s ON a.Session_ID = s.Session_ID
    ORDER BY a.Attendance_ID DESC
  `;
  connection.query(sql, (err, results) => {
    if (err) return res.status(500).json({ success: false, message: err.message });
    res.json({ success: true, data: results });
  });
});

app.post('/markAttendance', (req, res) => {
  const { Participant_ID, Session_ID, Attendance_Status } = req.body;
  if (!Participant_ID || !Session_ID) {
    return res.status(400).json({ success: false, message: 'Participant and Session are required.' });
  }

  const sql = 'INSERT INTO ATTENDANCE (Attendance_Status, Participant_ID, Session_ID) VALUES (?, ?, ?)';
  connection.query(sql, [Attendance_Status || 'Present', Participant_ID, Session_ID], (err, result) => {
    if (err) return res.status(500).json({ success: false, message: err.message });
    res.json({ success: true, message: 'Attendance marked successfully!' });
  });
});


// ============================================
// HELPER / DROPDOWN ROUTES
// ============================================

app.get('/event-types',  (req, res) => connection.query('SELECT * FROM EVENT_TYPE',  (e, r) => e ? res.status(500).json({success:false}) : res.json({success:true, data:r})));
app.get('/event-status', (req, res) => connection.query('SELECT * FROM EVENT_STATUS', (e, r) => e ? res.status(500).json({success:false}) : res.json({success:true, data:r})));
app.get('/venues',       (req, res) => connection.query('SELECT * FROM VENUE',        (e, r) => e ? res.status(500).json({success:false}) : res.json({success:true, data:r})));
app.get('/organizers',   (req, res) => connection.query('SELECT * FROM ORGANIZER',    (e, r) => e ? res.status(500).json({success:false}) : res.json({success:true, data:r})));
app.get('/sessions',     (req, res) => connection.query('SELECT s.*, e.Event_Name FROM EVENT_SESSION s JOIN EVENT e ON s.Event_ID=e.Event_ID', (e, r) => e ? res.status(500).json({success:false}) : res.json({success:true, data:r})));

// ── Start Server ────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
