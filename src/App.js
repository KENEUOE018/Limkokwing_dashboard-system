import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';


function App() {
  const [role, setRole] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const [isRegistering, setIsRegistering] = useState(false);
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState('');
  const [regError, setRegError] = useState('');

  const [reports, setReports] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({
    faculty_name: '',
    class_name: '',
    week: '',
    date: '',
    course_name: '',
    course_code: '',
    lecturer_name: '',
    students_present: '',
    total_registered: '',
    venue: '',
    scheduled_time: '',
    topic: '',
    outcomes: '',
    recommendations: '',
    student_name: '',
    student_regnumber: '',
    lecturer_signature: '',
    student_signature: '',
    course_outline: ''
  });

  // ✅ New State Hooks for Program Leader Dashboard
  const [plReports, setPlReports] = useState([]);
  const [filterCourse, setFilterCourse] = useState('');
  const [filterWeek, setFilterWeek] = useState('');
  const [assignmentData, setAssignmentData] = useState({
    lecturer_name: '',
    course_name: '',
    module_code: ''
  });

  const handleLogin = async e => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:3001/api/login', {
        username,
        password
      });
      setRole(res.data.role);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  const handleRegister = async e => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:3001/api/register', {
        username: regUsername,
        password: regPassword,
        role: regRole
      });
      alert('Registration successful. You can now log in.');
      setIsRegistering(false);
    } catch (err) {
      setRegError(err.response?.data?.message || 'Registration failed');
    }
  };

  const handleInputChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmitReport = async e => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:3001/api/report', formData);
      alert('Report submitted successfully');
      setFormData({ ...formData, topic: '', outcomes: '', recommendations: '' });
    } catch (err) {
      alert('Error submitting report');
    }
  };
  

  const fetchReports = async () => {
    try {
      const res = await axios.get('http://localhost:3001/api/reports');
      setReports(res.data);
    } catch (err) {
      console.error('Error fetching reports');
    }
  };

  const handleSubmitRating = async e => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:3001/api/rating', {
        student_name: formData.student_name,
        student_regnumber: formData.student_regnumber,
        lecturer_name: formData.lecturer_name,
        course_name: formData.course_name,
        rating_value: parseInt(formData.rating_value),
        comment: formData.comment
      });
      alert('Rating submitted');
      setFormData({ ...formData, rating_value: '', comment: '' });
    } catch (err) {
      console.error('Rating error:', err);
      alert('Error submitting rating: ' + (err.response?.data?.message || 'Unknown error'));
    }
  };

  const handleSearch = async () => {
    try {
      const res = await axios.get(`http://localhost:3001/api/search-report?lecturer_name=${searchTerm}`);
      setReports(res.data);
    } catch (err) {
      console.error('Search error');
    }
  };

  const handleDownload = () => {
    window.open('http://localhost:3001/api/download-report', '_blank');
  };

  // ✅ New Functions for Program Leader Dashboard
  const fetchPlReports = async () => {
    try {
      const res = await axios.get('http://localhost:3001/api/reports');
      setPlReports(res.data);
    } catch {
      alert('Failed to fetch reports');
    }
  };

  const handlePlFilter = () => {
    const filtered = plReports.filter(r =>
      (filterCourse ? r.course_name === filterCourse : true) &&
      (filterWeek ? r.week === filterWeek : true)
    );
    setPlReports(filtered);
  };

  const handleAssignmentSubmit = async e => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:3001/api/assign-course', assignmentData);
      alert('Course assigned successfully');
      setAssignmentData({ lecturer_name: '', course_name: '', module_code: '' });
    } catch {
      alert('Assignment failed');
    }
  };

  // ✅ Fetch PL Reports if role is 'pl'
  useEffect(() => {
    if (role === 'pl') {
      fetchPlReports();
    }
  }, [role]);

  useEffect(() => {
    if (role === 'prl') {
      fetchReports();
    }
  }, [role]);
  useEffect(() => {
  if (role === 'prl') {
    fetchReports();
  }
  if (role === 'pl') {
    fetchPlReports();
  }
}, [role]);


  // ... unchanged login/register/student/prl UI below ...

  if (!role) {
    return (
      <div className="container mt-5">
        {isRegistering ? (
          <>
            <h2>Register</h2>
            <form onSubmit={handleRegister}>
              <input type="text" placeholder="Username" value={regUsername} onChange={e => setRegUsername(e.target.value)} /><br /><br />
              <input type="password" placeholder="Password" value={regPassword} onChange={e => setRegPassword(e.target.value)} /><br /><br />
              <select value={regRole} onChange={e => setRegRole(e.target.value)}>
                <option value="">Select Role</option>
                <option value="student">Student</option>
                <option value="lecturer">Lecturer</option>
                <option value="prl">Principal Lecturer</option>
                <option value="pl">Program Leader</option>
              </select><br /><br />
              <button type="submit">Register</button>
            </form>
            {regError && <p style={{ color: 'red' }}>{regError}</p>}
            <p>Already have an account? <button onClick={() => setIsRegistering(false)}>Login</button></p>
          </>
        ) : (
          <>
            <h2>Login</h2>
            <form onSubmit={handleLogin}>
              <input type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} /><br /><br />
              <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} /><br /><br />
              <button type="submit">Login</button>
            </form>
            {error && <p style={{ color: 'red' }}>{error}</p>}
            <p>Don't have an account? <button onClick={() => setIsRegistering(true)}>Register</button></p>
          </>
        )}
      </div>
    );
  }
  if (role === 'lecturer') {
  return (
    <div className="container mt-5">
      <h2>Lecturer Reporting Form</h2>
      <form onSubmit={handleSubmitReport}>
        <input type="text" name="faculty_name" placeholder="Faculty Name" value={formData.faculty_name} onChange={handleInputChange} /><br />
        <input type="text" name="class_name" placeholder="Class Name" value={formData.class_name} onChange={handleInputChange} /><br />
        <input type="text" name="week" placeholder="Week of Reporting" value={formData.week} onChange={handleInputChange} /><br />
        <input type="date" name="date" placeholder="Date of Lecture" value={formData.date} onChange={handleInputChange} /><br />
        <input type="text" name="course_name" placeholder="Course Name" value={formData.course_name} onChange={handleInputChange} /><br />
        <input type="text" name="course_code" placeholder="Course Code" value={formData.course_code} onChange={handleInputChange} /><br />
        <input type="text" name="lecturer_name" placeholder="Lecturer's Name" value={formData.lecturer_name} onChange={handleInputChange} /><br />
        <input type="number" name="students_present" placeholder="Students Present" value={formData.students_present} onChange={handleInputChange} /><br />
        <input type="number" name="total_registered" placeholder="Total Registered Students" value={formData.total_registered} onChange={handleInputChange} /><br />
        <input type="text" name="venue" placeholder="Venue" value={formData.venue} onChange={handleInputChange} /><br />
        <input type="time" name="scheduled_time" placeholder="Scheduled Time" value={formData.scheduled_time} onChange={handleInputChange} /><br />
        <input type="text" name="topic" placeholder="Topic Taught" value={formData.topic} onChange={handleInputChange} /><br />
        <textarea name="outcomes" placeholder="Learning Outcomes" value={formData.outcomes} onChange={handleInputChange} /><br />
        <textarea name="recommendations" placeholder="Lecturer's Recommendations" value={formData.recommendations} onChange={handleInputChange} /><br /><br />
        <button type="submit">Submit Report</button>
      </form>
    </div>
  );
}


  if (role === 'prl') {
    return (
      <div className="container mt-5">
        <h2>PRL Dashboard</h2>
        <h4>Search Reports</h4>
        <input type="text" placeholder="Lecturer name" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        <button onClick={handleSearch}>Search</button>
        <h4 className="mt-4">Report List</h4>
        <table border="1" cellPadding="5">
          <thead>
            <tr>
              <th>Lecturer</th>
              <th>Course</th>
              <th>Class</th>
              <th>Date</th>
              <th>Topic</th>
              <th>Recommendations</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((r, i) => (
              <tr key={i}>
                <td>{r.lecturer_name}</td>
                <td>{r.course_name}</td>
                <td>{r.class_name}</td>
                <td>{r.date}</td>
                <td>{r.topic}</td>
                <td>{r.recommendations}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <button className="mt-3" onClick={handleDownload}>Download Excel</button>
      </div>
    );
  }

  if (role === 'student') {
    return (
      <div className="container mt-5">
        <h2>Student Rating Form</h2>
        <form onSubmit={handleSubmitRating}>
          <input type="text" name="student_name" placeholder="Your Name" value={formData.student_name} onChange={handleInputChange} /><br />
          <input type="text" name="student_regnumber" placeholder="Reg Number" value={formData.student_regnumber} onChange={handleInputChange} /><br />
          <input type="text" name="lecturer_name" placeholder="Lecturer Name" value={formData.lecturer_name} onChange={handleInputChange} /><br />
          <input type="text" name="course_name" placeholder="Course Name" value={formData.course_name} onChange={handleInputChange} /><br />
          <select name="rating_value" value={formData.rating_value} onChange={handleInputChange}>
            <option value="">Select Rating</option>
            <option value="5">Excellent</option>
            <option value="4">Good</option>
            <option value="3">Average</option>
            <option value="2">Poor</option>
            <option value="1">Very Poor</option>
          </select><br /><br />
          <textarea name="comment" placeholder="Comments or Suggestions" value={formData.comment} onChange={handleInputChange} /><br /><br />
          <button type="submit">Submit Rating</button>
        </form>
      </div>
    );
  }

  // ✅ Replaced PL Dashboard Block Starts Here
  if (role === 'pl') {
    return (
      <div className="container mt-5">
        <h2>Program Leader Dashboard</h2>

        <h4>Filter Reports</h4>
        <select value={filterCourse} onChange={e => setFilterCourse(e.target.value)}>
          <option value="">All Courses</option>
          <option value="Diploma in Information Technology">Diploma in IT</option>
          <option value="Diploma in Business Information Technology">Diploma in BIT</option>
          <option value="Bsc Degree in Business Information Technology">BSc BIT</option>
        </select>
        <input
          type="text"
          placeholder="Week (e.g. Week 3)"
          value={filterWeek}
          onChange={e => setFilterWeek(e.target.value)}
          className="ml-2"
        />
        <button className="ml-2" onClick={handlePlFilter}>Filter</button>

        <h4 className="mt-4">Reports from PRL</h4>
        <table border="1" cellPadding="5">
          <thead>
            <tr>
              <th>Faculty</th>
              <th>Class</th>
              <th>Week</th>
              <th>Date</th>
              <th>Course</th>
              <th>Code</th>
              <th>Lecturer</th>
              <th>Present</th>
              <th>Registered</th>
              <th>Venue</th>
              <th>Time</th>
              <th>Topic</th>
              <th>Outcomes</th>
              <th>Recommendations</th>
              <th>PRL Feedback</th>
            </tr>
          </thead>
          <tbody>
            {plReports.map((r, i) => (
              <tr key={i}>
                <td>{r.faculty_name}</td>
                <td>{r.class_name}</td>
                <td>{r.week}</td>
                <td>{r.date}</td>
                <td>{r.course_name}</td>
                <td>{r.course_code}</td>
                <td>{r.lecturer_name}</td>
                <td>{r.students_present}</td>
                <td>{r.total_registered}</td>
                <td>{r.venue}</td>
                <td>{r.scheduled_time}</td>
                <td>{r.topic}</td>
                <td>{r.outcomes}</td>
                <td>{r.recommendations}</td>
                <td>{r.prl_feedback}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h4 className="mt-5">Assign Course to Lecturer</h4>
        <form onSubmit={handleAssignmentSubmit}>
          <input
            type="text"
            name="lecturer_name"
            placeholder="Lecturer Name"
            value={assignmentData.lecturer_name}
            onChange={e => setAssignmentData({ ...assignmentData, lecturer_name: e.target.value })}
          /><br />
          <input
            type="text"
            name="course_name"
            placeholder="Course Name"
            value={assignmentData.course_name}
            onChange={e => setAssignmentData({ ...assignmentData, course_name: e.target.value })}
          /><br />
          <input
            type="text"
            name="module_code"
            placeholder="Module Code"
            value={assignmentData.module_code}
            onChange={e => setAssignmentData({ ...assignmentData, module_code: e.target.value })}
          /><br /><br />
          <button type="submit">Assign Course</button>
        </form>

        <h4 className="mt-5">Lecturer Monitoring</h4>
        <table border="1" cellPadding="5">
          <thead>
            <tr>
              <th>Lecturer</th>
              <th>Course</th>
              <th>Reports Submitted</th>
            </tr>
          </thead>
          <tbody>
            {Object.values(
              plReports.reduce((acc, r) => {
                const key = `${r.lecturer_name}-${r.course_name}`;
                if (!acc[key]) {
                  acc[key] = {
                    lecturer: r.lecturer_name,
                    course: r.course_name,
                    count: 0
                  };
                }
                acc[key].count += 1;
                return acc;
              }, {})
            ).map((item, i) => (
              <tr key={i}>
                <td>{item.lecturer}</td>
                <td>{item.course}</td>
                <td>{item.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
}
export default App;
