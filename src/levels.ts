export type Levels = Record<string, number>;

export const total = (levels: Levels) => Object.values(levels).reduce((a, b) => a + b, 0);

// One digit 0-5 per district, in the order of `ids` (Stats NZ code order).
export const encode = (levels: Levels, ids: string[]) => ids.map((id) => levels[id] ?? 0).join('');

export const decode = (code: string | null, ids: string[]): Levels | null => {
  if (!code || code.length !== ids.length || !/^[0-5]+$/.test(code)) return null;
  const levels: Levels = {};
  ids.forEach((id, i) => {
    if (code[i] !== '0') levels[id] = Number(code[i]);
  });
  return levels;
};

// Share links: ?v=1&l=<one digit per district>. The version lets the encoding change later.
const SHARE_VERSION = '1';

export const shareQuery = (levels: Levels, ids: string[]) => `v=${SHARE_VERSION}&l=${encode(levels, ids)}`;

export const readShare = (search: string, ids: string[]): Levels | null => {
  const params = new URLSearchParams(search);
  if (params.get('v') !== SHARE_VERSION) return null;
  return decode(params.get('l'), ids);
};

export const removeShare = (search: string) => {
  const params = new URLSearchParams(search);
  params.delete('v');
  params.delete('l');
  const rest = params.toString();
  return rest ? `?${rest}` : '';
};

const sameMap = (a: Levels, b: Levels) =>
  Object.keys({ ...a, ...b }).every((id) => (a[id] ?? 0) === (b[id] ?? 0));

// What the page opens with. A share link wins over saved data; a visitor with a
// different map of their own sees the shared one and chooses (viewingShared).
export const startState = (shared: Levels | null, saved: Levels | null) => {
  if (!shared) return { levels: saved ?? {}, viewingShared: false };
  const hasOwnMap = saved !== null && total(saved) > 0;
  return { levels: shared, viewingShared: hasOwnMap && !sameMap(saved, shared) };
};

// The page's own address with only the share code as its query.
export const shareUrl = (pageUrl: string, levels: Levels, ids: string[]) => {
  const url = new URL(pageUrl);
  url.search = shareQuery(levels, ids);
  url.hash = '';
  return url.toString();
};
