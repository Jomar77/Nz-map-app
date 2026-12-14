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
