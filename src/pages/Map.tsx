import { useEffect, useRef, useState, type Dispatch, type FocusEvent, type KeyboardEvent, type SetStateAction } from 'react';
import data from '../districts.json';
import { total as scoreOf, type Levels } from '../levels';
import { shortName } from '../names';
import { LEVELS, menuKey, opensMenu, regionLabel } from '../keyboard';
import '../App.css';

type District = { id: string; name: string; d: string };
const { width, height, districts }: { width: number; height: number; districts: District[] } = data;

const fillOf = (level: number) => LEVELS.find((l) => l.level === level)?.fill ?? '#ffffff';
const MENU_WIDTH = 210;
const MENU_HEIGHT = 290; // 7 rows of 40px on touch screens

type Spot = { id: string; name: string; x: number; y: number };
// pageX/pageY: where the pointer is, or the middle of the region when opened by keyboard.
const spotAt = (pageX: number, pageY: number, d: District): Spot => ({
  id: d.id,
  name: shortName(d.name),
  x: Math.max(window.scrollX, Math.min(pageX + 12, window.scrollX + window.innerWidth - MENU_WIDTH)),
  y: Math.max(window.scrollY, Math.min(pageY + 12, window.scrollY + window.innerHeight - MENU_HEIGHT)),
});
const spotOfElement = (el: Element, d: District) => {
  const r = el.getBoundingClientRect();
  return spotAt(r.left + r.width / 2 + window.scrollX, r.top + r.height / 2 + window.scrollY, d);
};

type Props = { levels: Levels; setLevels: Dispatch<SetStateAction<Levels>> };

const NZMap = ({ levels, setLevels }: Props) => {
  const [menu, setMenu] = useState<Spot | null>(null);
  const [hover, setHover] = useState<Spot | null>(null);
  const regions = useRef<Record<string, SVGPathElement | null>>({});
  const options = useRef<(HTMLDivElement | null)[]>([]);
  const total = scoreOf(levels);
  const menuLevel = menu ? levels[menu.id] ?? 0 : 0;
  const menuIndex = LEVELS.findIndex((l) => l.level === menuLevel);

  // When the menu opens, focus its checked level so arrow keys work at once.
  useEffect(() => {
    if (menu) options.current[menuIndex]?.focus();
  }, [menu?.id]); // only on open or a new region, not on every arrow press

  const setLevel = (level: number) => {
    if (menu) setLevels((prev) => ({ ...prev, [menu.id]: level }));
  };
  const close = (refocus: boolean) => {
    if (refocus && menu) regions.current[menu.id]?.focus();
    setMenu(null);
  };
  const pick = (level: number) => {
    setLevel(level);
    close(true);
  };

  const onRegionKey = (e: KeyboardEvent<SVGPathElement>, d: District) => {
    if (!opensMenu(e.key)) return;
    e.preventDefault();
    setHover(null);
    setMenu(spotOfElement(e.currentTarget, d));
  };
  const onMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const action = menuKey(e.key, menuIndex);
    if (!action) return;
    e.preventDefault();
    if ('move' in action) {
      setLevel(LEVELS[action.move].level);
      options.current[action.move]?.focus();
    } else {
      close(true);
    }
  };
  // Tabbing out of the menu closes it, as a click outside does.
  const onMenuBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) close(false);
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
            ref={(el) => { regions.current[d.id] = el; }}
            tabIndex={0}
            role="button"
            aria-label={regionLabel(shortName(d.name), levels[d.id] ?? 0)}
            aria-haspopup="true"
            aria-expanded={menu?.id === d.id}
            onKeyDown={(e) => onRegionKey(e, d)}
            onClick={(e) => { e.stopPropagation(); setMenu(spotAt(e.pageX, e.pageY, d)); }}
            onPointerMove={(e) => e.pointerType === 'mouse' && setHover(spotAt(e.pageX, e.pageY, d))}
            onMouseLeave={() => setHover(null)}
          />
        ))}
      </svg>
      {menu && (
        <div
          className="level-menu"
          style={{ position: 'absolute', left: menu.x, top: menu.y }}
          role="radiogroup"
          aria-labelledby="level-menu-name"
          onKeyDown={onMenuKey}
          onBlur={onMenuBlur}
        >
          <div className="menu-header" id="level-menu-name">{menu.name}</div>
          {LEVELS.map(({ level, label }, i) => (
            <div
              key={level}
              ref={(el) => { options.current[i] = el; }}
              className={`level-${level}`}
              role="radio"
              aria-checked={level === menuLevel}
              tabIndex={level === menuLevel ? 0 : -1}
              onClick={() => pick(level)}
            >
              {label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NZMap;
