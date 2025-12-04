"use client";

import { useEffect, useState } from "react";
import DeckGL from "@deck.gl/react";
import { GeoJsonLayer, ScatterplotLayer } from "@deck.gl/layers";
import { HeatmapLayer } from "@deck.gl/aggregation-layers";
import { FlyToInterpolator } from "@deck.gl/core";
import maplibregl from "maplibre-gl";
import { Map } from "react-map-gl/maplibre";

const INITIAL_VIEW_STATE = {
  latitude: -8.4095,
  longitude: 115.1889,
  zoom: 8.5,
  pitch: 30,
  bearing: 10,
  transitionDuration: 800,
  transitionInterpolator: new FlyToInterpolator(),
};

const COLOR_MAP: Record<string, number[]> = {
  Gempa: [255, 70, 70, 220],
  Banjir: [70, 140, 255, 220],
  Longsor: [255, 180, 40, 220],
  Default: [0, 200, 140, 220],
};

export default function MapComponent() {
  const [data, setData] = useState<any>(null);
  const [hoverInfo, setHoverInfo] = useState<any>(null);

  useEffect(() => {
    fetch("/unified_map_refined.geojson")
      .then((res) => res.json())
      .then((d) => setData(d));
  }, []);

  const layers: any[] = [];

  if (data) {
    layers.push(
      new ScatterplotLayer<any>({
        id: "scatter-layer",
        data: data.features,
        getPosition: (d: any) => {
          const lat = d?.properties?.latitude_refined;
          const lon = d?.properties?.longitude_refined;
          if (lat != null && lon != null) return [lon, lat];
          return d.geometry?.coordinates ?? [0, 0];
        },
        getRadius: 300,
        radiusMinPixels: 5,
        radiusMaxPixels: 25,
        stroked: true,
        filled: true,
        lineWidthUnits: "pixels",
        lineWidthMinPixels: 1,
        getLineColor: [255, 255, 255, 200],
        getFillColor: ((d: any): [number, number, number, number] => {
          const t = d?.properties?.disaster_type;
          const c = COLOR_MAP[t] ?? COLOR_MAP.Default;
          return c as [number, number, number, number];
        }) as any,
        opacity: 0.9,
        pickable: true,
        onHover: (info: any) => setHoverInfo(info),
      })
    );

    layers.push(
      new GeoJsonLayer<any>({
        id: "geojson-layer",
        data,
        pointRadiusMinPixels: 6,
        getFillColor: ((d: any): [number, number, number, number] => {
          const t = d?.properties?.disaster_type;
          const c = COLOR_MAP[t] ?? COLOR_MAP.Default;
          return c as [number, number, number, number];
        }) as any,
        getLineColor: [255, 255, 255, 180],
        lineWidthMinPixels: 1.5,
        filled: true,
        stroked: true,
        pickable: true,
        onHover: (info: any) => setHoverInfo(info),
      })
    );

    layers.push(
      new HeatmapLayer<any>({
        id: "heatmap",
        data: data.features,
        getPosition: (d: any) => {
          const lat = d?.properties?.latitude_refined;
          const lon = d?.properties?.longitude_refined;
          if (lat != null && lon != null) return [lon, lat];
          return d.geometry?.coordinates ?? [0, 0];
        },
        getWeight: () => 1,
        radiusPixels: 60,
        intensity: 1.5,
        threshold: 0.03,
      })
    );
  }

  return (
    <>
      <DeckGL initialViewState={INITIAL_VIEW_STATE} controller layers={layers}>
        <Map
          mapLib={maplibregl}
          mapStyle="https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json"
        />
      </DeckGL>

      {hoverInfo?.object && (
        <div
          style={{
            position: "absolute",
            zIndex: 10,
            pointerEvents: "none",
            background: "rgba(0,0,0,0.75)",
            padding: "10px",
            color: "white",
            borderRadius: "6px",
            left: (hoverInfo.x ?? 0) + 10,
            top: (hoverInfo.y ?? 0) + 10,
            fontSize: "13px",
            boxShadow: "0 2px 12px rgba(0,0,0,0.4)",
            backdropFilter: "blur(6px)",
          }}
        >
          <div>
            <b>Disaster Type:</b> {hoverInfo.object.properties.disaster_type}
          </div>
          <div>
            <b>Sentiment:</b> {hoverInfo.object.properties.sentiment_label}
          </div>
          <div>
            <b>Coords:</b>{" "}
            {hoverInfo.object.properties.latitude_refined}, {hoverInfo.object.properties.longitude_refined}
          </div>
          <div>
            <b>Location:</b> {hoverInfo.object.properties.refined_location_query}
          </div>
        </div>
      )}

      <Legend />
    </>
  );
}

function Legend() {
  return (
    <div
      style={{
        position: "absolute",
        bottom: 20,
        left: 20,
        background: "rgba(255, 255, 255, 0.95)",
        padding: "14px 18px",
        borderRadius: "14px",
        fontSize: "16px",
        fontWeight: 500,
        lineHeight: "1.4",
        boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
        backdropFilter: "blur(6px)",
        color: "#222",
        marginBottom: 40,
      }}
    >
      <div style={{ fontSize: "17px", fontWeight: 600, marginBottom: 10 }}>
        Legend
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <LegendItem color="rgb(255,70,70)" label="Gempa (Earthquake)" />
        <LegendItem color="rgb(70,140,255)" label="Banjir (Flood)" />
        <LegendItem color="rgb(255,180,40)" label="Longsor (Landslide)" />
      </div>
    </div>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <span
        style={{
          width: 14,
          height: 14,
          background: color,
          borderRadius: "50%",
        }}
      ></span>
      {label}
    </div>
  );
}
