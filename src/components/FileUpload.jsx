import React, { useCallback } from 'react';
import Papa from 'papaparse';

export function FileUpload({ onDataLoaded }) {
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    Papa.parse(file, {
      complete: (results) => {
        const rows = results.data; // Array of arrays
        const allValues = [];

        if (rows.length === 0) return;

        let valueColIndex = -1;
        let startRowIndex = 0;

        // Check first row for headers
        const firstRow = rows[0].map(cell => String(cell).toLowerCase().trim());
        const valueIndex = firstRow.indexOf('value');

        if (valueIndex !== -1) {
          valueColIndex = valueIndex;
          startRowIndex = 1; // Skip header
        }

        // If we found a 'value' column, extract from there
        if (valueColIndex !== -1) {
          for (let i = startRowIndex; i < rows.length; i++) {
            const val = rows[i][valueColIndex];
            const num = parseFloat(val);
            if (!isNaN(num)) {
              allValues.push(num);
            }
          }
        } else {
          // Fallback: Flatten everything, but try to be smart about skipping non-numeric headers
          // Existing logic for matrix/list
          // Heuristic: Check if first row is 1, 2, 3... (Column Headers)
          let matrixStartIndex = 0;
          if (rows.length > 0) {
            const firstRowVals = rows[0];
            // Count how many small integers are in the first row
            const integerCount = firstRowVals.filter(val => {
              const num = parseFloat(val);
              return !isNaN(num) && Number.isInteger(num) && num > 0 && num <= 48;
            }).length;

            if (integerCount > firstRowVals.length / 2) {
              matrixStartIndex = 1;
            }
          }

          for (let i = matrixStartIndex; i < rows.length; i++) {
            rows[i].forEach(val => {
              const num = parseFloat(val);
              if (!isNaN(num)) {
                allValues.push(num);
              }
            });
          }
        }

        if (allValues.length > 0) {
          onDataLoaded(allValues);
        } else {
          alert('No valid numeric data found in CSV');
        }
      },
      header: false,
      skipEmptyLines: true,
    });
  };

  return (
    <div className="upload-area">
      <label htmlFor="file-upload" style={{ cursor: 'pointer', display: 'block' }}>
        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📂</div>
        <strong>Upload CSV</strong>
        <p>Drag & drop or click to select</p>
      </label>
      <input
        id="file-upload"
        type="file"
        accept=".csv"
        onChange={handleFileUpload}
        style={{ display: 'none' }}
      />
    </div>
  );
}
