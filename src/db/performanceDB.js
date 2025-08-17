import Dexie from 'dexie';

const db = new Dexie('TypingTutorDB');

db.version(1).stores({
  performances: '++id, blockId, timestamp, wpm, accuracy',
});

export const savePerformance = async (blockId, wpm, accuracy) => {
  await db.performances.add({
    blockId,
    wpm,
    accuracy,
    timestamp: Date.now(),
  });
};

export const getPerformancesForBlock = async (blockId) => {
  return db.performances
    .where('blockId')
    .equals(blockId)
    .reverse()
    .sortBy('timestamp');
};

export const getAllPerformances = async () => {
  return db.performances.orderBy('timestamp').toArray();
};

export const resetBlockStats = async (blockId) => {
  await db.performances.where('blockId').equals(blockId).delete();
};

export const resetAllStats = async () => {
  await db.performances.clear();
};

/** Backup all stats as a portable JSON (drops 'id' to avoid collisions) */
export const exportAllStats = async () => {
  const performances = await db.performances.toArray();
  return {
    type: 'typing-tutor-backup',
    version: 1,
    exportedAt: Date.now(),
    performances: performances.map(({ id, ...rest }) => rest),
  };
};

/**
 * Import stats from a backup JSON.
 * - Dedupes by (blockId|timestamp|wpm|accuracy) to avoid duplicates.
 * - Preserves timestamps as-is.
 */
export const importStats = async (payload, { dedupe = true } = {}) => {
  if (
    !payload ||
    payload.type !== 'typing-tutor-backup' ||
    !Array.isArray(payload.performances)
  ) {
    throw new Error('Invalid backup file format.');
  }

  const incoming = payload.performances;

  let toAdd = incoming;
  if (dedupe) {
    const existing = await db.performances.toArray();
    const key = (r) => `${r.blockId}|${r.timestamp}|${r.wpm}|${r.accuracy}`;
    const existingKeys = new Set(existing.map(key));
    toAdd = incoming.filter((r) => !existingKeys.has(key(r)));
  }

  if (toAdd.length === 0) {
    return { added: 0, skipped: incoming.length };
  }

  await db.performances.bulkAdd(toAdd);
  return { added: toAdd.length, skipped: incoming.length - toAdd.length };
};

export default db;

