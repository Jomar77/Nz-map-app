export type Levels = Record<string, number>;

export const total = (levels: Levels) => Object.values(levels).reduce((a, b) => a + b, 0);
