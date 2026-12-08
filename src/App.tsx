import { useCallback, useEffect, useState } from 'react';
import { ObservatoryWindow } from './components/ObservatoryWindow';
import { PlanetDock } from './components/PlanetDock';
import {
  SolarSystemCanvas,
  type CameraPresetSignal,
} from './components/SolarSystemCanvas';
import { TelemetryRail } from './components/TelemetryRail';
import { TopMicroBar } from './components/TopMicroBar';
import {
  PLANETS,
  SUN_DATA,
  type CameraMode,
  type CelestialBodyData,
  type SpeedMultiplier,
} from './data/solarSystemData';

export default function App() {
  const [selectedIndex, setSelectedIndex] = useState<number>(2); // Default Earth
  const [isSunSelected, setIsSunSelected] = useState<boolean>(false);
  const [lockedBodyId, setLockedBodyId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<SpeedMultiplier>(10);
  const [showOrbits, setShowOrbits] = useState<boolean>(true);
  const [cameraMode, setCameraMode] = useState<CameraMode>('free');
  const [simDays, setSimDays] = useState<number>(0);
  const [hoveredBody, setHoveredBody] = useState<CelestialBodyData | null>(null);
  const [cameraSignal, setCameraSignal] = useState<CameraPresetSignal>({ nonce: 0 });

  const activeBody: CelestialBodyData = isSunSelected
    ? SUN_DATA
    : PLANETS[selectedIndex];

  const handleSelectPlanet = useCallback((idx: number) => {
    const planet = PLANETS[idx];
    setSelectedIndex(idx);
    setIsSunSelected(false);
    setLockedBodyId(planet.id);
    setCameraMode('free');
    setCameraSignal((prev) => ({
      nonce: prev.nonce + 1,
      lockId: planet.id,
      targetDist: Math.max(12, planet.radius * 5.2),
      targetPhi: Math.PI * 0.34,
    }));
  }, []);

  const handleCanvasSelectBody = useCallback((bodyId: string, planetIndex: number | null) => {
    if (bodyId === 'sun' || planetIndex === null) {
      setIsSunSelected(true);
      setLockedBodyId('sun');
    } else {
      setSelectedIndex(planetIndex);
      setIsSunSelected(false);
      setLockedBodyId(bodyId);
    }
    setCameraMode('free');
  }, []);

  const handleResetHeliocentric = useCallback(() => {
    setLockedBodyId(null);
    setIsSunSelected(true);
    setCameraMode('free');
    setCameraSignal((prev) => ({
      nonce: prev.nonce + 1,
      lockId: null,
      targetDist: 115,
      targetPhi: Math.PI * 0.34,
    }));
  }, []);

  const handleSelectCameraMode = useCallback((mode: CameraMode) => {
    setCameraMode(mode);
    if (mode === 'ecliptic') {
      setLockedBodyId(null);
      setCameraSignal((prev) => ({
        nonce: prev.nonce + 1,
        mode,
        targetPhi: 0.08,
        targetDist: 145,
      }));
    } else if (mode === 'edge') {
      setLockedBodyId(null);
      setCameraSignal((prev) => ({
        nonce: prev.nonce + 1,
        mode,
        targetPhi: Math.PI / 2 - 0.02,
        targetDist: 120,
      }));
    } else {
      setCameraSignal((prev) => ({
        nonce: prev.nonce + 1,
        mode,
        targetPhi: Math.PI * 0.34,
        targetDist: 115,
      }));
    }
  }, []);

  const handleLockCamera = useCallback(() => {
    if (isSunSelected) {
      setLockedBodyId('sun');
      setCameraSignal((prev) => ({
        nonce: prev.nonce + 1,
        lockId: 'sun',
        targetDist: 36,
      }));
    } else {
      const planet = PLANETS[selectedIndex];
      setLockedBodyId(planet.id);
      setCameraSignal((prev) => ({
        nonce: prev.nonce + 1,
        lockId: planet.id,
        targetDist: Math.max(12, planet.radius * 5.2),
      }));
    }
  }, [isSunSelected, selectedIndex]);

  const handleNextBody = useCallback(() => {
    const nextIdx = isSunSelected ? 0 : (selectedIndex + 1) % PLANETS.length;
    handleSelectPlanet(nextIdx);
  }, [handleSelectPlanet, isSunSelected, selectedIndex]);

  // Keyboard navigation shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'o' || e.key === 'O') {
        setShowOrbits((prev) => !prev);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextBody();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prevIdx = (selectedIndex - 1 + PLANETS.length) % PLANETS.length;
        handleSelectPlanet(prevIdx);
      } else if (e.key === 'Escape') {
        handleResetHeliocentric();
      } else if (e.code === 'Space' && tag !== 'BUTTON') {
        e.preventDefault();
        setIsPlaying((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNextBody, handleResetHeliocentric, handleSelectPlanet, selectedIndex]);

  const isLockedToBody = lockedBodyId === activeBody.id;

  return (
    <div className="relative flex h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#0C0C0E] text-white">
      {/* Full-bleed 3D WebGL Stage */}
      <SolarSystemCanvas
        isPlaying={isPlaying}
        speedMultiplier={speedMultiplier}
        showOrbits={showOrbits}
        lockedBodyId={lockedBodyId}
        selectedBodyId={activeBody.id}
        cameraSignal={cameraSignal}
        onHoverBody={setHoveredBody}
        onSelectBody={handleCanvasSelectBody}
        onSimDaysChange={setSimDays}
      />

      {/* Top Micro-Bar */}
      <TopMicroBar
        simDays={simDays}
        speedMultiplier={speedMultiplier}
        showOrbits={showOrbits}
        isPlaying={isPlaying}
        onChangeSpeed={setSpeedMultiplier}
        onToggleOrbits={() => setShowOrbits((prev) => !prev)}
        onTogglePlay={() => setIsPlaying((prev) => !prev)}
        onResetHeliocentric={handleResetHeliocentric}
      />

      {/* Middle Spatial Canvas Area (Desktop floating panels; Mobile stays open for touch) */}
      <main className="pointer-events-none relative z-10 flex-1 lg:grid lg:grid-cols-12 lg:items-start lg:gap-4 lg:p-4">
        {/* Upper-Left Floating Observatory Window (Desktop only) */}
        <ObservatoryWindow onResetHeliocentric={handleResetHeliocentric} />

        {/* Center Transparent Viewport Space + Hover Readout */}
        <div className="flex h-full flex-col items-center justify-end pb-3 lg:col-span-4 lg:pb-4">
          {hoveredBody && (
            <div
              id="hover-readout"
              className="pointer-events-none border border-[#303034] bg-[#141313] px-3 py-1"
            >
              <span className="font-label text-[12px] font-medium uppercase leading-[16px] tracking-[0.4px] text-white">
                {`${hoveredBody.code} // ${hoveredBody.name}`}
              </span>
            </div>
          )}
        </div>

        {/* Desktop Right-Edge Rail (lg+) */}
        <div className="hidden lg:contents">
          <TelemetryRail
            cameraMode={cameraMode}
            activeBody={activeBody}
            isLockedToBody={isLockedToBody}
            onSelectCameraMode={handleSelectCameraMode}
            onLockCamera={handleLockCamera}
            onNextBody={handleNextBody}
          />
        </div>
      </main>

      {/* Bottom Mobile Telemetry Drawer + 8-Slot Planet Dock */}
      <div className="relative z-20 flex flex-col">
        <div className="lg:hidden">
          <TelemetryRail
            cameraMode={cameraMode}
            activeBody={activeBody}
            isLockedToBody={isLockedToBody}
            onSelectCameraMode={handleSelectCameraMode}
            onLockCamera={handleLockCamera}
            onNextBody={handleNextBody}
          />
        </div>
        <PlanetDock
          selectedIndex={selectedIndex}
          isSunSelected={isSunSelected}
          onSelectPlanet={handleSelectPlanet}
        />
      </div>
    </div>
  );
}
