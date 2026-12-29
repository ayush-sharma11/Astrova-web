"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EARTH_RADIUS_KM, latLonToVector3, vector3ToLatLon } from "@/lib/geo3d";

export interface Globe3DHandle {
  recenter: () => void;
  focusOn: (lat: number, lon: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
}

interface Props {
  position: { lat: number; lon: number; altitude: number } | null;
  trail: { lat: number; lon: number }[];
  solar: { lat: number; lon: number } | null;
  follow: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
  onViewCenterChange: (coord: { lat: number; lon: number }) => void;
}

const DEFAULT_DISTANCE = 2.4;
const MIN_DISTANCE = 1.5;
const MAX_DISTANCE = 4.5;
const ACCENT = 0x8b5cf6;

function altitudeToRadius(altitudeKm: number): number {
  return 1 + (altitudeKm / EARTH_RADIUS_KM) * 1.5;
}

const Globe3D = forwardRef<Globe3DHandle, Props>(function Globe3D(
  { position, trail, solar, follow, onDragStart, onDragEnd, onViewCenterChange },
  ref
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const issGroupRef = useRef<THREE.Group | null>(null);
  const trailLineRef = useRef<THREE.Line | null>(null);
  const sunLightRef = useRef<THREE.DirectionalLight | null>(null);
  const frameRef = useRef<number | null>(null);
  const followRef = useRef(follow);
  const animRef = useRef<{ from: THREE.Vector3; to: THREE.Vector3; start: number; duration: number } | null>(null);
  const lastViewEmitRef = useRef(0);
  const reducedMotionRef = useRef(false);

  followRef.current = follow;

  function animateCameraTo(lat: number, lon: number, duration: number) {
    const camera = cameraRef.current;
    if (!camera) return;
    const distance = camera.position.length();
    const to = latLonToVector3(lat, lon, distance);
    animRef.current = {
      from: camera.position.clone(),
      to,
      start: performance.now(),
      duration: reducedMotionRef.current ? 0 : duration,
    };
  }

  function setDistance(distance: number) {
    const camera = cameraRef.current;
    if (!camera) return;
    const clamped = Math.min(MAX_DISTANCE, Math.max(MIN_DISTANCE, distance));
    camera.position.setLength(clamped);
  }

  useImperativeHandle(ref, () => ({
    recenter: () => {
      if (position) animateCameraTo(position.lat, position.lon, 700);
    },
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
    camera.position.set(0, 0, DEFAULT_DISTANCE);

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
    controls.rotateSpeed = 0.5;
    controls.zoomSpeed = 0.6;
    controls.addEventListener("start", onDragStart);
    controls.addEventListener("end", onDragEnd);

    scene.add(new THREE.AmbientLight(0xffffff, 0.4));
    const sunLight = new THREE.DirectionalLight(0xffffff, 1.1);
    sunLight.position.set(5, 2, 2);
    scene.add(sunLight);
    sunLightRef.current = sunLight;

    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(1, 96, 96),
      new THREE.MeshPhongMaterial({ color: 0x0b0b14, emissive: 0x020203, shininess: 3 })
    );
    scene.add(earth);
    scene.add(buildGraticule());

    const issGroup = new THREE.Group();
    const issCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 24, 24),
      new THREE.MeshBasicMaterial({ color: ACCENT })
    );
    const issGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.042, 24, 24),
      new THREE.MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.3, depthWrite: false })
    );
    issGroup.add(issCore, issGlow);
    issGroup.visible = false;
    scene.add(issGroup);
    issGroupRef.current = issGroup;

    const trailLine = new THREE.Line(
      new THREE.BufferGeometry(),
      new THREE.LineDashedMaterial({ color: ACCENT, dashSize: 0.03, gapSize: 0.02, transparent: true, opacity: 0.7 })
    );
    scene.add(trailLine);
    trailLineRef.current = trailLine;

    fetch("/earth-land.json")
      .then((r) => r.json())
      .then((rings: [number, number][][]) => {
        const group = new THREE.Group();
        const material = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4 });
        for (const ring of rings) {
          const points = ring.map(([lon, lat]) => latLonToVector3(lat, lon, 1.004));
          group.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points), material));
        }
        scene.add(group);
      })
      .catch(() => {
        // continent outlines are a visual enhancement only; the globe still works without them
      });

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    sceneRef.current = scene;
    cameraRef.current = camera;
    rendererRef.current = renderer;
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
      controls.removeEventListener("start", onDragStart);
      controls.removeEventListener("end", onDragEnd);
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
    if (!group || !position) return;
    const radius = altitudeToRadius(position.altitude);
    group.position.copy(latLonToVector3(position.lat, position.lon, radius));
    group.visible = true;
    if (followRef.current) animateCameraTo(position.lat, position.lon, 900);
  }, [position]);

  useEffect(() => {
    if (follow && position) animateCameraTo(position.lat, position.lon, 700);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [follow]);

  useEffect(() => {
    const line = trailLineRef.current;
    if (!line || !position) return;
    const radius = altitudeToRadius(position.altitude);
    const points = trail.map((p) => latLonToVector3(p.lat, p.lon, radius));
    line.geometry.setFromPoints(points);
    line.computeLineDistances();
  }, [trail, position]);

  useEffect(() => {
    const light = sunLightRef.current;
    if (!light || !solar) return;
    light.position.copy(latLonToVector3(solar.lat, solar.lon, 5));
  }, [solar]);

  return <div ref={containerRef} className="h-full w-full" />;
});

function buildGraticule(): THREE.LineSegments {
  const points: number[] = [];
  for (let lonDeg = -180; lonDeg < 180; lonDeg += 30) {
    for (let latDeg = -80; latDeg < 80; latDeg += 4) {
      const p1 = latLonToVector3(latDeg, lonDeg, 1.001);
      const p2 = latLonToVector3(latDeg + 4, lonDeg, 1.001);
      points.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
    }
  }
  for (let latDeg = -60; latDeg <= 60; latDeg += 30) {
    for (let lonDeg = -180; lonDeg < 180; lonDeg += 4) {
      const p1 = latLonToVector3(latDeg, lonDeg, 1.001);
      const p2 = latLonToVector3(latDeg, lonDeg + 4, 1.001);
      points.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  const material = new THREE.LineBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.12 });
  return new THREE.LineSegments(geometry, material);
}

export default Globe3D;
