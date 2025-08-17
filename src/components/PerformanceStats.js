import React, { useEffect, useState } from 'react';
import {
  getPerformancesForBlock,
  resetBlockStats
} from '../db/performanceDB';

const PerformanceStats = ({ blockId }) => {
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    const fetchStats = async () => {
      const data = await getPerformancesForBlock(blockId);
      setEntries(data);
    };
    fetchStats();
  }, [blockId]);

  const handleReset = async () => {
    await resetBlockStats(blockId);
    setEntries([]);
  };

  if (!entries.length) return null;

  return (
    <div style={{ marginTop: '20px' }}>
      <h4>Past Performances (Block {parseInt(blockId) + 1})</h4>
      <ul>
        {entries.map((entry) => (
          <li key={entry.id}>
            {new Date(entry.timestamp).toLocaleString()} — WPM: {entry.wpm}, Accuracy: {entry.accuracy}%
          </li>
        ))}
      </ul>
      <button onClick={handleReset} style={{ marginTop: '10px' }}>
        Reset Block Stats
      </button>
    </div>
  );
};

export default PerformanceStats;

