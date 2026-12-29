"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { latLonToVector3, vector3ToLatLon } from "@/lib/geo3d";
import { FEATURED_LOCATIONS } from "@/lib/featuredLocations";
import { NOTABLE_SATELLITES } from "@/lib/satellites";

export interface ExploreGlobeHandle {
  reset: () => void;
  focusOn: (lat: number, lon: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
}

interface Props {
  issPosition: { lat: number; lon: number; altitude: number } | null;
  issTrail: { lat: number; lon: number }[];
  showIss: boolean;
  solar: { lat: number; lon: number } | null;
  selectedSlug: string | null;
  onSelectLocation: (slug: string) => void;
  onViewCenterChange: (coord: { lat: number; lon: number }) => void;
  satellitePositions: Record<string, { lat: number; lon: number; altitude: number } | null>;
}

const DEFAULT_DISTANCE = 2.6;
const MIN_DISTANCE = 1.4;
const MAX_DISTANCE = 5;
const AMBER = 0xf0a84e;
const ACCENT = 0x8b5cf6;

const ATMOSPHERE_VERTEX = `
  varying vec3 vNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ATMOSPHERE_FRAGMENT = `
  varying vec3 vNormal;
  void main() {
    float intensity = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);
    gl_FragColor = vec4(0.35, 0.65, 0.75, 1.0) * intensity;
  }
`;

function altitudeToRadius(altitudeKm: number): number {
  return 1 + (altitudeKm / 6371) * 1.5;
}

const ExploreGlobe = forwardRef<ExploreGlobeHandle, Props>(function ExploreGlobe(
  { issPosition, issTrail, showIss, solar, selectedSlug, onSelectLocation, onViewCenterChange, satellitePositions },
  ref
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const issGroupRef = useRef<THREE.Group | null>(null);
  const trailLineRef = useRef<THREE.Line | null>(null);
  const sunLightRef = useRef<THREE.DirectionalLight | null>(null);
  const locGroupRef = useRef<THREE.Group | null>(null);
  const satMeshesRef = useRef<Map<string, THREE.Mesh> | null>(null);
  const frameRef = useRef<number | null>(null);
  const animRef = useRef<{ from: THREE.Vector3; to: THREE.Vector3; start: number; duration: number } | null>(null);
  const lastViewEmitRef = useRef(0);
  const reducedMotionRef = useRef(false);

  function animateCameraTo(lat: number, lon: number, duration: number, distance?: number) {
    const camera = cameraRef.current;
    if (!camera) return;
    animRef.current = {
      from: camera.position.clone(),
      to: latLonToVector3(lat, lon, distance ?? camera.position.length()),
      start: performance.now(),
      duration: reducedMotionRef.current ? 0 : duration,
    };
  }

  function setDistance(distance: number) {
    const camera = cameraRef.current;
    if (!camera) return;
    camera.position.setLength(Math.min(MAX_DISTANCE, Math.max(MIN_DISTANCE, distance)));
  }

  useImperativeHandle(ref, () => ({
    reset: () => animateCameraTo(10, 20, 800, DEFAULT_DISTANCE),
    focusOn: (lat: number, lon: number) => animateCameraTo(lat, lon, 700),
    zoomIn: () => cameraRef.current && setDistance(cameraRef.current.position.length() * 0.8),
    zoomOut: () => cameraRef.current && setDistance(cameraRef.current.position.length() * 1.25),
  }));

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    reducedMotionRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.copy(latLonToVector3(10, 20, DEFAULT_DISTANCE));

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 3));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = !reducedMotionRef.current;
    controls.dampingFactor = 0.08;
    controls.minDistance = MIN_DISTANCE;
    controls.maxDistance = MAX_DISTANCE;
    controls.rotateSpeed = 0.45;
    controls.zoomSpeed = 0.6;

    scene.add(new THREE.AmbientLight(0xffffff, 0.3));
    const sunLight = new THREE.DirectionalLight(0xffffff, 1.3);
    sunLight.position.set(5, 2, 2);
    scene.add(sunLight);
    sunLightRef.current = sunLight;

    const loader = new THREE.TextureLoader();
    const earthMaterial = new THREE.MeshPhongMaterial({
      specular: new THREE.Color(0x333333),
      shininess: 12,
      normalScale: new THREE.Vector2(0.6, 0.6),
    });
    loader.load("/earth-texture.jpg", (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      earthMaterial.map = tex;
      earthMaterial.needsUpdate = true;
    });
    loader.load("/earth-specular.jpg", (tex) => {
      earthMaterial.specularMap = tex;
      earthMaterial.needsUpdate = true;
    });
    loader.load("/earth-normal.jpg", (tex) => {
      earthMaterial.normalMap = tex;
      earthMaterial.needsUpdate = true;
    });
    const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 96), earthMaterial);
    scene.add(earth);

    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.1, 64, 64),
      new THREE.ShaderMaterial({
        vertexShader: ATMOSPHERE_VERTEX,
        fragmentShader: ATMOSPHERE_FRAGMENT,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        transparent: true,
      })
    );
    scene.add(atmosphere);

    const locGroup = new THREE.Group();
    for (const loc of FEATURED_LOCATIONS) {
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.014, 24, 24),
        new THREE.MeshBasicMaterial({ color: AMBER })
      );
      dot.position.copy(latLonToVector3(loc.lat, loc.lon, 1.015));
      dot.userData.slug = loc.slug;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.024, 0.03, 96),
        new THREE.MeshBasicMaterial({ color: AMBER, side: THREE.DoubleSide, transparent: true, opacity: 0.8 })
      );
      ring.lookAt(dot.position.clone().multiplyScalar(2));
      ring.userData.isGlowRing = true;
      dot.add(ring);
      locGroup.add(dot);
    }
    scene.add(locGroup);
    locGroupRef.current = locGroup;

    const issGroup = new THREE.Group();
    issGroup.add(
      new THREE.Mesh(new THREE.SphereGeometry(0.018, 24, 24), new THREE.MeshBasicMaterial({ color: ACCENT })),
      new THREE.Mesh(
        new THREE.SphereGeometry(0.042, 24, 24),
        new THREE.MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.3, depthWrite: false })
      )
    );
    issGroup.visible = false;
    scene.add(issGroup);
    issGroupRef.current = issGroup;

    const trailLine = new THREE.Line(
      new THREE.BufferGeometry(),
      new THREE.LineDashedMaterial({ color: ACCENT, dashSize: 0.03, gapSize: 0.02, transparent: true, opacity: 0.7 })
    );
    trailLine.visible = false;
    scene.add(trailLine);
    trailLineRef.current = trailLine;

    const satMeshes = new Map<string, THREE.Mesh>();
    for (const sat of NOTABLE_SATELLITES) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.016, 20, 20),
        new THREE.MeshBasicMaterial({ color: sat.color })
      );
      mesh.visible = false;
      scene.add(mesh);
      satMeshes.set(sat.id, mesh);
    }
    satMeshesRef.current = satMeshes;

    let downPos: { x: number; y: number } | null = null;
    function onPointerDown(e: PointerEvent) {
      downPos = { x: e.clientX, y: e.clientY };
    }
    function onPointerUp(e: PointerEvent) {
      if (!downPos) return;
      const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      downPos = null;
      if (moved > 4) return;
      const rect = renderer.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(locGroup.children, false);
      if (hits.length > 0) onSelectLocation(hits[0].object.userData.slug as string);
    }
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    cameraRef.current = camera;
    controlsRef.current = controls;

    let running = true;
    function tick() {
      if (!running) return;
      const anim = animRef.current;
      if (anim) {
        const t = anim.duration === 0 ? 1 : Math.min(1, (performance.now() - anim.start) / anim.duration);
        const eased = 1 - (1 - t) * (1 - t);
        camera.position.lerpVectors(anim.from, anim.to, eased);
        if (t >= 1) animRef.current = null;
      }
      controls.update();

      const now = performance.now();
      const pulse = reducedMotionRef.current ? 1 : 1 + Math.sin(now / 450) * 0.22;
      locGroup.children.forEach((child) => {
        const ring = child.children.find((c) => c.userData.isGlowRing);
        if (ring) ring.scale.setScalar(pulse);
      });

      if (now - lastViewEmitRef.current > 150) {
        lastViewEmitRef.current = now;
        onViewCenterChange(vector3ToLatLon(camera.position.clone().normalize(), 1));
      }

      renderer.render(scene, camera);
      frameRef.current = requestAnimationFrame(tick);
    }

    function handleVisibility() {
      if (document.hidden) {
        running = false;
        if (frameRef.current) cancelAnimationFrame(frameRef.current);
      } else if (!running) {
        running = true;
        tick();
      }
    }
    document.addEventListener("visibilitychange", handleVisibility);

    tick();

    return () => {
      running = false;
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      document.removeEventListener("visibilitychange", handleVisibility);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      controls.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Line) {
          obj.geometry.dispose();
          const mat = obj.material;
          if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
          else mat.dispose();
        }
      });
      renderer.dispose();
      container.removeChild(renderer.domElement);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const group = issGroupRef.current;
    const line = trailLineRef.current;
    if (!group || !line) return;
    group.visible = showIss && !!issPosition;
    line.visible = showIss && !!issPosition;
    if (!issPosition) return;
    const radius = altitudeToRadius(issPosition.altitude);
    group.position.copy(latLonToVector3(issPosition.lat, issPosition.lon, radius));
    const points = issTrail.map((p) => latLonToVector3(p.lat, p.lon, radius));
    line.geometry.setFromPoints(points);
    line.computeLineDistances();
  }, [issPosition, issTrail, showIss]);

  useEffect(() => {
    const light = sunLightRef.current;
    if (!light || !solar) return;
    light.position.copy(latLonToVector3(solar.lat, solar.lon, 5));
  }, [solar]);

  useEffect(() => {
    const meshes = satMeshesRef.current;
    if (!meshes) return;
    for (const sat of NOTABLE_SATELLITES) {
      const mesh = meshes.get(sat.id);
      const pos = satellitePositions[sat.id];
      if (!mesh) continue;
      mesh.visible = !!pos;
      if (pos) mesh.position.copy(latLonToVector3(pos.lat, pos.lon, altitudeToRadius(pos.altitude)));
    }
  }, [satellitePositions]);

  useEffect(() => {
    const group = locGroupRef.current;
    if (!group) return;
    group.children.forEach((child) => {
      const mesh = child as THREE.Mesh;
      const isSelected = mesh.userData.slug === selectedSlug;
      mesh.scale.setScalar(isSelected ? 1.6 : 1);
    });
  }, [selectedSlug]);

  return <div ref={containerRef} className="h-full w-full" />;
});

export default ExploreGlobe;
