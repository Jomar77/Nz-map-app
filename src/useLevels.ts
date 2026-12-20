import { useEffect, useState } from 'react';
import data from './districts.json';
import { decode, encode, readShare, removeShare, shareUrl, startState, type Levels } from './levels';

const ids = data.districts.map((d) => d.id);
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

const save = (levels: Levels): boolean => {
  try {
    localStorage.setItem(KEY, encode(levels, ids));
    return true;
  } catch {
    return false; // storage blocked or full: the map still works, it just isn't kept
  }
};

const dropShareFromUrl = () => {
  const { pathname, search, hash } = window.location;
  const rest = removeShare(search);
  if (rest !== search) window.history.replaceState(null, '', pathname + rest + hash);
};

export const useLevels = () => {
  const [start] = useState(() => startState(readShare(window.location.search, ids), loadSaved()));
  const [levels, setLevels] = useState<Levels>(start.levels);
  const [viewingShared, setViewingShared] = useState(start.viewingShared);

  // Nothing is saved while a shared map is on screen. Once it's saved, the link has done its job,
  // so it leaves the address bar; if storage is blocked it stays, so a reload still shows the map.
  useEffect(() => {
    if (!viewingShared && save(levels)) dropShareFromUrl();
  }, [levels, viewingShared]);

  const keepOwnMap = () => {
    setLevels(loadSaved() ?? {});
    setViewingShared(false);
  };
  const adoptSharedMap = () => setViewingShared(false);

  const linkToMap = () => shareUrl(window.location.href, levels, ids);

  return { levels, setLevels, viewingShared, keepOwnMap, adoptSharedMap, linkToMap };
};
