import React from 'react';

function DownloadButton() {
  const handleDownload = () => {
    window.open('http://localhost:3001/api/download-report', '_blank');
  };

  return (
    <div className="container mt-4">
      <button onClick={handleDownload} className="btn btn-success">
        Download Excel Report
      </button>
    </div>
  );
}

export default DownloadButton;
