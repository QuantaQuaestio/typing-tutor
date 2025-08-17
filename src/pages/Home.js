import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import OverallHeatmap from '../components/OverallHeatmap';
import { resetAllStats } from '../db/performanceDB';
import BackupControls from '../components/BackupControls';

const Home = () => {
  const navigate = useNavigate();
  const [refreshKey, setRefreshKey] = useState(0);

  const handleClick = (index) => navigate(`/typing/${index}`);

  const handleResetAll = async () => {
    await resetAllStats();
    setRefreshKey((k) => k + 1);
  };

  const handleImported = () => setRefreshKey((k) => k + 1);

  return (
    <div style={{ padding: '20px' }}>
      <h2>Select a Code Block to Practice</h2>

      {/* Overall practice heatmap (across all blocks) */}
      <OverallHeatmap days={365} refreshKey={refreshKey} />

      <div style={{ margin: '16px 0', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <button onClick={handleResetAll}>Reset All Stats</button>
        <BackupControls onImported={handleImported} />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
        {Array.from({ length: 20 }, (_, i) => (
          <button
            key={i}
            onClick={() => handleClick(i)}
            style={{ padding: '10px 20px', fontSize: '16px', cursor: 'pointer' }}
          >
            Block {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Home;


