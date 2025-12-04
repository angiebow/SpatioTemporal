"use client";

import { useEffect, useState } from "react";
import DeckGL from "@deck.gl/react";
import { GeoJsonLayer } from "@deck.gl/layers";
import { HeatmapLayer } from "@deck.gl/aggregation-layers";
import { ScatterplotLayer } from "@deck.gl/layers";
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
  transitionInterpolator: new FlyToInterpolator()
};

const COLOR_MAP: any = {
  Gempa: [255, 70, 70, 220],       // Vibrant red
  Banjir: [70, 140, 255, 220],     // Soft ocean blue
  Longsor: [255, 180, 40, 220],    // Warm orange
  Default: [0, 200, 140, 220],     // Greenish cyan
};

export default function MapComponent() {
  const [data, setData] = useState(null);
  const [hoverInfo, setHoverInfo] = useState(null);

  useEffect(() => {
    fetch("/unified_map.geojson")
      .then((res) => res.json())
      .then((d) => setData(d));
  }, []);

  const layers = [];

  if (data) {
    layers.push(
      new ScatterplotLayer({
        id: "scatter-layer",
        data: data.features,
        getPosition: (d) => d.geometry.coordinates,
        getRadius: 300,
        radiusMinPixels: 5,
        radiusMaxPixels: 25,
        stroked: true,
        filled: true,
        lineWidthUnits: "pixels",
        lineWidthMinPixels: 1,
        getLineColor: [255, 255, 255, 200],
        getFillColor: (d) =>
          COLOR_MAP[d.properties.disaster_type] || COLOR_MAP.Default,

        opacity: 0.9,
        pickable: true,
        onHover: (info) => setHoverInfo(info),
      })
    );

    layers.push(
      new GeoJsonLayer({
        id: "geojson-layer",
        data,
        pointRadiusMinPixels: 6,
        getFillColor: (f) =>
          COLOR_MAP[f.properties.disaster_type] || COLOR_MAP.Default,
        getLineColor: [255, 255, 255, 180],
        lineWidthMinPixels: 1.5,
        filled: true,
        stroked: true,
        pickable: true,
        onHover: (info) => setHoverInfo(info),
      })
    );

    layers.push(
      new HeatmapLayer({
        id: "heatmap",
        data: data.features,
        getPosition: (d) => d.geometry.coordinates,
        getWeight: () => 1,
        radiusPixels: 60,
        intensity: 1.5,
        threshold: 0.03,
      })
    );
  }

  return (
    <>
      <DeckGL
        initialViewState={INITIAL_VIEW_STATE}
        controller={true}
        layers={layers}
      >
        <Map
          mapLib={maplibregl}
          mapStyle="https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json" 
        />
      </DeckGL>

      {hoverInfo && hoverInfo.object && (
        <div
          style={{
            position: "absolute",
            zIndex: 10,
            pointerEvents: "none",
            background: "rgba(0,0,0,0.75)",
            padding: "10px",
            color: "white",
            borderRadius: "6px",
            left: hoverInfo.x + 10,
            top: hoverInfo.y + 10,
            fontSize: "13px",
            boxShadow: "0 2px 12px rgba(0,0,0,0.4)",
            backdropFilter: "blur(6px)"
          }}
        >
          <div><b>Type:</b> {hoverInfo.object.properties.disaster_type}</div>
          <div><b>Detected:</b> {hoverInfo.object.properties.location_detected}</div>
          <div><b>Coords:</b> {String(hoverInfo.object.geometry.coordinates)}</div>
        </div>
      )}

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
          marginBottom: 40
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

          </>
        );
      }

function LegendItem({ color, label }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <span
        style={{
          width: 14,
          height: 14,
          background: color,
          borderRadius: "50%"
        }}
      ></span>
      {label}
    </div>
  );
}
