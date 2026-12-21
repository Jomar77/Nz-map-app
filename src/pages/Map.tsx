import { useState, type Dispatch, type MouseEvent, type SetStateAction } from 'react';
import data from '../districts.json';
import { total as scoreOf, type Levels } from '../levels';
import { shortName } from '../names';
import '../App.css';

type District = { id: string; name: string; d: string };
const { width, height, districts }: { width: number; height: number; districts: District[] } = data;

const LEVELS = [
  { level: 5, label: 'Lived there', fill: '#e84c3d' },
  { level: 4, label: 'Stayed there', fill: '#d58337' },
  { level: 3, label: 'Visited there', fill: '#f3c218' },
  { level: 2, label: 'Alighted there', fill: '#30cc70' },
  { level: 1, label: 'Passed there', fill: '#3598db' },
  { level: 0, label: 'Never been there', fill: '#ffffff' },
];
const fillOf = (level: number) => LEVELS.find((l) => l.level === level)?.fill ?? '#ffffff';
const MENU_WIDTH = 210;
const MENU_HEIGHT = 290; // 7 rows of 40px on touch screens

type Spot = { id: string; name: string; x: number; y: number };
const spotAt = (e: MouseEvent, d: District): Spot => ({
  id: d.id,
  name: shortName(d.name),
  x: Math.max(window.scrollX, Math.min(e.pageX + 12, window.scrollX + window.innerWidth - MENU_WIDTH)),
  y: Math.max(window.scrollY, Math.min(e.pageY + 12, window.scrollY + window.innerHeight - MENU_HEIGHT)),
});

type Props = { levels: Levels; setLevels: Dispatch<SetStateAction<Levels>> };

const NZMap = ({ levels, setLevels }: Props) => {
  const [menu, setMenu] = useState<Spot | null>(null);
  const [hover, setHover] = useState<Spot | null>(null);
  const total = scoreOf(levels);

  const pick = (level: number) => {
    if (menu) setLevels((prev) => ({ ...prev, [menu.id]: level }));
    setMenu(null);
  };

  return (
    <div>
      {hover && !menu && (
        <span className="map-tooltip" style={{ left: hover.x, top: hover.y }}>{hover.name}</span>
      )}
      <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${width} ${height}`} onClick={() => setMenu(null)}>
        <text x={40} y={90} fontSize={38} fontWeight="bold">New Zealand Level {total}</text>
        <text x={40} y={height - 30} fontSize={22} fill="#555">nz-map.jncrd.dev</text>
        {LEVELS.map(({ level, label, fill }, i) => (
          <g key={level} transform={`translate(40 ${140 + i * 58})`}>
            <rect width={42} height={42} rx={5} fill={fill} stroke="#000" />
            <text x={56} y={31} fontSize={28}>{label}</text>
          </g>
        ))}
        {districts.map((d) => (
          <path
            key={d.id}
            className="province-layer"
            d={d.d}
            fill={fillOf(levels[d.id] ?? 0)}
            stroke="#000"
            strokeWidth={1}
            strokeLinejoin="round"
            fillRule="evenodd"
            vectorEffect="non-scaling-stroke"
            onClick={(e) => { e.stopPropagation(); setMenu(spotAt(e, d)); }}
            onPointerMove={(e) => e.pointerType === 'mouse' && setHover(spotAt(e, d))}
            onMouseLeave={() => setHover(null)}
          />
        ))}
      </svg>
      {menu && (
        <div className="level-menu" style={{ position: 'absolute', left: menu.x, top: menu.y }}>
          <div className="menu-header">{menu.name}</div>
          {LEVELS.map(({ level, label }) => (
            <div key={level} className={`level-${level}`} onClick={() => pick(level)}>{label}</div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NZMap;
