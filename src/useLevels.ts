import { useEffect, useState } from 'react';
import data from './districts.json';
import { decode, encode, readShare, type Levels } from './levels';

export const ids = data.districts.map((d) => d.id);
const KEY = 'nz-map-levels-v1';

const loadSaved = (): Levels | null => {
  try {
    const saved = localStorage.getItem(KEY);
    const levels = decode(saved, ids);
    if (saved && !levels) localStorage.removeItem(KEY); // from an older map or hand-edited
    return levels;
  } catch {
    return null; // storage blocked
  }
};

const save = (levels: Levels) => {
  try {
    localStorage.setItem(KEY, encode(levels, ids));
  } catch {
    // storage blocked or full: the map still works, it just isn't kept
  }
};

const dropShareFromUrl = () => window.history.replaceState(null, '', window.location.pathname + window.location.hash);

const sameMap = (a: Levels, b: Levels) => encode(a, ids) === encode(b, ids);

export const useLevels = () => {
  // A share link wins over saved data. If the visitor has a different map of their own,
  // they see the shared one with a choice, and nothing is saved until they choose.
  const [start] = useState(() => {
    const shared = readShare(window.location.search, ids);
    const saved = loadSaved();
    if (!shared) return { levels: saved ?? {}, saved, viewingShared: false };
    if (!saved || sameMap(saved, shared)) {
      dropShareFromUrl();
      return { levels: shared, saved, viewingShared: false };
    }
    return { levels: shared, saved, viewingShared: true };
  });
  const [levels, setLevels] = useState<Levels>(start.levels);
  const [viewingShared, setViewingShared] = useState(start.viewingShared);

  useEffect(() => {
    if (!viewingShared) save(levels);
  }, [levels, viewingShared]);

  const keepOwnMap = () => {
    setLevels(start.saved ?? {});
    setViewingShared(false);
    dropShareFromUrl();
  };
  const adoptSharedMap = () => {
    setViewingShared(false);
    dropShareFromUrl();
  };

  return { levels, setLevels, viewingShared, keepOwnMap, adoptSharedMap };
};
