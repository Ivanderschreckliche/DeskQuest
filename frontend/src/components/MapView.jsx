import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect } from 'react';

// Hilfskomponente, um die Karte beim Suchen neu zu zentrieren
function UpdateMapCenter({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

function MapView({ spots, center }) {
  const tileUrl = import.meta.env.VITE_MAP_URL || "http://localhost:8167/tile/{z}/{x}/{y}.png";

  return (
    <div style={{ height: "100%", width: "100%", border: "2px solid #FF7FEC", boxSizing: "border-box" }}>
      <MapContainer center={center} zoom={13} style={{ height: "100%", width: "100%" }}>
        <UpdateMapCenter center={center} />
        <TileLayer url={tileUrl} />
        
        {spots.map(spot => (
          <Marker key={spot.id} position={[spot.lat, spot.lng]}>
            <Popup>
              <strong style={{ color: "black", fontFamily: "sans-serif" }}>{spot.name}</strong><br/>
              <span style={{ color: "black", fontFamily: "sans-serif" }}>
                Kostenlos: {spot.is_free ? "Ja" : "Nein"}
              </span>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export default MapView;