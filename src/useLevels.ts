import { useEffect, useState } from 'react';
import data from './districts.json';
import { decode, encode, type Levels } from './levels';

const ids = data.districts.map((d) => d.id);
const KEY = 'nz-map-levels-v1';
const VERSION = '1';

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

const loadShared = (): Levels | null => {
  const params = new URLSearchParams(window.location.search);
  return params.get('v') === VERSION ? decode(params.get('l'), ids) : null;
};

const clearLink = () => window.history.replaceState(null, '', window.location.pathname);

export const shareUrl = (levels: Levels) =>
  `${window.location.origin}${window.location.pathname}?v=${VERSION}&l=${encode(levels, ids)}`;

export const useLevels = () => {
  // A shared link wins over saved data. If the visitor has a saved map of
  // their own, show the shared one without saving until they choose.
  const [start] = useState(() => {
    const shared = loadShared();
    const saved = loadSaved();
    if (shared && !saved) clearLink();
    return { shared, saved, levels: shared ?? saved ?? {}, viewing: Boolean(shared && saved) };
  });
  const [levels, setLevels] = useState<Levels>(start.levels);
  const [viewingShared, setViewingShared] = useState(start.viewing);

  useEffect(() => {
    if (viewingShared) return;
    try {
      localStorage.setItem(KEY, encode(levels, ids));
    } catch {
      // storage blocked or full: the map still works, it just isn't kept
    }
  }, [levels, viewingShared]);

  const showMine = () => {
    setLevels(loadSaved() ?? {});
    setViewingShared(false);
    clearLink();
  };
  const keepShared = () => {
    setViewingShared(false);
    clearLink();
  };

  return { levels, setLevels, viewingShared, showMine, keepShared };
};
