import React, { useRef, useState } from 'react';
import { exportAllStats, importStats } from '../db/performanceDB';

const BackupControls = ({ onImported }) => {
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const handleExport = async () => {
    setBusy(true);
    setMsg('');
    try {
      const data = await exportAllStats();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStr = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `typing-tutor-backup-${dateStr}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setMsg('Export complete.');
    } catch (e) {
      setMsg(`Export failed: ${e.message}`);
    } finally {
      setBusy(false);
    }
  };

  const handleImportClick = () => fileRef.current?.click();

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-selecting same file later
    if (!file) return;

    setBusy(true);
    setMsg('');
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const res = await importStats(json, { dedupe: true });
      setMsg(`Import complete. Added ${res.added}, skipped ${res.skipped}.`);
      onImported?.(res);
    } catch (err) {
      setMsg(`Import failed: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
      <button onClick={handleExport} disabled={busy}>Export Stats</button>
      <button onClick={handleImportClick} disabled={busy}>Import Stats</button>
      <input
        ref={fileRef}
        type="file"
        accept="application/json"
        style={{ display: 'none' }}
        onChange={handleImportFile}
      />
      {msg && <span style={{ fontFamily: 'monospace' }}>{msg}</span>}
    </div>
  );
};

export default BackupControls;

