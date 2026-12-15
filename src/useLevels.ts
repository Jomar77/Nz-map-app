import { useEffect, useState } from 'react';
import data from './districts.json';
import { decode, encode, type Levels } from './levels';

const ids = data.districts.map((d) => d.id);
const KEY = 'nz-map-levels-v1';

const load = (): Levels => {
  try {
    const saved = localStorage.getItem(KEY);
    const levels = decode(saved, ids);
    if (saved && !levels) localStorage.removeItem(KEY); // from an older map or hand-edited
    return levels ?? {};
  } catch {
    return {}; // storage blocked
  }
};

export const useLevels = () => {
  const [levels, setLevels] = useState<Levels>(load);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, encode(levels, ids));
    } catch {
      // storage blocked or full: the map still works, it just isn't kept
    }
  }, [levels]);
  return [levels, setLevels] as const;
};
