"use client";

import { useState, useEffect } from "react";
import DeckGL from "@deck.gl/react";
import { GeoJsonLayer } from "@deck.gl/layers";
import maplibregl from "maplibre-gl";
import { Map } from "react-map-gl/maplibre";

const INITIAL_VIEW_STATE = {
  latitude: -8.4095,
  longitude: 115.1889,
  zoom: 8.5,
  pitch: 0,
  bearing: 0,
};

export default function MapComponent() {
  const [geojsonData, setGeojsonData] = useState(null);

  useEffect(() => {
    fetch("/unified_map.geojson")
      .then((res) => res.json())
      .then((data) => setGeojsonData(data))
      .catch((err) => console.error("Failed to load GeoJSON:", err));
  }, []);

  const layers = [
    geojsonData &&
      new GeoJsonLayer({
        id: "geojson-layer",
        data: geojsonData,
        filled: true,
        pointRadiusMinPixels: 4,
        getPointRadius: 5,
        getFillColor: [255, 140, 0, 180], 
        getLineColor: [0, 0, 0, 200],
        lineWidthMinPixels: 1,
        pickable: true, 
      }),
  ];

  return (
    <DeckGL
      initialViewState={INITIAL_VIEW_STATE}
      controller={true}
      layers={layers}
    >
      <Map
        mapLib={maplibregl}
        mapStyle="https://basemaps.cartocdn.com/gl/positron-gl-style/style.json"
      />
    </DeckGL>
  );
}
