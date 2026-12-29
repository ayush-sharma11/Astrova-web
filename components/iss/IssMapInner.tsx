"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { terminatorCurve } from "@/lib/terminator";

export interface IssMapHandle {
  recenter: () => void;
}

interface Props {
  position: { lat: number; lon: number } | null;
  trail: { lat: number; lon: number }[];
  solar: { lat: number; lon: number } | null;
  follow: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
}

const WORLD_COPIES = [-360, 0, 360];

function offsetLatLngs(latLngs: [number, number][], offset: number): [number, number][] {
  return latLngs.map(([lat, lon]) => [lat, lon + offset]);
}

function addRepeatingLine(map: L.Map, latLngs: [number, number][], options: L.PolylineOptions): L.Polyline[] {
  return WORLD_COPIES.map((offset) => L.polyline(offsetLatLngs(latLngs, offset), options).addTo(map));
}

/**
 * Splits a lat/lon path wherever consecutive points cross the antimeridian
 * (±180° longitude), so Leaflet draws separate segments instead of a single
 * straight line jumping across the entire map.
 */
function splitAtAntimeridian(points: [number, number][]): [number, number][][] {
  if (points.length === 0) return [];
  const segments: [number, number][][] = [];
  let current: [number, number][] = [points[0]];
  for (let i = 1; i < points.length; i++) {
    if (Math.abs(points[i][1] - points[i - 1][1]) > 180) {
      segments.push(current);
      current = [];
    }
    current.push(points[i]);
  }
  segments.push(current);
  return segments;
}

function buildGraticuleLines(): [number, number][][] {
  const lines: [number, number][][] = [];
  for (let lon = -180; lon <= 180; lon += 30) {
    const line: [number, number][] = [];
    for (let lat = -80; lat <= 80; lat += 4) line.push([lat, lon]);
    lines.push(line);
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const line: [number, number][] = [];
    for (let lon = -180; lon <= 180; lon += 4) line.push([lat, lon]);
    lines.push(line);
  }
  return lines;
}

const IssMapInner = forwardRef<IssMapHandle, Props>(function IssMapInner(
  { position, trail, solar, follow, onDragStart, onDragEnd },
  ref
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const polylineRef = useRef<L.Polyline | null>(null);
  const terminatorRef = useRef<L.Polyline[]>([]);
  const followRef = useRef(follow);
  followRef.current = follow;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [0, 0],
      zoom: 3,
      minZoom: 2,
      maxZoom: 10,
      zoomControl: false,
      attributionControl: false,
      maxBounds: [
        [-90, -Infinity],
        [90, Infinity],
      ],
      maxBoundsViscosity: 1.0,
      worldCopyJump: true,
    });

    terminatorRef.current = addRepeatingLine(map, [], {
      color: "#8b5cf6",
      weight: 1.5,
      opacity: 0.5,
      dashArray: "2 5",
      interactive: false,
    });

    for (const line of buildGraticuleLines()) {
      addRepeatingLine(map, line, {
        color: "#8b5cf6",
        weight: 1,
        opacity: 0.1,
        interactive: false,
      });
    }

    fetch("/earth-land.json")
      .then((r) => r.json())
      .then((rings: [number, number][][]) => {
        for (const ring of rings) {
          const latLngs = ring.map(([lon, lat]): [number, number] => [lat, lon]);
          for (const segment of splitAtAntimeridian(latLngs)) {
            addRepeatingLine(map, segment, {
              color: "#ffffff",
              weight: 1,
              opacity: 0.4,
              interactive: false,
            });
          }
        }
      })
      .catch(() => {
        // land outlines are a visual enhancement only; the tracker still works without them
      });

    markerRef.current = L.marker([0, 0], {
      icon: L.divIcon({
        className: "iss-marker-wrap",
        html: '<span class="iss-marker-dot" />',
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      }),
    }).addTo(map);

    polylineRef.current = L.polyline([], {
      color: "#8b5cf6",
      weight: 2,
      opacity: 0.7,
      dashArray: "4 6",
    }).addTo(map);

    map.on("dragstart", onDragStart);
    map.on("dragend", onDragEnd);

    mapRef.current = map;
    const invalidateTimer = setTimeout(() => map.invalidateSize(), 150);

    return () => {
      clearTimeout(invalidateTimer);
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!mapRef.current || !position) return;
    const latLng: L.LatLngExpression = [position.lat, position.lon];
    markerRef.current?.setLatLng(latLng);
    if (followRef.current) mapRef.current.panTo(latLng, { animate: true, duration: 0.8 });
  }, [position]);

  useEffect(() => {
    const points = trail.map((p): [number, number] => [p.lat, p.lon]);
    polylineRef.current?.setLatLngs(splitAtAntimeridian(points));
  }, [trail]);

  useEffect(() => {
    if (!solar) return;
    const curve = terminatorCurve(solar.lat, solar.lon);
    terminatorRef.current.forEach((line, i) => {
      const offset = WORLD_COPIES[i];
      line.setLatLngs(curve.map(([lat, lon]): [number, number] => [lat, lon + offset]));
    });
  }, [solar]);

  useImperativeHandle(ref, () => ({
    recenter: () => {
      if (mapRef.current && position) mapRef.current.panTo([position.lat, position.lon]);
    },
  }));

  return <div ref={containerRef} className="h-full w-full" />;
});

export default IssMapInner;
