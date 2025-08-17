import React, { useEffect, useMemo, useState } from 'react';
import CalendarHeatmap from 'react-calendar-heatmap';
import 'react-calendar-heatmap/dist/styles.css';
import './BlockHeatmap.css';
import { getAllPerformances } from '../db/performanceDB';

const localMidnightMs = (ts) => {
  const d = new Date(ts);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
};

const ymdLocal = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const FIRST_EIGHT = new Set([0,1,2,3,4,5,6,7]);

const labelFor = (v) => {
  if (!v || !v.date) return '';
  const dateStr =
    v.date instanceof Date
      ? ymdLocal(v.date)
      : typeof v.date === 'string'
      ? v.date.slice(0, 10)
      : (() => {
          const d = new Date(v.date);
          return Number.isNaN(d.getTime()) ? '' : ymdLocal(d);
        })();

  if (!dateStr) return '';
  const base = `${dateStr}: ${v.count || 0} attempt${(v.count || 0) === 1 ? '' : 's'}`;
  return v.hasAllFirst8 ? `${base} — all first 8 ✅` : base;
};

/**
 * Overall practice heatmap (all blocks), grouped by local day.
 * Golden cell when every of the first 8 blocks (0–7) has ≥1 attempt that day.
 */
const OverallHeatmap = ({ days = 180, refreshKey = 0 }) => {
  const [values, setValues] = useState([]);

  useEffect(() => {
    let alive = true;
    (async () => {
      const entries = await getAllPerformances();

      // Build per-day aggregates: count + set of blockIds practiced that day
      const dayMap = new Map(); // key: localMidnightMs, val: { count, blocks:Set }
      for (const e of entries) {
        const key = localMidnightMs(e.timestamp);
        let rec = dayMap.get(key);
        if (!rec) {
          rec = { count: 0, blocks: new Set() };
          dayMap.set(key, rec);
        }
        rec.count += 1;
        if (typeof e.blockId === 'number') rec.blocks.add(e.blockId);
      }

      const vals = Array.from(dayMap.entries()).map(([ms, rec]) => {
        // Check coverage of first 8 blocks
        let all8 = true;
        for (const b of FIRST_EIGHT) {
          if (!rec.blocks.has(b)) { all8 = false; break; }
        }
        return {
          date: new Date(ms),
          count: rec.count,
          blocksCount: rec.blocks.size,
          hasAllFirst8: all8,
        };
      });

      if (alive) setValues(vals);
    })();
    return () => { alive = false; };
  }, [refreshKey]);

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
      <h3>Overall Practice Heatmap</h3>
      <CalendarHeatmap
        startDate={startDate}
        endDate={endDate}
        values={values}
        titleForValue={labelFor}
        classForValue={(v) => {
          if (!v) return 'color-empty';
          if (v.hasAllFirst8) return 'color-gold'; // ← special highlight
          if (!v.count) return 'color-empty';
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

export default OverallHeatmap;

