import React from 'react';

export function PlateHeatmap({ data, qcStates = {}, onCellClick, dimensions = { rows: 8, cols: 12 } }) {
    // Generate row labels dynamically
    const rows = Array.from({ length: dimensions.rows }, (_, i) => String.fromCharCode(65 + i));
    const cols = Array.from({ length: dimensions.cols }, (_, i) => i + 1);

    // Calculate min and max for color scaling
    const minVal = Math.min(...data);
    const maxVal = Math.max(...data);
    const range = maxVal - minVal || 1; // Avoid division by zero

    const getColor = (value, qcState) => {
        if (qcState === 'fail') return '#ef4444'; // Red
        if (qcState === 'amber') return '#f59e0b'; // Amber

        // Normalize value between 0 and 1
        const normalized = (value - minVal) / range;
        // Interpolate between Yellow (60), Green (120), and Blue (200)
        // Map normalized value (0-1) to Hue (60-200)
        const hue = 60 + (normalized * 140);
        // Keep lightness relatively high for readability, maybe darken slightly for blue
        const lightness = 90 - (normalized * 40); // 90 -> 50
        return `hsl(${hue}, 80%, ${lightness}%)`;
    };

    const getTextColor = (value, qcState) => {
        if (qcState === 'fail' || qcState === 'amber') return 'white';
        const normalized = (value - minVal) / range;
        return normalized > 0.6 ? 'white' : '#1e293b';
    };

    // Helper to get value at specific index (row-major order)
    const getValue = (rowIndex, colIndex) => {
        const index = rowIndex * dimensions.cols + colIndex;
        return data[index];
    };

    const isHighDensity = dimensions.cols > 12;

    return (
        <div className="plate-container">
            <div
                className="plate-grid"
                style={{
                    gridTemplateColumns: `30px repeat(${dimensions.cols}, 1fr)`,
                    gap: isHighDensity ? '1px' : '4px'
                }}
            >
                {/* Header Row */}
                <div className="header-cell"></div> {/* Top-left corner empty */}
                {cols.map(col => (
                    <div key={col} className="header-cell" style={{ fontSize: isHighDensity ? '0.7rem' : '0.875rem' }}>{col}</div>
                ))}

                {/* Rows */}
                {rows.map((rowLabel, rowIndex) => (
                    <React.Fragment key={rowLabel}>
                        <div className="row-label" style={{ fontSize: isHighDensity ? '0.7rem' : '0.875rem' }}>{rowLabel}</div>
                        {cols.map((_, colIndex) => {
                            const value = getValue(rowIndex, colIndex);
                            const hasValue = value !== undefined;
                            const cellId = `${rowIndex}-${colIndex}`;
                            const qcState = qcStates[cellId];

                            return (
                                <div
                                    key={cellId}
                                    className="well"
                                    style={{
                                        backgroundColor: hasValue ? getColor(value, qcState) : '#f1f5f9',
                                        color: hasValue ? getTextColor(value, qcState) : '#cbd5e1',
                                        cursor: hasValue ? 'pointer' : 'default',
                                        width: isHighDensity ? '28px' : '40px',
                                        height: isHighDensity ? '28px' : '40px',
                                        fontSize: isHighDensity ? '0.65rem' : '0.75rem',
                                    }}
                                    onClick={() => hasValue && onCellClick && onCellClick(cellId)}
                                    title={hasValue ? `Well ${rowLabel}${colIndex + 1}: ${value}${qcState ? ` (${qcState.toUpperCase()})` : ''}` : 'Empty'}
                                >
                                    {hasValue ? value : '-'}
                                </div>
                            );
                        })}
                    </React.Fragment>
                ))}
            </div>

            {/* QC Legend */}
            <div className="qc-legend" style={{ marginTop: '1.5rem', display: 'flex', gap: '1.5rem', justifyContent: 'center', fontSize: '0.875rem', color: '#64748b' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#ef4444' }}></div>
                    <span>Fail (Click once)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#f59e0b' }}></div>
                    <span>Under-represented (Click twice)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'linear-gradient(to right, hsl(60, 80%, 90%), hsl(130, 80%, 70%), hsl(200, 80%, 50%))' }}></div>
                    <span>Normal (Yellow -&gt; Green -&gt; Blue)</span>
                </div>
            </div>
        </div>
    );
}
