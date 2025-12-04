import React, { useState } from 'react';
import { FileUpload } from './components/FileUpload';
import { PlateHeatmap } from './components/PlateHeatmap';

function App() {
  const [plateData, setPlateData] = useState([]);
  const [qcStates, setQcStates] = useState({});

  const handleDataLoaded = (data) => {
    setPlateData(data);
    setQcStates({}); // Reset QC states when new data is loaded
  };

  const handleCellClick = (cellId) => {
    setQcStates(prev => {
      const currentState = prev[cellId];
      let nextState;

      if (!currentState) nextState = 'fail';
      else if (currentState === 'fail') nextState = 'amber';
      else nextState = undefined; // Back to normal

      if (nextState) {
        return { ...prev, [cellId]: nextState };
      } else {
        const newState = { ...prev };
        delete newState[cellId];
        return newState;
      }
    });
  };

  const [forcePlateType, setForcePlateType] = useState(null); // '96' or '384' or null

  const getPlateDimensions = (dataLength) => {
    if (forcePlateType === '96') return { rows: 8, cols: 12, name: '96-well' };
    if (forcePlateType === '384') return { rows: 16, cols: 24, name: '384-well' };

    if (dataLength <= 96) return { rows: 8, cols: 12, name: '96-well' };
    return { rows: 16, cols: 24, name: '384-well' };
  };

  const dimensions = getPlateDimensions(plateData.length);

  return (
    <div className="app-container">
      <aside className="sidebar">
        <h1>Plate Viewer</h1>
        <p style={{ color: '#64748b', lineHeight: '1.5' }}>
          Upload a CSV file to visualize. Supports 96-well and 384-well plates.
        </p>
        <FileUpload onDataLoaded={handleDataLoaded} />

        {plateData.length > 0 && (
          <div style={{ marginTop: 'auto', fontSize: '0.875rem', color: '#64748b' }}>
            <div>Loaded {plateData.length} values</div>
            <div style={{ fontWeight: 600, color: '#2563eb', marginTop: '0.25rem' }}>
              Detected: {dimensions.name}
            </div>

            <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={() => setForcePlateType('96')}
                style={{
                  padding: '4px 8px',
                  fontSize: '0.75rem',
                  backgroundColor: dimensions.name === '96-well' ? '#2563eb' : '#e2e8f0',
                  color: dimensions.name === '96-well' ? 'white' : '#64748b',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Force 96
              </button>
              <button
                onClick={() => setForcePlateType('384')}
                style={{
                  padding: '4px 8px',
                  fontSize: '0.75rem',
                  backgroundColor: dimensions.name === '384-well' ? '#2563eb' : '#e2e8f0',
                  color: dimensions.name === '384-well' ? 'white' : '#64748b',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Force 384
              </button>
            </div>

            <div style={{ marginTop: '0.5rem', fontStyle: 'italic' }}>
              Tip: Click cells to mark QC status
            </div>
          </div>
        )}
      </aside>

      <main className="main-content">
        {plateData.length > 0 ? (
          <PlateHeatmap
            data={plateData}
            qcStates={qcStates}
            onCellClick={handleCellClick}
            dimensions={dimensions}
          />
        ) : (
          <div className="empty-state">
            <div style={{ fontSize: '4rem', marginBottom: '1rem', opacity: 0.2 }}>🧪</div>
            <h2>No Data Loaded</h2>
            <p>Upload a CSV file to see the heatmap</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
