import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  PLANETS,
  SUN_DATA,
  type CameraMode,
  type CelestialBodyData,
  type SpeedMultiplier,
} from '../data/solarSystemData';
import {
  makeCloudTexture,
  makePlanetTexture,
  makeSaturnRingTexture,
} from '../solar/planetTextures';

export interface CameraPresetSignal {
  nonce: number;
  mode?: CameraMode;
  lockId?: string | null;
  targetDist?: number;
  targetPhi?: number;
}

interface SolarSystemCanvasProps {
  isPlaying: boolean;
  speedMultiplier: SpeedMultiplier;
  showOrbits: boolean;
  lockedBodyId: string | null;
  selectedBodyId: string;
  cameraSignal: CameraPresetSignal;
  onHoverBody: (body: CelestialBodyData | null) => void;
  onSelectBody: (bodyId: string, planetIndex: number | null) => void;
  onSimDaysChange: (days: number) => void;
}

interface MoonOrbit {
  pivot: THREE.Object3D;
  speed: number;
}

interface PlanetRuntime {
  data: (typeof PLANETS)[number];
  group: THREE.Group;
  mesh: THREE.Mesh;
  cloudMesh?: THREE.Mesh;
  moons: MoonOrbit[];
  orbitLine: THREE.Line;
  orbitMaterial: THREE.LineBasicMaterial;
  angle: number;
}

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function SolarSystemCanvas({
  isPlaying,
  speedMultiplier,
  showOrbits,
  lockedBodyId,
  selectedBodyId,
  cameraSignal,
  onHoverBody,
  onSelectBody,
  onSimDaysChange,
}: SolarSystemCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState(false);

  // Mutable refs for animation loop without tearing down WebGL
  const isPlayingRef = useRef(isPlaying);
  const speedRef = useRef(speedMultiplier);
  const showOrbitsRef = useRef(showOrbits);
  const lockedBodyRef = useRef(lockedBodyId);
  const selectedBodyRef = useRef(selectedBodyId);
  const onHoverRef = useRef(onHoverBody);
  const onSelectRef = useRef(onSelectBody);
  const onSimDaysRef = useRef(onSimDaysChange);

  isPlayingRef.current = isPlaying;
  speedRef.current = speedMultiplier;
  showOrbitsRef.current = showOrbits;
  lockedBodyRef.current = lockedBodyId;
  selectedBodyRef.current = selectedBodyId;
  onHoverRef.current = onHoverBody;
  onSelectRef.current = onSelectBody;
  onSimDaysRef.current = onSimDaysChange;

  const camStateRef = useRef({
    theta: Math.PI * 0.25,
    phi: Math.PI * 0.34,
    dist: 115,
    targetTheta: Math.PI * 0.25,
    targetPhi: Math.PI * 0.34,
    targetDist: 115,
  });

  // Apply external camera preset / lock changes smoothly
  useEffect(() => {
    if (cameraSignal.nonce === 0) return;
    const cam = camStateRef.current;
    if (typeof cameraSignal.targetPhi === 'number') {
      cam.targetPhi = cameraSignal.targetPhi;
    }
    if (typeof cameraSignal.targetDist === 'number') {
      cam.targetDist = cameraSignal.targetDist;
    }
  }, [cameraSignal]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.cursor = 'grab';
    canvas.style.touchAction = 'none';
    canvas.setAttribute('aria-label', 'Interactive 3D Solar System');
    container.appendChild(canvas);

    const width = container.clientWidth || window.innerWidth || 1280;
    const height = container.clientHeight || window.innerHeight || 860;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0C0C0E');
    scene.fog = new THREE.FogExp2('#0C0C0E', 0.0012);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const aspect = width / height;
    const camera = new THREE.PerspectiveCamera(aspect < 1 ? 58 : 45, aspect, 0.1, 2200);

    // Disposable resource tracking
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    // Starfield (Points)
    const starGeo = new THREE.BufferGeometry();
    const starCount = 2600;
    const starPos = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    let starSeed = 777;
    const nextRand = () => {
      starSeed = (starSeed * 1664525 + 1013904223) >>> 0;
      return starSeed / 4294967296;
    };
    for (let i = 0; i < starCount; i++) {
      // Distribute in spherical shell so stars remain crisp even when zoomed out
      const r = 260 + nextRand() * 540;
      const theta = nextRand() * Math.PI * 2;
      const phi = Math.acos(2 * nextRand() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi);
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const temp = nextRand();
      if (temp > 0.85) {
        starColors[i * 3] = 0.78;
        starColors[i * 3 + 1] = 0.86;
        starColors[i * 3 + 2] = 1.0;
      } else if (temp < 0.15) {
        starColors[i * 3] = 1.0;
        starColors[i * 3 + 1] = 0.88;
        starColors[i * 3 + 2] = 0.75;
      } else {
        starColors[i * 3] = 0.96;
        starColors[i * 3 + 1] = 0.96;
        starColors[i * 3 + 2] = 0.98;
      }
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.95,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true,
    });
    scene.add(new THREE.Points(starGeo, starMat));
    geometries.push(starGeo);
    materials.push(starMat);

    // Lighting rig: warm solar key light + cool deep-space hemisphere fill
    const hemiLight = new THREE.HemisphereLight(0x8aa0c8, 0x1a1a22, 0.75);
    scene.add(hemiLight);

    const sunLight = new THREE.PointLight(0xfff4dc, 3.2, 520, 0.25);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    // Sun Group (Composite 3-part: photosphere core + chromosphere shell + outer corona halo)
    const sunGroup = new THREE.Group();
    const sunGeo = new THREE.SphereGeometry(6.2, 48, 32);
    const sunTex = makePlanetTexture('sun', '#FDB813', maxAnisotropy, 11);
    const sunMat = new THREE.MeshBasicMaterial({ map: sunTex });
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    sunMesh.userData = { id: 'sun', index: null };
    sunGroup.add(sunMesh);

    const coronaInnerGeo = new THREE.SphereGeometry(6.65, 36, 24);
    const coronaInnerMat = new THREE.MeshBasicMaterial({
      color: 0xffb347,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.BackSide,
    });
    sunGroup.add(new THREE.Mesh(coronaInnerGeo, coronaInnerMat));

    const coronaOuterGeo = new THREE.SphereGeometry(7.6, 36, 24);
    const coronaOuterMat = new THREE.MeshBasicMaterial({
      color: 0xff7b1c,
      transparent: true,
      opacity: 0.1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.BackSide,
    });
    sunGroup.add(new THREE.Mesh(coronaOuterGeo, coronaOuterMat));

    scene.add(sunGroup);
    geometries.push(sunGeo, coronaInnerGeo, coronaOuterGeo);
    materials.push(sunMat, coronaInnerMat, coronaOuterMat);
    textures.push(sunTex);

    const clickableMeshes: THREE.Object3D[] = [sunMesh];

    // Asteroid Belt (InstancedMesh of faceted rock bodies between Mars & Jupiter)
    const asteroidCount = 460;
    const asteroidGeo = new THREE.DodecahedronGeometry(0.18, 0);
    const asteroidMat = new THREE.MeshStandardMaterial({
      color: 0x85858d,
      roughness: 0.92,
      metalness: 0.12,
    });
    const asteroidBelt = new THREE.InstancedMesh(asteroidGeo, asteroidMat, asteroidCount);
    const dummy = new THREE.Object3D();
    const tmpColor = new THREE.Color();

    for (let i = 0; i < asteroidCount; i++) {
      const ang = nextRand() * Math.PI * 2;
      const r = 38.4 + nextRand() * 4.8;
      const y = (nextRand() - 0.5) * 1.5;
      dummy.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      dummy.rotation.set(nextRand() * Math.PI, nextRand() * Math.PI, nextRand() * Math.PI);
      const s = 0.65 + nextRand() * 0.9;
      dummy.scale.set(s, s * (0.7 + nextRand() * 0.5), s);
      dummy.updateMatrix();
      asteroidBelt.setMatrixAt(i, dummy.matrix);

      const shade = 0.48 + nextRand() * 0.34;
      tmpColor.setRGB(shade, shade * 0.98, shade * 0.95);
      asteroidBelt.setColorAt(i, tmpColor);
    }
    asteroidBelt.instanceMatrix.needsUpdate = true;
    if (asteroidBelt.instanceColor) asteroidBelt.instanceColor.needsUpdate = true;
    asteroidBelt.computeBoundingSphere();
    scene.add(asteroidBelt);
    geometries.push(asteroidGeo);
    materials.push(asteroidMat);

    // Planets & Orbits
    const planetRuntimes: PlanetRuntime[] = [];
    const sharedCloudTex = makeCloudTexture(maxAnisotropy, 512);
    const sharedSaturnRingTex = makeSaturnRingTexture(maxAnisotropy);
    textures.push(sharedCloudTex, sharedSaturnRingTex);

    PLANETS.forEach((p, idx) => {
      // Orbit ring
      const pts: THREE.Vector3[] = [];
      const segments = 160;
      for (let s = 0; s <= segments; s++) {
        const a = (s / segments) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * p.orbitRadius, 0, Math.sin(a) * p.orbitRadius));
      }
      const orbitGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const orbitMat = new THREE.LineBasicMaterial({
        color: p.id === selectedBodyRef.current ? 0x7b7b84 : 0x303034,
        transparent: true,
        opacity: p.id === selectedBodyRef.current ? 0.95 : 0.78,
      });
      const orbitLine = new THREE.Line(orbitGeo, orbitMat);
      orbitLine.visible = showOrbitsRef.current;
      scene.add(orbitLine);
      geometries.push(orbitGeo);
      materials.push(orbitMat);

      // Composite Planet Group
      const group = new THREE.Group();
      const tiltGroup = new THREE.Group();
      tiltGroup.rotation.z = THREE.MathUtils.degToRad(Math.min(p.axialTiltDeg, 98));
      group.add(tiltGroup);

      const pTex = makePlanetTexture(p.texType, p.color, maxAnisotropy, 100 + idx * 37);
      const pGeo = new THREE.SphereGeometry(p.radius, 40, 28);
      const pMat = new THREE.MeshStandardMaterial({
        map: pTex,
        roughness: p.texType === 'earth' ? 0.62 : 0.78,
        metalness: 0.04,
      });
      const mesh = new THREE.Mesh(pGeo, pMat);
      mesh.userData = { id: p.id, index: idx };
      tiltGroup.add(mesh);
      clickableMeshes.push(mesh);
      geometries.push(pGeo);
      materials.push(pMat);
      textures.push(pTex);

      let cloudMesh: THREE.Mesh | undefined;
      if (p.id === 'earth') {
        const cloudGeo = new THREE.SphereGeometry(p.radius * 1.022, 36, 24);
        const cloudMat = new THREE.MeshStandardMaterial({
          map: sharedCloudTex,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
          roughness: 0.9,
        });
        cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
        tiltGroup.add(cloudMesh);
        geometries.push(cloudGeo);
        materials.push(cloudMat);

        // Atmospheric rim shell
        const atmoGeo = new THREE.SphereGeometry(p.radius * 1.07, 32, 20);
        const atmoMat = new THREE.MeshBasicMaterial({
          color: 0x4a90e2,
          transparent: true,
          opacity: 0.14,
          side: THREE.BackSide,
          depthWrite: false,
        });
        tiltGroup.add(new THREE.Mesh(atmoGeo, atmoMat));
        geometries.push(atmoGeo);
        materials.push(atmoMat);
      }

      if (p.hasRings) {
        const innerR = p.radius * 1.35;
        const outerR = p.radius * 2.35;
        const ringGeo = new THREE.RingGeometry(innerR, outerR, 96, 1);
        // Remap UV radially so gradient texture maps across ring radius
        const posAttr = ringGeo.attributes.position;
        const uvAttr = ringGeo.attributes.uv;
        for (let v = 0; v < posAttr.count; v++) {
          const x = posAttr.getX(v);
          const y = posAttr.getY(v);
          const dist = Math.sqrt(x * x + y * y);
          const u = (dist - innerR) / (outerR - innerR);
          uvAttr.setXY(v, u, 0.5);
        }
        const ringMat = new THREE.MeshStandardMaterial({
          map: sharedSaturnRingTex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.9,
          roughness: 0.7,
          depthWrite: false,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI / 2;
        tiltGroup.add(ring);
        geometries.push(ringGeo);
        materials.push(ringMat);
      }

      if (p.id === 'uranus') {
        const uRingGeo = new THREE.RingGeometry(p.radius * 1.4, p.radius * 1.62, 64);
        const uRingMat = new THREE.MeshBasicMaterial({
          color: 0x9bd3de,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.25,
          depthWrite: false,
        });
        const uRing = new THREE.Mesh(uRingGeo, uRingMat);
        uRing.rotation.x = Math.PI / 2;
        tiltGroup.add(uRing);
        geometries.push(uRingGeo);
        materials.push(uRingMat);
      }

      // Moons
      const moons: MoonOrbit[] = [];
      const moonCount = p.moonCountVisual ?? 0;
      for (let m = 0; m < moonCount; m++) {
        const moonPivot = new THREE.Group();
        moonPivot.rotation.y = m * 1.7 + idx;
        moonPivot.rotation.z = (m % 2 === 0 ? 1 : -1) * 0.08;
        const moonDist = p.radius * (1.75 + m * 0.55);
        const moonRadius = Math.max(0.14, p.radius * (p.id === 'earth' ? 0.22 : 0.1));
        const moonGeo = new THREE.SphereGeometry(moonRadius, 16, 12);
        const moonMat = new THREE.MeshStandardMaterial({
          color: m === 0 && p.id === 'jupiter' ? 0xd9c27a : 0xb8b8bc,
          roughness: 0.88,
        });
        const moonMesh = new THREE.Mesh(moonGeo, moonMat);
        moonMesh.position.set(moonDist, 0, 0);
        moonPivot.add(moonMesh);
        group.add(moonPivot);
        moons.push({ pivot: moonPivot, speed: 0.028 / (1 + m * 0.45) });
        geometries.push(moonGeo);
        materials.push(moonMat);
      }

      const startAngle = idx * 0.95;
      group.position.set(
        Math.cos(startAngle) * p.orbitRadius,
        0,
        Math.sin(startAngle) * p.orbitRadius
      );
      scene.add(group);

      planetRuntimes.push({
        data: p,
        group,
        mesh,
        cloudMesh,
        moons,
        orbitLine,
        orbitMaterial: orbitMat,
        angle: startAngle,
      });
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Reusable vectors outside animation loop (zero GC)
    const lookTarget = new THREE.Vector3(0, 0, 0);
    const currentLook = new THREE.Vector3(0, 0, 0);
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    // Pointer & Multi-Touch Interaction (1-finger orbit, 2-finger pinch zoom, tap select)
    const activePointers = new Map<number, { x: number; y: number }>();
    let movedDistance = 0;
    let prevPinchDist: number | null = null;
    let lastHoverRaycast = 0;

    const getPinchDistance = (): number | null => {
      if (activePointers.size < 2) return null;
      const pts = Array.from(activePointers.values());
      const dx = pts[0].x - pts[1].x;
      const dy = pts[0].y - pts[1].y;
      return Math.hypot(dx, dy);
    };

    const handlePointerDown = (e: PointerEvent) => {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size === 1) {
        movedDistance = 0;
        prevPinchDist = null;
      } else if (activePointers.size === 2) {
        movedDistance = 999; // Pinch gesture is never a tap
        prevPinchDist = getPinchDistance();
      }
      canvas.style.cursor = 'grabbing';
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      if (activePointers.has(e.pointerId)) {
        const prev = activePointers.get(e.pointerId)!;
        const dx = e.clientX - prev.x;
        const dy = e.clientY - prev.y;
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

        if (activePointers.size >= 2) {
          const pinchDist = getPinchDistance();
          if (pinchDist !== null && prevPinchDist !== null) {
            const deltaPinch = prevPinchDist - pinchDist;
            camStateRef.current.targetDist = Math.max(
              8,
              Math.min(220, camStateRef.current.targetDist + deltaPinch * 0.25)
            );
          }
          prevPinchDist = pinchDist;
        } else if (activePointers.size === 1) {
          movedDistance += Math.hypot(dx, dy);
          camStateRef.current.targetTheta -= dx * 0.0055;
          camStateRef.current.targetPhi = Math.max(
            0.08,
            Math.min(Math.PI - 0.08, camStateRef.current.targetPhi - dy * 0.0055)
          );
        }
        return;
      }

      if (e.pointerType === 'touch') return;

      // Throttle mouse hover raycasts
      const now = performance.now();
      if (now - lastHoverRaycast < 32) return;
      lastHoverRaycast = now;

      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);

      if (hits.length > 0) {
        const hitId = hits[0].object.userData.id as string;
        const found = PLANETS.find((x) => x.id === hitId) || SUN_DATA;
        onHoverRef.current(found);
        canvas.style.cursor = 'pointer';
      } else {
        onHoverRef.current(null);
        canvas.style.cursor = 'grab';
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      const wasTracked = activePointers.has(e.pointerId);
      const wasSinglePointer = activePointers.size === 1;
      activePointers.delete(e.pointerId);

      if (activePointers.size < 2) {
        prevPinchDist = null;
      }

      if (wasTracked && wasSinglePointer && movedDistance < 10) {
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(pointer, camera);
          const hits = raycaster.intersectObjects(clickableMeshes, false);
          if (hits.length > 0) {
            const hit = hits[0].object.userData as { id: string; index: number | null };
            if (hit.id === 'sun') {
              onSelectRef.current('sun', null);
              camStateRef.current.targetDist = 36;
            } else if (typeof hit.index === 'number') {
              const targetPlanet = PLANETS[hit.index];
              onSelectRef.current(targetPlanet.id, hit.index);
              camStateRef.current.targetDist = Math.max(12, targetPlanet.radius * 5.2);
            }
          }
        }
      }

      if (activePointers.size === 0) {
        canvas.style.cursor = 'grab';
      }
    };

    const handlePointerCancel = (e: PointerEvent) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) prevPinchDist = null;
      if (activePointers.size === 0) canvas.style.cursor = 'grab';
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      camStateRef.current.targetDist = Math.max(
        8,
        Math.min(220, camStateRef.current.targetDist + e.deltaY * 0.06)
      );
    };

    const handleResize = () => {
      const nw = container.clientWidth || window.innerWidth || 1280;
      const nh = container.clientHeight || window.innerHeight || 860;
      const newAspect = nw / nh;
      camera.fov = newAspect < 1 ? 58 : 45;
      camera.aspect = newAspect;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };

    const handleContextRestored = () => {
      setWebglError(false);
    };

    canvas.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerCancel);
    canvas.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('resize', handleResize);
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    // Animation & Pacing
    let frameId = 0;
    let disposed = false;
    let simDays = 0;
    let lastReportedDay = -1;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;

      const now = performance.now();
      const deltaSec = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      const frameScale = deltaSec * 60;

      if (isPlayingRef.current && !prefersReducedMotion) {
        const dt = 0.0012 * speedRef.current * frameScale;
        simDays += dt * 18;
        const daysInt = Math.floor(simDays);
        if (daysInt !== lastReportedDay) {
          lastReportedDay = daysInt;
          onSimDaysRef.current(daysInt);
        }

        sunMesh.rotation.y += 0.003 * frameScale;
        asteroidBelt.rotation.y += 0.0004 * speedRef.current * 0.12 * frameScale;

        for (let i = 0; i < planetRuntimes.length; i++) {
          const pm = planetRuntimes[i];
          pm.angle += dt * pm.data.orbitSpeed * 0.35;
          pm.group.position.set(
            Math.cos(pm.angle) * pm.data.orbitRadius,
            0,
            Math.sin(pm.angle) * pm.data.orbitRadius
          );
          pm.mesh.rotation.y += pm.data.rotSpeed * frameScale;
          if (pm.cloudMesh) {
            pm.cloudMesh.rotation.y += pm.data.rotSpeed * 1.25 * frameScale;
          }
          for (let m = 0; m < pm.moons.length; m++) {
            pm.moons[m].pivot.rotation.y += pm.moons[m].speed * frameScale;
          }
        }
      }

      // Sync orbit line visibility and selected highlight
      const orbitsVisible = showOrbitsRef.current;
      const activeId = selectedBodyRef.current;
      for (let i = 0; i < planetRuntimes.length; i++) {
        const pm = planetRuntimes[i];
        pm.orbitLine.visible = orbitsVisible;
        const isSel = pm.data.id === activeId;
        pm.orbitMaterial.color.setHex(isSel ? 0x72727c : 0x303034);
        pm.orbitMaterial.opacity = isSel ? 0.95 : 0.78;
      }

      // Camera target tracking
      const lockId = lockedBodyRef.current;
      if (lockId && lockId !== 'sun') {
        const targetPm = planetRuntimes.find((pm) => pm.data.id === lockId);
        if (targetPm) {
          lookTarget.copy(targetPm.group.position);
        }
      } else {
        lookTarget.set(0, 0, 0);
      }

      const cam = camStateRef.current;
      const dampLambda = 6.5;
      currentLook.x = THREE.MathUtils.damp(currentLook.x, lookTarget.x, dampLambda, deltaSec);
      currentLook.y = THREE.MathUtils.damp(currentLook.y, lookTarget.y, dampLambda, deltaSec);
      currentLook.z = THREE.MathUtils.damp(currentLook.z, lookTarget.z, dampLambda, deltaSec);

      cam.theta = THREE.MathUtils.damp(cam.theta, cam.targetTheta, dampLambda, deltaSec);
      cam.phi = THREE.MathUtils.damp(cam.phi, cam.targetPhi, dampLambda, deltaSec);
      cam.dist = THREE.MathUtils.damp(cam.dist, cam.targetDist, dampLambda, deltaSec);

      camera.position.set(
        currentLook.x + cam.dist * Math.sin(cam.phi) * Math.cos(cam.theta),
        currentLook.y + cam.dist * Math.cos(cam.phi),
        currentLook.z + cam.dist * Math.sin(cam.phi) * Math.sin(cam.theta)
      );
      camera.lookAt(currentLook);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);

      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerCancel);
      canvas.removeEventListener('wheel', handleWheel);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();

      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  if (webglError) {
    return (
      <div className="absolute inset-0 z-0 flex items-center justify-center bg-[#0C0C0E] p-8">
        <div className="max-w-md border border-[#303034] bg-[#141313] p-6 text-center">
          <p className="font-label text-xs uppercase tracking-wider text-[#919095]">
            WEBGL CONTEXT UNAVAILABLE
          </p>
          <p className="mt-2 font-body text-sm text-white">
            The 3D heliocentric viewport requires hardware or software WebGL acceleration.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      id="canvas-stage"
      className="absolute inset-0 z-0 h-full w-full"
      aria-label="Interactive 3D Solar System"
    />
  );
}
