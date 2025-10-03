const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');
const ExcelJS = require('exceljs');
const bcrypt = require('bcrypt');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// MySQL connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '', // use your XAMPP password if set
  database: 'Limkokwing_reporting' // make sure this matches your actual database name
});

db.connect(err => {
  if (err) throw err;
  console.log('Connected to MySQL');
});

// POST route to save report
app.post('/api/report', (req, res) => {
  const data = req.body;
  const sql = `INSERT INTO report (
    faculty_name, class_name, week, date, course_name, course_code,
    lecturer_name, students_present, total_registered, venue,
    scheduled_time, topic, outcomes, recommendations,
    student_name, student_regnumber, lecturer_signature,
    student_signature, course_outline
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  const values = [
    data.faculty_name, data.class_name, data.week, data.date,
    data.course_name, data.course_code, data.lecturer_name,
    data.students_present, data.total_registered, data.venue,
    data.scheduled_time, data.topic, data.outcomes, data.recommendations,
    data.student_name, data.student_regnumber, data.lecturer_signature,
    data.student_signature, data.course_outline
  ];

  db.query(sql, values, (err, result) => {
    if (err) return res.status(500).send(err);
    res.send({ message: 'Report submitted successfully' });
  });
});

// GET route to fetch all reports (PRL dashboard)
app.get('/api/reports', (req, res) => {
  db.query('SELECT * FROM report ORDER BY date DESC', (err, results) => {
    if (err) return res.status(500).send(err);
    res.send(results);
  });
});

// GET route to search reports by lecturer name
app.get('/api/search-report', (req, res) => {
  const { lecturer_name } = req.query;
  db.query(
    'SELECT * FROM report WHERE lecturer_name LIKE ?',
    [`%${lecturer_name}%`],
    (err, results) => {
      if (err) return res.status(500).send(err);
      res.send(results);
    }
  );
});

// GET route to download reports as Excel
app.get('/api/download-report', async (req, res) => {
  db.query('SELECT * FROM report', async (err, results) => {
    if (err) return res.status(500).send('Database error');

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Reports');

    worksheet.columns = [
      { header: 'Lecturer', key: 'lecturer_name' },
      { header: 'Course', key: 'course_name' },
      { header: 'Class', key: 'class_name' },
      { header: 'Date', key: 'date' },
      { header: 'Topic', key: 'topic' },
      { header: 'Recommendations', key: 'recommendations' },
      { header: 'Feedback', key: 'feedback' }
    ];

    results.forEach(row => worksheet.addRow(row));

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=Reports.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  });
});

// POST route to login
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  db.query('SELECT * FROM users WHERE username = ?', [username], async (err, results) => {
    if (err) return res.status(500).send(err);
    if (results.length === 0) return res.status(401).send({ message: 'User not found' });

    const user = results[0];
    const match = await bcrypt.compare(password, user.password);

    if (!match) return res.status(401).send({ message: 'Incorrect password' });

    res.send({ message: 'Login successful', role: user.role });
  });
});

app.post('/api/register', async (req, res) => {
  const { username, password, role } = req.body;
  console.log('Register request:', req.body); // ✅ Log incoming data

  const allowedRoles = ['student', 'lecturer', 'prl', 'pl'];
  if (!allowedRoles.includes(role)) {
    return res.status(400).send({ message: 'Invalid role. Must be student, lecturer, prl, or pl.' });
  }

  // Check for duplicate username
  db.query('SELECT * FROM users WHERE username = ?', [username], async (err, results) => {
    if (err) {
      console.error('Database error during duplicate check:', err);
      return res.status(500).send({ message: 'Database error', error: err });
    }

    if (results.length > 0) {
      return res.status(400).send({ message: 'Username already exists' });
    }

    // Hash password and insert user
    const hashedPassword = await bcrypt.hash(password, 10);

    db.query(
      'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
      [username, hashedPassword, role],
      (err, result) => {
        if (err) {
          console.error('Registration error:', err); // ✅ Log full error
          return res.status(500).send({ message: 'Database error', error: err });
        }
        res.send({ message: 'User registered successfully' });
      }
    );
  });
});

// POST route to submit PRL feedback
app.post('/api/feedback', (req, res) => {
  const { report_id, feedback } = req.body;

  db.query(
    'UPDATE report SET feedback = ? WHERE id = ?',
    [feedback, report_id],
    (err, result) => {
      if (err) return res.status(500).send(err);
      res.send({ message: 'Feedback added successfully' });
    }
  );
});
app.post('/api/rating', (req, res) => {
  const {
    student_name,
    student_regnumber,
    lecturer_name,
    course_name,
    rating_value,
    comment
  } = req.body;

  console.log('Received rating:', req.body); // ✅ Add this line

  db.query(
    'INSERT INTO rating (student_name, student_regnumber, lecturer_name, course_name, rating_value, comment, date_submitted) VALUES (?, ?, ?, ?, ?, ?, CURDATE())',
    [student_name, student_regnumber, lecturer_name, course_name, rating_value, comment],
    (err, result) => {
      if (err) {
        console.error('Database error:', err); // ✅ Add this line
        return res.status(500).send({ message: 'Database error', error: err });
      }
      res.send({ message: 'Rating submitted successfully' });
    }
  );
});
// POST route to assign course to lecturer (Program Leader)
app.post('/api/assign-course', (req, res) => {
  const { lecturer_name, course_name, module_code } = req.body;

  if (!lecturer_name || !course_name || !module_code) {
    return res.status(400).send({ message: 'All fields are required' });
  }

  db.query(
    'INSERT INTO assignments (lecturer_name, course_name, module_code) VALUES (?, ?, ?)',
    [lecturer_name, course_name, module_code],
    (err, result) => {
      if (err) {
        console.error('Assignment error:', err);
        return res.status(500).send({ message: 'Database error', error: err });
      }
      res.send({ message: 'Course assigned successfully' });
    }
  );
});


app.listen(3001, () => console.log('Server running on port 3001'));
