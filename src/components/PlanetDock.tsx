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
  return (
    <nav
      aria-label="Planetary bodies"
      className="relative z-20 grid grid-cols-2 border-t border-[#303034] bg-[#141313] sm:grid-cols-4 lg:grid-cols-8"
    >
      {PLANETS.map((planet, idx) => {
        const isActive = idx === selectedIndex && !isSunSelected;
        return (
          <button
            key={planet.id}
            type="button"
            onClick={() => onSelectPlanet(idx)}
            aria-current={isActive ? 'true' : undefined}
            className={[
              'cursor-pointer p-3 text-left transition-colors duration-100 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white',
              'border-b border-[#303034] lg:border-b-0',
              idx % 2 !== 0 ? 'border-l border-[#303034]' : 'sm:border-l sm:first:border-l-0',
              idx > 0 ? 'lg:border-l lg:border-[#303034]' : '',
              isActive
                ? 'bg-white text-[#0C0C0E]'
                : 'bg-[#141313] text-white hover:bg-[#252427]',
            ].join(' ')}
          >
            <div className="mb-1 flex items-center justify-between">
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
            <div className="font-title text-[15px] font-medium uppercase leading-[20px] truncate">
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
