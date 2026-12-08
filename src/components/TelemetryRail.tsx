import { useState } from 'react';
import {
  CAMERA_MODE_LABELS,
  type CameraMode,
  type CelestialBodyData,
} from '../data/solarSystemData';

interface TelemetryRailProps {
  cameraMode: CameraMode;
  activeBody: CelestialBodyData;
  isLockedToBody: boolean;
  onSelectCameraMode: (mode: CameraMode) => void;
  onLockCamera: () => void;
  onNextBody: () => void;
}

const CAMERA_TABS: { id: CameraMode; label: string }[] = [
  { id: 'free', label: 'Free Orbit' },
  { id: 'ecliptic', label: 'Ecliptic' },
  { id: 'edge', label: 'Edge-On' },
];

export function TelemetryRail({
  cameraMode,
  activeBody,
  isLockedToBody,
  onSelectCameraMode,
  onLockCamera,
  onNextBody,
}: TelemetryRailProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile Collapsible Telemetry Bar + Drawer (< lg) */}
      <section
        aria-label="Planetary telemetry"
        className="pointer-events-auto relative z-20 border-t border-[#303034] bg-[#141313] lg:hidden"
      >
        {mobileOpen && (
          <div className="max-h-[50dvh] overflow-y-auto border-b border-[#303034]">
            {/* Camera Vector Tabs */}
            <div className="border-b border-[#303034]">
              <div className="flex items-center justify-between border-b border-[#303034] px-3 py-1.5">
                <span className="font-label text-[11px] font-normal uppercase leading-[14px] tracking-[0.4px] text-[#919095]">
                  CAMERA VECTOR
                </span>
                <span className="font-label text-[11px] font-normal uppercase leading-[14px] tracking-[0.4px] text-white">
                  {CAMERA_MODE_LABELS[cameraMode]}
                </span>
              </div>
              <div role="tablist" aria-label="Camera presets" className="grid grid-cols-3">
                {CAMERA_TABS.map((tab, index) => {
                  const active = cameraMode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => onSelectCameraMode(tab.id)}
                      className={[
                        'min-h-[40px] px-2 font-label text-[11px] font-medium uppercase leading-[14px] tracking-[0.4px] whitespace-nowrap transition-colors duration-100 ease-out cursor-pointer',
                        index > 0 ? 'border-l border-[#303034]' : '',
                        active
                          ? 'bg-white text-[#0C0C0E]'
                          : 'bg-[#141313] text-[#919095]',
                      ].join(' ')}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Body Description */}
            <div className="border-b border-[#303034] px-3 py-2.5">
              <div className="mb-1 flex items-center justify-between">
                <span className="font-label text-[11px] font-normal uppercase leading-[14px] tracking-[0.4px] text-[#919095]">
                  {`${activeBody.code} // ${activeBody.type}`}
                </span>
                <span className="font-label text-[11px] font-medium uppercase leading-[14px] tracking-[0.4px] text-white tabular-nums">
                  {activeBody.au}
                </span>
              </div>
              <p className="font-body text-[13px] font-normal leading-[18px] text-[#919095] text-pretty">
                {activeBody.desc}
              </p>
            </div>

            {/* 2x3 Hairline Telemetry Grid */}
            <div className="grid grid-cols-2">
              <div className="border-b border-r border-[#303034] px-3 py-2">
                <span className="block font-label text-[10px] font-normal uppercase leading-[13px] tracking-[0.4px] text-[#919095]">
                  ORBITAL PERIOD
                </span>
                <span className="font-label text-[12px] font-medium uppercase leading-[16px] tracking-[0.4px] text-white tabular-nums">
                  {activeBody.period}
                </span>
              </div>
              <div className="border-b border-[#303034] px-3 py-2">
                <span className="block font-label text-[10px] font-normal uppercase leading-[13px] tracking-[0.4px] text-[#919095]">
                  MEAN VELOCITY
                </span>
                <span className="font-label text-[12px] font-medium uppercase leading-[16px] tracking-[0.4px] text-white tabular-nums">
                  {activeBody.velocity}
                </span>
              </div>
              <div className="border-b border-r border-[#303034] px-3 py-2">
                <span className="block font-label text-[10px] font-normal uppercase leading-[13px] tracking-[0.4px] text-[#919095]">
                  DIAMETER
                </span>
                <span className="font-label text-[12px] font-medium uppercase leading-[16px] tracking-[0.4px] text-white tabular-nums">
                  {activeBody.diameter}
                </span>
              </div>
              <div className="border-b border-[#303034] px-3 py-2">
                <span className="block font-label text-[10px] font-normal uppercase leading-[13px] tracking-[0.4px] text-[#919095]">
                  MEAN TEMP
                </span>
                <span className="font-label text-[12px] font-medium uppercase leading-[16px] tracking-[0.4px] text-white tabular-nums">
                  {activeBody.temp}
                </span>
              </div>
              <div className="border-r border-[#303034] px-3 py-2">
                <span className="block font-label text-[10px] font-normal uppercase leading-[13px] tracking-[0.4px] text-[#919095]">
                  AXIAL TILT
                </span>
                <span className="font-label text-[12px] font-medium uppercase leading-[16px] tracking-[0.4px] text-white tabular-nums">
                  {activeBody.tilt}
                </span>
              </div>
              <div className="px-3 py-2">
                <span className="block font-label text-[10px] font-normal uppercase leading-[13px] tracking-[0.4px] text-[#919095]">
                  KNOWN MOONS
                </span>
                <span className="font-label text-[12px] font-medium uppercase leading-[16px] tracking-[0.4px] text-white tabular-nums">
                  {activeBody.moons}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Always-accessible Mobile Telemetry Strip */}
        <div className="flex items-center justify-between gap-2 px-3 py-1.5">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            className="flex min-h-[40px] min-w-0 flex-1 items-center justify-between gap-2 pr-1 text-left cursor-pointer"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-label text-[11px] font-normal uppercase leading-[14px] text-[#919095] tabular-nums">
                  {activeBody.code}
                </span>
                <span className="font-title text-[14px] font-medium uppercase leading-[18px] text-white truncate">
                  {activeBody.name}
                </span>
                <span className="font-label text-[11px] font-normal uppercase leading-[14px] text-[#919095] tabular-nums">
                  {activeBody.au}
                </span>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 border border-[#303034] bg-[#0C0C0E] px-2 py-1 font-label text-[11px] font-medium uppercase leading-[14px] text-white">
              <span>{mobileOpen ? 'Hide' : 'Telemetry'}</span>
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                {mobileOpen ? 'expand_more' : 'expand_less'}
              </span>
            </span>
          </button>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onLockCamera}
              aria-pressed={isLockedToBody}
              className={[
                'inline-flex min-h-[40px] items-center justify-center border px-2.5 font-label text-[11px] font-medium uppercase leading-[14px] tracking-[0.4px] whitespace-nowrap transition-colors duration-100 ease-out cursor-pointer',
                isLockedToBody
                  ? 'border-white bg-white text-[#0C0C0E]'
                  : 'border-[#303034] bg-[#0C0C0E] text-white',
              ].join(' ')}
            >
              {isLockedToBody ? 'Locked' : 'Lock'}
            </button>
            <button
              type="button"
              onClick={onNextBody}
              aria-label="Next planetary body"
              className="inline-flex min-h-[40px] items-center justify-center border border-[#303034] bg-[#0C0C0E] px-2.5 font-label text-[11px] font-medium uppercase leading-[14px] tracking-[0.4px] text-white whitespace-nowrap cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </section>

      {/* Desktop Right-Edge Camera & Telemetry Rail (lg+) */}
      <aside className="hidden lg:flex lg:col-span-4 pointer-events-auto w-full flex-col gap-3 justify-self-end max-w-sm">
        {/* Camera Presets Tabs */}
        <div className="border border-[#303034] bg-[#141313]">
          <div className="flex items-center justify-between border-b border-[#303034] px-4 py-1">
            <span className="font-label text-[11px] font-normal uppercase leading-[14px] tracking-[0.4px] text-[#919095]">
              CAMERA VECTOR
            </span>
            <span
              id="active-cam-label"
              className="font-label text-[11px] font-normal uppercase leading-[14px] tracking-[0.4px] text-white"
            >
              {CAMERA_MODE_LABELS[cameraMode]}
            </span>
          </div>
          <div role="tablist" aria-label="Camera presets" className="grid grid-cols-3">
            {CAMERA_TABS.map((tab, index) => {
              const active = cameraMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectCameraMode(tab.id)}
                  className={[
                    'px-2 py-2 font-label text-[12px] font-medium uppercase leading-[16px] tracking-[0.4px] whitespace-nowrap transition-colors duration-100 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white cursor-pointer',
                    index > 0 ? 'border-l border-[#303034]' : '',
                    active
                      ? 'bg-white text-[#0C0C0E]'
                      : 'bg-[#141313] text-[#919095] hover:text-white',
                  ].join(' ')}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Planetary Telemetry Dossier Card */}
        <article className="border border-[#303034] bg-[#141313]">
          <header className="flex items-center justify-between border-b border-[#303034] px-4 py-3">
            <div>
              <span
                id="dossier-code"
                className="block font-label text-[11px] font-normal uppercase leading-[14px] tracking-[0.4px] text-[#919095]"
              >
                {`${activeBody.code} // ${activeBody.type}`}
              </span>
              <h2
                id="dossier-name"
                className="font-headline text-[36px] font-normal uppercase leading-[42px] tracking-[-0.25px] text-white"
              >
                {activeBody.name}
              </h2>
            </div>
            <span
              id="dossier-au"
              className="border border-[#303034] bg-[#252427] px-2 py-1 font-label text-[12px] font-medium uppercase leading-[16px] tracking-[0.4px] text-white tabular-nums whitespace-nowrap"
            >
              {activeBody.au}
            </span>
          </header>

          <div className="border-b border-[#303034] p-4">
            <p
              id="dossier-desc"
              className="font-body text-[14px] font-normal leading-[20px] text-[#919095] text-pretty"
            >
              {activeBody.desc}
            </p>
          </div>

          {/* 2x3 Hairline Telemetry Grid */}
          <div className="grid grid-cols-2">
            <div className="border-b border-r border-[#303034] p-3">
              <span className="block font-label text-[11px] font-normal uppercase leading-[14px] tracking-[0.4px] text-[#919095]">
                ORBITAL PERIOD
              </span>
              <span
                id="stat-period"
                className="font-label text-[12px] font-medium uppercase leading-[16px] tracking-[0.4px] text-white tabular-nums"
              >
                {activeBody.period}
              </span>
            </div>
            <div className="border-b border-[#303034] p-3">
              <span className="block font-label text-[11px] font-normal uppercase leading-[14px] tracking-[0.4px] text-[#919095]">
                MEAN VELOCITY
              </span>
              <span
                id="stat-velocity"
                className="font-label text-[12px] font-medium uppercase leading-[16px] tracking-[0.4px] text-white tabular-nums"
              >
                {activeBody.velocity}
              </span>
            </div>
            <div className="border-b border-r border-[#303034] p-3">
              <span className="block font-label text-[11px] font-normal uppercase leading-[14px] tracking-[0.4px] text-[#919095]">
                DIAMETER
              </span>
              <span
                id="stat-diameter"
                className="font-label text-[12px] font-medium uppercase leading-[16px] tracking-[0.4px] text-white tabular-nums"
              >
                {activeBody.diameter}
              </span>
            </div>
            <div className="border-b border-[#303034] p-3">
              <span className="block font-label text-[11px] font-normal uppercase leading-[14px] tracking-[0.4px] text-[#919095]">
                MEAN TEMP
              </span>
              <span
                id="stat-temp"
                className="font-label text-[12px] font-medium uppercase leading-[16px] tracking-[0.4px] text-white tabular-nums"
              >
                {activeBody.temp}
              </span>
            </div>
            <div className="border-r border-[#303034] p-3">
              <span className="block font-label text-[11px] font-normal uppercase leading-[14px] tracking-[0.4px] text-[#919095]">
                AXIAL TILT
              </span>
              <span
                id="stat-tilt"
                className="font-label text-[12px] font-medium uppercase leading-[16px] tracking-[0.4px] text-white tabular-nums"
              >
                {activeBody.tilt}
              </span>
            </div>
            <div className="p-3">
              <span className="block font-label text-[11px] font-normal uppercase leading-[14px] tracking-[0.4px] text-[#919095]">
                KNOWN MOONS
              </span>
              <span
                id="stat-moons"
                className="font-label text-[12px] font-medium uppercase leading-[16px] tracking-[0.4px] text-white tabular-nums"
              >
                {activeBody.moons}
              </span>
            </div>
          </div>

          <footer className="flex items-center justify-between gap-2 border-t border-[#303034] px-4 py-3">
            <button
              id="btn-lock-planet"
              type="button"
              onClick={onLockCamera}
              aria-pressed={isLockedToBody}
              className="inline-flex items-center justify-center border border-white bg-white px-3 py-1 font-label text-[12px] font-medium uppercase leading-[16px] tracking-[0.4px] text-[#0C0C0E] whitespace-nowrap transition-opacity duration-100 ease-out hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer"
            >
              {isLockedToBody ? 'Camera Locked' : 'Lock Camera'}
            </button>
            <button
              id="btn-next-planet"
              type="button"
              onClick={onNextBody}
              className="inline-flex items-center justify-center border border-[#303034] bg-[#0C0C0E] px-3 py-1 font-label text-[12px] font-medium uppercase leading-[16px] tracking-[0.4px] text-white whitespace-nowrap transition-colors duration-100 ease-out hover:border-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white cursor-pointer"
            >
              Next Body
            </button>
          </footer>
        </article>
      </aside>
    </>
  );
}
