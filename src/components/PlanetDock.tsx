import { useEffect, useRef } from 'react';
import { PLANETS } from '../data/solarSystemData';

interface PlanetDockProps {
  selectedIndex: number;
  isSunSelected: boolean;
  onSelectPlanet: (index: number) => void;
}

export function PlanetDock({
  selectedIndex,
  isSunSelected,
  onSelectPlanet,
}: PlanetDockProps) {
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (isSunSelected) return;
    const el = btnRefs.current[selectedIndex];
    if (el && window.innerWidth < 1024) {
      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [selectedIndex, isSunSelected]);

  return (
    <nav
      aria-label="Planetary bodies"
      className="no-scrollbar relative z-20 flex overflow-x-auto snap-x snap-mandatory border-t border-[#303034] bg-[#141313] lg:grid lg:grid-cols-8 lg:overflow-visible"
    >
      {PLANETS.map((planet, idx) => {
        const isActive = idx === selectedIndex && !isSunSelected;
        return (
          <button
            key={planet.id}
            ref={(node) => {
              btnRefs.current[idx] = node;
            }}
            type="button"
            onClick={() => onSelectPlanet(idx)}
            aria-current={isActive ? 'true' : undefined}
            className={[
              'min-w-[106px] shrink-0 snap-start cursor-pointer px-3 py-2.5 text-left transition-colors duration-100 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white lg:min-w-0 lg:p-3',
              idx > 0 ? 'border-l border-[#303034]' : '',
              isActive
                ? 'bg-white text-[#0C0C0E]'
                : 'bg-[#141313] text-white hover:bg-[#252427]',
            ].join(' ')}
          >
            <div className="mb-0.5 flex items-center justify-between lg:mb-1">
              <span
                className={[
                  'font-label text-[11px] font-normal uppercase leading-[14px] tracking-[0.4px]',
                  isActive ? 'text-[#0C0C0E]' : 'text-[#919095]',
                ].join(' ')}
              >
                {planet.code}
              </span>
              <span
                className="inline-block h-2 w-2"
                style={{ backgroundColor: planet.accentDot }}
                aria-hidden="true"
              />
            </div>
            <div className="font-title text-[14px] font-medium uppercase leading-[18px] truncate lg:text-[15px] lg:leading-[20px]">
              {planet.name}
            </div>
            <div
              className={[
                'font-label text-[11px] font-normal leading-[14px] tracking-[0.4px] tabular-nums',
                isActive ? 'text-[#0C0C0E]' : 'text-[#919095]',
              ].join(' ')}
            >
              {planet.au}
            </div>
          </button>
        );
      })}
    </nav>
  );
}
