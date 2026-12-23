// Keyboard and screen reader support for the map (#15). Pure so it can be tested
// without a browser; Map.tsx wires it to the regions and the level menu.

export const LEVELS = [
  { level: 5, label: 'Lived there', fill: '#e84c3d' },
  { level: 4, label: 'Stayed there', fill: '#d58337' },
  { level: 3, label: 'Visited there', fill: '#f3c218' },
  { level: 2, label: 'Alighted there', fill: '#30cc70' },
  { level: 1, label: 'Passed there', fill: '#3598db' },
  { level: 0, label: 'Never been there', fill: '#ffffff' },
];

const labelOf = (level: number) => LEVELS.find((l) => l.level === level)?.label ?? LEVELS[LEVELS.length - 1].label;

// What a screen reader says for a region, e.g. "Waikato, visited there".
export const regionLabel = (name: string, level: number) => `${name}, ${labelOf(level).toLowerCase()}`;

export const opensMenu = (key: string) => key === 'Enter' || key === ' ';

// The level menu is a radio group: arrows move (and choose), Home and End jump,
// Enter, Space, Escape and Tab close it and hand focus back to the region.
export type MenuAction = { move: number } | { close: true } | null;

export const menuKey = (key: string, index: number): MenuAction => {
  const n = LEVELS.length;
  switch (key) {
    case 'ArrowDown':
    case 'ArrowRight':
      return { move: (index + 1) % n };
    case 'ArrowUp':
    case 'ArrowLeft':
      return { move: (index - 1 + n) % n };
    case 'Home':
      return { move: 0 };
    case 'End':
      return { move: n - 1 };
    case 'Escape':
    case 'Tab':
    case 'Enter':
    case ' ':
      return { close: true };
    default:
      return null;
  }
};
