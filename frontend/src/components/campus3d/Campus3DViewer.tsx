import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Layers,
  Droplets,
  CheckCircle2,
} from 'lucide-react';
import { LiveBlockSummary, LiveTankSummary } from '@/hooks/useTelemetryWebSocket';

interface Campus3DViewerProps {
  blocks: LiveBlockSummary[];
  tanks?: LiveTankSummary[];
  selectedBlockId: string | null;
  onSelectBlock: (blockId: string) => void;
  className?: string;
}

// 3D Campus spatial coordinates and architectural dimensions for the 10 demo blocks
const BLOCK_SPATIAL_SPECS: Record<
  string,
  {
    x: number;
    z: number;
    width: number;
    depth: number;
    height: number;
    color: number;
    accentColor: number;
    roofType: 'flat' | 'sloped' | 'dome' | 'stepped';
  }
> = {
  'BLK-ACAD-A': { x: -22, z: -14, width: 9, depth: 7, height: 7.5, color: 0x1e3a8a, accentColor: 0x3b82f6, roofType: 'flat' },
  'BLK-ACAD-B': { x: -8, z: -16, width: 8.5, depth: 7, height: 7.5, color: 0x0369a1, accentColor: 0x0ea5e9, roofType: 'flat' },
  'BLK-SCI-LAB': { x: 8, z: -16, width: 10, depth: 8, height: 6.5, color: 0x4338ca, accentColor: 0x6366f1, roofType: 'stepped' },
  'BLK-LIB': { x: 22, z: -12, width: 8, depth: 8, height: 6.0, color: 0x0f766e, accentColor: 0x14b8a6, roofType: 'dome' },
  'BLK-ADMIN': { x: 0, z: -3, width: 7.5, depth: 6, height: 9.0, color: 0x334155, accentColor: 0x64748b, roofType: 'stepped' },
  'BLK-CANTEEN': { x: -16, z: 6, width: 8.5, depth: 7, height: 4.5, color: 0xd97706, accentColor: 0xf59e0b, roofType: 'sloped' },
  'BLK-HOSTEL-B': { x: -22, z: 22, width: 9, depth: 9, height: 8.5, color: 0x15803d, accentColor: 0x22c55e, roofType: 'flat' },
  'BLK-HOSTEL-G': { x: -7, z: 24, width: 9, depth: 9, height: 8.5, color: 0x047857, accentColor: 0x10b981, roofType: 'flat' },
  'BLK-AUDI': { x: 12, z: 8, width: 10, depth: 8.5, height: 5.5, color: 0xb91c1c, accentColor: 0xef4444, roofType: 'dome' },
  'BLK-SPORTS': { x: 22, z: 22, width: 11, depth: 9, height: 5.0, color: 0x0284c7, accentColor: 0x38bdf8, roofType: 'sloped' },
};

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export const Campus3DViewer: React.FC<Campus3DViewerProps> = ({
  blocks,
  selectedBlockId,
  onSelectBlock,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webGlSupported, setWebGlSupported] = useState<boolean>(() => detectWebGL());
  const [viewMode, setViewMode] = useState<'3d' | '2d'>(() => (detectWebGL() ? '3d' : '2d'));
  const [hoveredBlock, setHoveredBlock] = useState<LiveBlockSummary | null>(null);

  // References for Three.js state
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const buildingMeshesRef = useRef<Map<string, THREE.Group>>(new Map());
  const pipelineFlowParticlesRef = useRef<THREE.Points | null>(null);

  // Initialize Three.js Scene
  useEffect(() => {
    if (viewMode !== '3d' || !webGlSupported || !mountRef.current) return;

    const container = mountRef.current;
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 500;

    // 1. Scene & Background
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf1f5f9); // slate-100 soft background
    scene.fog = new THREE.FogExp2(0xf1f5f9, 0.009);
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.5, 500);
    camera.position.set(40, 36, 48);
    cameraRef.current = camera;

    // 3. Renderer with safe creation and fallback
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebGlSupported(false);
      setViewMode('2d');
      return;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Orbit Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2.05; // Do not go underneath ground
    controls.minDistance = 15;
    controls.maxDistance = 140;
    controls.target.set(0, 0, 2);
    controlsRef.current = controls;

    // 5. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.9);
    dirLight.position.set(45, 60, 35);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 10;
    dirLight.shadow.camera.far = 160;
    dirLight.shadow.camera.left = -45;
    dirLight.shadow.camera.right = 45;
    dirLight.shadow.camera.top = 45;
    dirLight.shadow.camera.bottom = -45;
    scene.add(dirLight);

    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x94a3b8, 0.4);
    scene.add(hemiLight);

    // 6. Ground Plane (Campus Layout)
    const groundGeo = new THREE.PlaneGeometry(130, 130);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Grid helper for subtle architectural blueprint feel
    const grid = new THREE.GridHelper(120, 40, 0x94a3b8, 0xcbd5e1);
    grid.position.y = 0.01;
    scene.add(grid);

    // Campus Roads and Walkways (stylized crossways)
    const roadMat = new THREE.MeshStandardMaterial({ color: 0xcfd8dc, roughness: 0.9 });
    const mainRoadX = new THREE.Mesh(new THREE.PlaneGeometry(120, 5), roadMat);
    mainRoadX.rotation.x = -Math.PI / 2;
    mainRoadX.position.set(0, 0.02, 3);
    mainRoadX.receiveShadow = true;
    scene.add(mainRoadX);

    const mainRoadZ = new THREE.Mesh(new THREE.PlaneGeometry(5, 120), roadMat);
    mainRoadZ.rotation.x = -Math.PI / 2;
    mainRoadZ.position.set(0, 0.02, 0);
    mainRoadZ.receiveShadow = true;
    scene.add(mainRoadZ);

    // 7. Central Water Infrastructure: Main Underground Sump
    const sumpGroup = new THREE.Group();
    sumpGroup.position.set(0, 0, 8);

    // Sump subterranean box outline
    const sumpFrame = new THREE.Mesh(
      new THREE.BoxGeometry(10, 3, 7),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, transparent: true, opacity: 0.35, roughness: 0.1 })
    );
    sumpFrame.position.y = 0.8;
    sumpGroup.add(sumpFrame);

    // Water level inside sump
    const sumpWater = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 2.2, 6.6),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.1, metalness: 0.1 })
    );
    sumpWater.position.y = 0.5;
    sumpGroup.add(sumpWater);

    // Sump Access Cover & Manhole
    const sumpCover = new THREE.Mesh(
      new THREE.CylinderGeometry(1.2, 1.2, 0.4, 16),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5 })
    );
    sumpCover.position.y = 2.4;
    sumpGroup.add(sumpCover);
    scene.add(sumpGroup);

    // 8. Main Pump Station (Building with indicator glow)
    const pumpStationGroup = new THREE.Group();
    pumpStationGroup.position.set(5.5, 0, 7.5);

    const pumpRoom = new THREE.Mesh(
      new THREE.BoxGeometry(4.5, 3.2, 4.5),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
    );
    pumpRoom.position.y = 1.6;
    pumpRoom.castShadow = true;
    pumpRoom.receiveShadow = true;
    pumpStationGroup.add(pumpRoom);

    // Pump status beacon on roof
    const beaconGeo = new THREE.SphereGeometry(0.5, 16, 16);
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
    const beacon = new THREE.Mesh(beaconGeo, beaconMat);
    beacon.position.y = 3.6;
    pumpStationGroup.add(beacon);
    scene.add(pumpStationGroup);

    // 9. Pipeline Network (Tubes connecting central sump to blocks)
    const pipePoints: THREE.Vector3[] = [];
    const pipeMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3, metalness: 0.6 });

    Object.values(BLOCK_SPATIAL_SPECS).forEach((spec) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(3.0, 0.4, 7.5),
        new THREE.Vector3(spec.x * 0.4, 0.4, (7.5 + spec.z) * 0.5),
        new THREE.Vector3(spec.x, 0.4, spec.z),
      ]);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.22, 8, false), pipeMat);
      scene.add(tube);

      // Collect points for particle animation
      curve.getPoints(25).forEach((p) => pipePoints.push(p));
    });

    // 10. Water Flow Animated Particles along pipelines
    const particleGeo = new THREE.BufferGeometry().setFromPoints(pipePoints);
    const particleMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.65,
      transparent: true,
      opacity: 0.85,
    });
    const flowParticles = new THREE.Points(particleGeo, particleMat);
    flowParticles.position.y = 0.15;
    scene.add(flowParticles);
    pipelineFlowParticlesRef.current = flowParticles;

    // 11. Render Buildings for each block
    const buildingMap = new Map<string, THREE.Group>();

    blocks.forEach((block) => {
      const spec = BLOCK_SPATIAL_SPECS[block.code] || {
        x: 0,
        z: 0,
        width: 7,
        depth: 7,
        height: 6,
        color: 0x1e3a8a,
        accentColor: 0x3b82f6,
        roofType: 'flat',
      };

      const buildingGroup = new THREE.Group();
      buildingGroup.position.set(spec.x, 0, spec.z);
      buildingGroup.userData = { blockId: block.id, blockCode: block.code, blockName: block.name };

      // Base Body
      const bodyMat = new THREE.MeshStandardMaterial({
        color: spec.color,
        roughness: 0.4,
        metalness: 0.2,
      });
      const body = new THREE.Mesh(new THREE.BoxGeometry(spec.width, spec.height, spec.depth), bodyMat);
      body.position.y = spec.height / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      buildingGroup.add(body);

      // Windows band
      const windowMat = new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        roughness: 0.1,
        metalness: 0.7,
      });
      const windowBand = new THREE.Mesh(
        new THREE.BoxGeometry(spec.width + 0.1, spec.height * 0.75, spec.depth + 0.1),
        windowMat
      );
      windowBand.position.y = spec.height / 2;
      buildingGroup.add(windowBand);

      // Architectural Roof Feature
      if (spec.roofType === 'dome') {
        const domeMat = new THREE.MeshStandardMaterial({ color: spec.accentColor, roughness: 0.3 });
        const dome = new THREE.Mesh(new THREE.SphereGeometry(spec.width * 0.32, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
        dome.position.y = spec.height;
        dome.castShadow = true;
        buildingGroup.add(dome);
      } else if (spec.roofType === 'sloped') {
        const roofMat = new THREE.MeshStandardMaterial({ color: spec.accentColor, roughness: 0.4 });
        const roof = new THREE.Mesh(new THREE.ConeGeometry(spec.width * 0.55, 2.2, 4), roofMat);
        roof.rotation.y = Math.PI / 4;
        roof.position.y = spec.height + 1.1;
        roof.castShadow = true;
        buildingGroup.add(roof);
      } else {
        // Flat roof with parapet border
        const parapetMat = new THREE.MeshStandardMaterial({ color: spec.accentColor, roughness: 0.3 });
        const parapet = new THREE.Mesh(new THREE.BoxGeometry(spec.width + 0.3, 0.4, spec.depth + 0.3), parapetMat);
        parapet.position.y = spec.height + 0.2;
        buildingGroup.add(parapet);
      }

      // Rooftop Water Tank (Connected to Database Record)
      const tankGroup = new THREE.Group();
      tankGroup.position.set(spec.width * 0.25, spec.height + 0.8, -spec.depth * 0.2);

      // Tank cylinder
      const tankGeo = new THREE.CylinderGeometry(1.0, 1.0, 1.6, 16);
      const tankMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.3, roughness: 0.2 });
      const tankMesh = new THREE.Mesh(tankGeo, tankMat);
      tankMesh.castShadow = true;
      tankGroup.add(tankMesh);

      // Live Water level fill indicator ring
      const fillPct = block.level_pct / 100.0;
      const ringColor = block.level_pct < 25 ? 0xf59e0b : block.level_pct > 85 ? 0xef4444 : 0x10b981;
      const ringGeo = new THREE.TorusGeometry(1.05, 0.1, 8, 24);
      const ringMat = new THREE.MeshBasicMaterial({ color: ringColor });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -0.7 + fillPct * 1.4;
      tankGroup.add(ring);

      buildingGroup.add(tankGroup);

      // Selection Marker (Hidden by default)
      const markerGeo = new THREE.RingGeometry(spec.width * 0.65, spec.width * 0.75, 32);
      const markerMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6, side: THREE.DoubleSide, transparent: true, opacity: 0.8 });
      const marker = new THREE.Mesh(markerGeo, markerMat);
      marker.rotation.x = -Math.PI / 2;
      marker.position.y = 0.05;
      marker.name = 'selectionMarker';
      marker.visible = selectedBlockId === block.id;
      buildingGroup.add(marker);

      scene.add(buildingGroup);
      buildingMap.set(block.id, buildingGroup);
    });

    buildingMeshesRef.current = buildingMap;

    // 12. Raycasting for Interaction (Click to select, Hover to highlight)
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const groups = Array.from(buildingMap.values());
      const intersects = raycaster.intersectObjects(groups, true);

      if (intersects.length > 0) {
        let parentGroup: THREE.Object3D | null = intersects[0].object;
        while (parentGroup && !parentGroup.userData.blockId && parentGroup.parent) {
          parentGroup = parentGroup.parent;
        }
        if (parentGroup && parentGroup.userData.blockId) {
          container.style.cursor = 'pointer';
          const b = blocks.find((item) => item.id === parentGroup?.userData.blockId);
          setHoveredBlock(b || null);
          return;
        }
      }
      container.style.cursor = 'default';
      setHoveredBlock(null);
    };

    const handleClick = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const groups = Array.from(buildingMap.values());
      const intersects = raycaster.intersectObjects(groups, true);

      if (intersects.length > 0) {
        let parentGroup: THREE.Object3D | null = intersects[0].object;
        while (parentGroup && !parentGroup.userData.blockId && parentGroup.parent) {
          parentGroup = parentGroup.parent;
        }
        if (parentGroup && parentGroup.userData.blockId) {
          onSelectBlock(parentGroup.userData.blockId);
        }
      }
    };

    container.addEventListener('mousemove', handleMouseMove);
    container.addEventListener('click', handleClick);

    // 13. Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Animate flow particle pulses
      if (pipelineFlowParticlesRef.current) {
        pipelineFlowParticlesRef.current.rotation.y = elapsedTime * 0.02;
      }

      // Smooth controls damping
      controls.update();

      renderer.render(scene, camera);
    };
    animate();

    // 14. Responsive Resize Observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width: newWidth, height: newHeight } = entry.contentRect;
        if (newWidth > 0 && newHeight > 0) {
          camera.aspect = newWidth / newHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(newWidth, newHeight);
        }
      }
    });
    resizeObserver.observe(container);

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      container.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('click', handleClick);
      controls.dispose();
      renderer.dispose();
      container.innerHTML = '';
    };
  }, [viewMode, webGlSupported, blocks]);

  // Update selection rings when selectedBlockId changes
  useEffect(() => {
    buildingMeshesRef.current.forEach((group, id) => {
      const marker = group.getObjectByName('selectionMarker');
      if (marker) {
        marker.visible = id === selectedBlockId;
      }
    });

    // Smooth camera refocus on selected block
    if (selectedBlockId && cameraRef.current && controlsRef.current) {
      const group = buildingMeshesRef.current.get(selectedBlockId);
      if (group) {
        const targetPos = group.position;
        controlsRef.current.target.set(targetPos.x, 2, targetPos.z);
      }
    }
  }, [selectedBlockId]);

  // Camera Controls Helpers
  const handleResetCamera = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(40, 36, 48);
      controlsRef.current.target.set(0, 0, 2);
      controlsRef.current.update();
    }
  };

  const handleZoom = (direction: 'in' | 'out') => {
    if (cameraRef.current) {
      const factor = direction === 'in' ? 0.8 : 1.25;
      cameraRef.current.position.multiplyScalar(factor);
    }
  };

  return (
    <div className={`relative w-full rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden select-none ${className}`}>
      {/* Viewer Header Toolbar */}
      <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between pointer-events-none gap-2">
        <div className="flex items-center gap-2 pointer-events-auto">
          {/* View Mode Toggle: 3D Isometric vs 2D Fallback */}
          <div className="flex items-center p-1 rounded-xl bg-white/95 backdrop-blur-xs border border-slate-200 shadow-sm text-xs font-semibold">
            <button
              onClick={() => setViewMode('3d')}
              disabled={!webGlSupported}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                viewMode === '3d'
                  ? 'bg-brand-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 disabled:opacity-40'
              }`}
            >
              3D Interactive Model
            </button>
            <button
              onClick={() => setViewMode('2d')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                viewMode === '2d'
                  ? 'bg-brand-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              2D Spatial Layout
            </button>
          </div>

          <span className="hidden sm:flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-2xs">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Live Connected (10 Blocks)
          </span>
        </div>

        {/* 3D Camera Controls Toolbar */}
        {viewMode === '3d' && (
          <div className="flex items-center gap-1 pointer-events-auto bg-white/95 backdrop-blur-xs p-1 rounded-xl border border-slate-200 shadow-sm text-slate-600">
            <button
              onClick={() => handleZoom('in')}
              className="p-1.5 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleZoom('out')}
              className="p-1.5 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={handleResetCamera}
              className="p-1.5 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
              title="Reset View"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* 3D Viewport Canvas Container */}
      {viewMode === '3d' && webGlSupported && (
        <div
          ref={mountRef}
          className="w-full h-[520px] bg-slate-100 focus:outline-none cursor-grab active:cursor-grabbing"
        />
      )}

      {/* 2D Spatial Layout Fallback View */}
      {viewMode === '2d' && (
        <div className="w-full h-[520px] bg-slate-50/60 p-6 overflow-auto flex flex-col justify-between">
          <div className="mb-4">
            <span className="text-xs font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-brand-600" />
              2D Campus Water Distribution Schematic (High-Contrast Accessible View)
            </span>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Click any campus block or reservoir to inspect telemetry and storage levels.
            </p>
          </div>

          {/* 2D Grid Representation */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5 flex-1">
            {blocks.map((b) => {
              const isSelected = selectedBlockId === b.id;
              const isWarning = b.level_pct < 30;

              return (
                <div
                  key={b.id}
                  onClick={() => onSelectBlock(b.id)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between shadow-2xs hover:shadow-sm ${
                    isSelected
                      ? 'border-brand-600 bg-brand-50/40 ring-2 ring-brand-500/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <span className="font-bold text-xs text-slate-900 truncate">{b.name}</span>
                      <span className="font-mono text-[10px] text-slate-500 bg-slate-100 px-1 py-0.2 rounded">
                        {b.code}
                      </span>
                    </div>

                    <div className="mt-2.5 space-y-1.5 text-[11px]">
                      <div className="flex justify-between text-slate-600">
                        <span>Water Level:</span>
                        <strong className={isWarning ? 'text-amber-600' : 'text-emerald-700'}>
                          {Math.round(b.level_pct)}%
                        </strong>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isWarning ? 'bg-amber-500' : 'bg-brand-600'
                          }`}
                          style={{ width: `${Math.min(100, Math.max(0, b.level_pct))}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-slate-500 text-[10px]">
                        <span>Volume: {Math.round(b.current_volume_liters).toLocaleString()} L</span>
                        <span>{b.flow_lpm} LPM</span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`mt-2 text-[10px] font-semibold text-center py-1 rounded-lg ${
                      isSelected ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {isSelected ? 'Selected' : 'Inspect'}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 p-3 rounded-xl bg-blue-50/80 border border-blue-200 text-blue-900 text-xs flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Droplets className="w-4 h-4 text-brand-600" />
              Central Sump & Pump House feeds municipal intake to all 10 blocks via primary pipeline loop.
            </span>
            <span className="font-mono text-[11px] font-semibold text-blue-800">Loop Pressure: 3.2 bar</span>
          </div>
        </div>
      )}

      {/* Floating Hover Card in 3D Mode */}
      {viewMode === '3d' && hoveredBlock && (
        <div className="absolute bottom-4 left-4 z-10 p-3 rounded-xl bg-white/95 backdrop-blur-xs border border-slate-200 shadow-md pointer-events-none text-xs space-y-1 animate-in fade-in">
          <div className="font-bold text-slate-900 flex items-center gap-2">
            <span>{hoveredBlock.name}</span>
            <span className="font-mono text-[10px] text-slate-500 bg-slate-100 px-1 py-0.2 rounded">
              {hoveredBlock.code}
            </span>
          </div>
          <div className="text-slate-600 flex items-center gap-3">
            <span>Storage: <strong>{Math.round(hoveredBlock.level_pct)}%</strong></span>
            <span>Flow: <strong>{hoveredBlock.flow_lpm} LPM</strong></span>
          </div>
        </div>
      )}

      {/* Bottom Controls / Legend */}
      <div className="p-3 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between text-xs text-slate-500 gap-2">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 font-medium text-slate-700">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            Normal Level (&gt;50%)
          </span>
          <span className="flex items-center gap-1.5 font-medium text-slate-700">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
            Filling / Low Threshold
          </span>
          <span className="flex items-center gap-1.5 font-medium text-slate-700">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500 animate-pulse"></span>
            Pipeline Active Flow
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-400">
          <span>Click on building to inspect telemetry</span>
          <span>&bull;</span>
          <span>Drag to orbit, scroll to zoom</span>
        </div>
      </div>
    </div>
  );
};
