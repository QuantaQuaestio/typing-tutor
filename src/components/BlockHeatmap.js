import React, { useEffect, useMemo, useState } from 'react';
import CalendarHeatmap from 'react-calendar-heatmap';
import 'react-calendar-heatmap/dist/styles.css';
import './BlockHeatmap.css';
import { getPerformancesForBlock } from '../db/performanceDB';

// Bucket timestamps to **local** midnight (ms)
const localMidnightMs = (ts) => {
  const d = new Date(ts);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
};

// Format a Date to local YYYY-MM-DD (no UTC conversion)
const ymdLocal = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Safely label whatever the lib gives us (Date | string | number)
const labelFor = (v) => {
  if (!v || !v.date) return '';
  if (v.date instanceof Date) {
    return `${ymdLocal(v.date)}: ${v.count || 0} attempt${(v.count || 0) === 1 ? '' : 's'}`;
  }
  if (typeof v.date === 'string') {
    return `${v.date.slice(0, 10)}: ${v.count || 0} attempt${(v.count || 0) === 1 ? '' : 's'}`;
  }
  const d = new Date(v.date);
  if (Number.isNaN(d.getTime())) return '';
  return `${ymdLocal(d)}: ${v.count || 0} attempt${(v.count || 0) === 1 ? '' : 's'}`;
};

const BlockHeatmap = ({ blockId, days = 180 }) => {
  const [values, setValues] = useState([]);

  useEffect(() => {
    const run = async () => {
      const entries = await getPerformancesForBlock(blockId);

      // Count attempts per local day
      const counts = new Map();
      for (const e of entries) {
        const key = localMidnightMs(e.timestamp);
        counts.set(key, (counts.get(key) || 0) + 1);
      }

      // Convert to array (use Date objects to avoid UTC shifts)
      const vals = Array.from(counts.entries()).map(([ms, count]) => ({
        date: new Date(ms),
        count,
      }));

      setValues(vals);
    };
    run();
  }, [blockId]);

  // Local midnight range
  const endDate = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const startDate = useMemo(() => {
    const d = new Date(endDate);
    d.setDate(d.getDate() - (days - 1));
    return d;
  }, [days, endDate]);

  return (
    <div style={{ marginTop: 24 }}>
      <h4>Practice Heatmap (Block {blockId + 1})</h4>
      <CalendarHeatmap
        startDate={startDate}
        endDate={endDate}
        values={values}
        titleForValue={labelFor}
        classForValue={(v) => {
          if (!v || !v.count) return 'color-empty';
          if (v.count >= 4) return 'color-scale-4';
          if (v.count === 3) return 'color-scale-3';
          if (v.count === 2) return 'color-scale-2';
          return 'color-scale-1';
        }}
        showWeekdayLabels
      />
    </div>
  );
};

export default BlockHeatmap;

