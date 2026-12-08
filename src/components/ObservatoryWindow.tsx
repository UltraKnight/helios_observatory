interface ObservatoryWindowProps {
  onResetHeliocentric: () => void;
}

export function ObservatoryWindow({ onResetHeliocentric }: ObservatoryWindowProps) {
  return (
    <section className="hidden lg:block lg:col-span-4 pointer-events-auto border border-[#303034] bg-[#141313]">
      <div className="flex items-center justify-between border-b border-[#303034] px-4 py-2">
        <span className="font-label text-[11px] font-normal uppercase leading-[14px] tracking-[0.4px] text-[#919095]">
          00 // HELIOCENTRIC MODEL
        </span>
        <span className="font-label text-[11px] font-normal uppercase leading-[14px] tracking-[0.4px] text-white tabular-nums">
          8 PLANETS
        </span>
      </div>
      <div className="p-4">
        <h1 className="mb-2 font-display text-[48px] font-normal uppercase leading-[52px] tracking-[-0.5px] text-white">
          SOLAR SYSTEM
        </h1>
        <p className="mb-3 font-body text-[14px] font-normal leading-[20px] text-[#919095] text-pretty">
          Drag to orbit, scroll to zoom, or select any planet to lock camera and inspect real IAU orbital telemetry.
        </p>
        <div className="flex items-center gap-2 border-t border-[#303034] pt-2">
          <button
            id="btn-focus-sun"
            type="button"
            onClick={onResetHeliocentric}
            className="inline-flex items-center justify-center border border-[#303034] bg-[#0C0C0E] px-3 py-1 font-label text-[12px] font-medium uppercase leading-[16px] tracking-[0.4px] text-white whitespace-nowrap transition-colors duration-100 ease-out hover:border-white hover:bg-[#252427] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white cursor-pointer"
          >
            Reset Heliocentric
          </button>
        </div>
      </div>
    </section>
  );
}
