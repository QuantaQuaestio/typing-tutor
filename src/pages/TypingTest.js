import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import snippets from '../data/snippets';
import CodeDisplay from '../components/CodeDisplay';
import CodeInput from '../components/CodeEditor';
import PerformanceStats from '../components/PerformanceStats';
import { savePerformance } from '../db/performanceDB';
import BlockHeatmap from '../components/BlockHeatmap';

const TypingTest = () => {
  const { id } = useParams();
  const blockId = parseInt(id, 10);
  const codeSnippet = snippets[blockId];

  const [typed, setTyped] = useState('');
  const [startTime, setStartTime] = useState(null);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    // Reset state when block changes (direct URL nav)
    setTyped('');
    setStartTime(null);
    setWpm(0);
    setAccuracy(100);
    setFinished(false);
  }, [blockId]);

  useEffect(() => {
    if (typed.length === 1 && !startTime) {
      setStartTime(Date.now());
    }

    if (!finished && typed === codeSnippet) {
      const endTime = Date.now();
      const minutes = (endTime - startTime) / 60000;
      const words = codeSnippet.split(/\s+/).length;
      const calculatedWPM = Math.max(0, Math.round(words / Math.max(minutes, 1e-6)));

      let correct = 0;
      for (let i = 0; i < typed.length; i++) {
        if (typed[i] === codeSnippet[i]) correct++;
      }
      const calculatedAccuracy = Math.round((correct / codeSnippet.length) * 100);

      setWpm(calculatedWPM);
      setAccuracy(calculatedAccuracy);
      setFinished(true);
      savePerformance(blockId, calculatedWPM, calculatedAccuracy);
    }
  }, [typed, finished, startTime, codeSnippet, blockId]);

  if (!codeSnippet) return <div>Code block not found.</div>;

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace' }}>
      <h2>Typing Block #{blockId + 1}</h2>

      <CodeDisplay reference={codeSnippet} typed={typed} />
      <CodeInput value={typed} onChange={setTyped} />

      <div style={{ marginTop: '10px' }}>
        <p><strong>WPM:</strong> {wpm}</p>
        <p><strong>Accuracy:</strong> {accuracy}%</p>
      </div>

      <PerformanceStats blockId={blockId} />

      {/* New: calendar heatmap of attempts for this block */}
      <BlockHeatmap blockId={blockId} />
    </div>
  );
};

export default TypingTest;

