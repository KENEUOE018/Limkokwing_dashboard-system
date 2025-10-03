import React, { useEffect, useState } from 'react';
import axios from 'axios';

function ReportList() {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:3001/api/reports')
      .then(res => setReports(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="container mt-4">
      <h2>Submitted Reports</h2>
      <table className="table table-bordered">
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
          {reports.map(report => (
            <tr key={report.id}>
              <td>{report.lecturer_name}</td>
              <td>{report.course_name}</td>
              <td>{report.class_name}</td>
              <td>{report.date}</td>
              <td>{report.topic}</td>
              <td>{report.recommendations}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ReportList;
