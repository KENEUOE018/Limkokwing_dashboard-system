import React, { useState } from 'react';
import axios from 'axios';

function SearchReport() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);

  const handleSearch = async () => {
    try {
      const res = await axios.get(`http://localhost:3001/api/search-report?lecturer_name=${query}`);
      setResults(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="container mt-4">
      <h2>Search Reports by Lecturer</h2>
      <input
        type="text"
        value={query}
        onChange={e => setQuery(e.target.value)}
        className="form-control mb-2"
        placeholder="Enter lecturer name"
      />
      <button onClick={handleSearch} className="btn btn-primary mb-3">Search</button>

      <ul className="list-group">
        {results.map(report => (
          <li key={report.id} className="list-group-item">
            {report.lecturer_name} – {report.course_name} – {report.date}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default SearchReport;
