import { SPEED_OPTIONS, type SpeedMultiplier } from '../data/solarSystemData';

interface TopMicroBarProps {
  simDays: number;
  speedMultiplier: SpeedMultiplier;
  showOrbits: boolean;
  isPlaying: boolean;
  onChangeSpeed: (speed: SpeedMultiplier) => void;
  onToggleOrbits: () => void;
  onTogglePlay: () => void;
  onResetHeliocentric: () => void;
}

export function TopMicroBar({
  simDays,
  speedMultiplier,
  showOrbits,
  isPlaying,
  onChangeSpeed,
  onToggleOrbits,
  onTogglePlay,
  onResetHeliocentric,
}: TopMicroBarProps) {
  const daysPadded = Math.floor(simDays).toString().padStart(4, '0');

  return (
    <header className="relative z-20 border-b border-[#303034] bg-[#141313]">
      {/* Mobile Compact Header (< lg) */}
      <div className="flex flex-col lg:hidden">
        <div className="flex items-center justify-between gap-2 border-b border-[#303034] px-3 py-1.5">
          <div className="flex min-w-0 items-center gap-2">
            <span className="font-label text-[12px] font-medium uppercase leading-[16px] tracking-wider text-white whitespace-nowrap">
              HELIOS // 00
            </span>
            <span className="font-label text-[11px] font-normal uppercase leading-[14px] tracking-[0.4px] text-[#919095] tabular-nums truncate">
              {`+${daysPadded}D`}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onResetHeliocentric}
              className="inline-flex min-h-[38px] items-center justify-center border border-[#303034] bg-[#0C0C0E] px-2.5 font-label text-[11px] font-medium uppercase leading-[14px] tracking-[0.4px] text-white whitespace-nowrap transition-colors duration-100 ease-out active:bg-[#252427] cursor-pointer"
            >
              Reset
            </button>

            <button
              type="button"
              onClick={onToggleOrbits}
              aria-pressed={showOrbits}
              aria-label={showOrbits ? 'Hide orbits' : 'Show orbits'}
              className={[
                'inline-flex min-h-[38px] min-w-[38px] items-center justify-center border px-2 font-label text-[11px] font-medium uppercase leading-[14px] whitespace-nowrap transition-colors duration-100 ease-out cursor-pointer',
                showOrbits
                  ? 'border-[#5F5E62] bg-[#0C0C0E] text-white'
                  : 'border-[#303034] bg-[#0C0C0E] text-[#919095]',
              ].join(' ')}
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                orbit
              </span>
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause simulation' : 'Resume simulation'}
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center border border-white bg-white text-[#0C0C0E] transition-opacity duration-100 ease-out active:opacity-80 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                {isPlaying ? 'pause' : 'play_arrow'}
              </span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 px-3 py-1.5">
          <span className="font-label text-[11px] font-normal uppercase leading-[14px] tracking-[0.4px] text-[#919095] whitespace-nowrap">
            WARP
          </span>
          <div className="grid flex-1 grid-cols-4 border border-[#303034]" role="group" aria-label="Time warp speed">
            {SPEED_OPTIONS.map((speed, index) => {
              const active = speed === speedMultiplier;
              return (
                <button
                  key={speed}
                  type="button"
                  onClick={() => onChangeSpeed(speed)}
                  aria-pressed={active}
                  className={[
                    'min-h-[34px] px-2 font-label text-[11px] font-normal uppercase leading-[14px] tracking-[0.4px] whitespace-nowrap transition-colors duration-100 ease-out cursor-pointer',
                    index > 0 ? 'border-l border-[#303034]' : '',
                    active
                      ? 'bg-white text-[#0C0C0E]'
                      : 'bg-[#0C0C0E] text-[#919095]',
                  ].join(' ')}
                >
                  {speed}X
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Desktop 4-Column Swiss Micro-Bar (lg+) */}
      <div className="hidden lg:grid lg:grid-cols-4">
        <div className="flex items-center justify-between border-r border-[#303034] px-4 py-2">
          <span className="font-label text-[12px] font-medium uppercase leading-[16px] tracking-wider text-white whitespace-nowrap">
            HELIOS // 00
          </span>
          <span className="font-label text-[11px] font-normal uppercase leading-[14px] tracking-[0.4px] text-[#919095] whitespace-nowrap">
            IAU J2000
          </span>
        </div>

        <div className="flex items-center justify-between border-r border-[#303034] px-4 py-2">
          <span className="font-label text-[11px] font-normal uppercase leading-[14px] tracking-[0.4px] text-[#919095] whitespace-nowrap">
            SIMULATION EPOCH
          </span>
          <span
            id="sim-clock"
            className="font-label text-[12px] font-medium uppercase leading-[16px] tracking-[0.4px] text-white tabular-nums whitespace-nowrap"
          >
            {`2026.342 // +${daysPadded}D`}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 border-r border-[#303034] px-4 py-2">
          <span className="font-label text-[11px] font-normal uppercase leading-[14px] tracking-[0.4px] text-[#919095] whitespace-nowrap">
            TIME WARP
          </span>
          <div className="inline-flex border border-[#303034]" role="group" aria-label="Time warp speed">
            {SPEED_OPTIONS.map((speed, index) => {
              const active = speed === speedMultiplier;
              return (
                <button
                  key={speed}
                  type="button"
                  onClick={() => onChangeSpeed(speed)}
                  aria-pressed={active}
                  className={[
                    'px-2 py-1 font-label text-[11px] font-normal uppercase leading-[14px] tracking-[0.4px] whitespace-nowrap transition-colors duration-100 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white cursor-pointer',
                    index > 0 ? 'border-l border-[#303034]' : '',
                    active
                      ? 'bg-white text-[#0C0C0E]'
                      : 'bg-[#0C0C0E] text-[#919095] hover:text-white',
                  ].join(' ')}
                >
                  {speed}X
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-4 py-2">
          <button
            id="btn-orbits"
            type="button"
            onClick={onToggleOrbits}
            aria-pressed={showOrbits}
            className="inline-flex items-center gap-1 border border-[#303034] bg-[#0C0C0E] px-3 py-1 font-label text-[12px] font-medium uppercase leading-[16px] tracking-[0.4px] text-white whitespace-nowrap transition-colors duration-100 ease-out hover:border-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white cursor-pointer"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              orbit
            </span>
            <span>{showOrbits ? 'Orbits On' : 'Orbits Off'}</span>
          </button>

          <button
            id="btn-play-pause"
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause simulation' : 'Resume simulation'}
            className="inline-flex h-8 w-8 items-center justify-center border border-white bg-white text-[#0C0C0E] transition-opacity duration-100 ease-out hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              {isPlaying ? 'pause' : 'play_arrow'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
