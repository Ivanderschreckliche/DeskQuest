import { useState, useEffect } from 'react';
import axios from 'axios';
import MapView from './components/MapView';

function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; 
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)));
}

// Hilfsfunktion um die User-ID aus dem JWT-Token zu extrahieren
const getUserIdFromToken = (token) => {
  if (!token) return null;
  try {
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload)).id;
  } catch (e) { return null; }
};

function App() {
  const [spots, setSpots] = useState([]);
  const [searchLocation, setSearchLocation] = useState('');
  const [radius, setRadius] = useState(10);
  const [userCoords, setUserCoords] = useState({ lat: 49.48, lng: 8.46 });
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [tip, setTip] = useState(null);

  // Neuer State für den Filter ("all" oder "mine")
  const [viewMode, setViewMode] = useState('all'); 
  // Neuer State: Enthält die ID des Spots, der gerade bearbeitet wird (null = neuer Spot)
  const [editSpotId, setEditSpotId] = useState(null);

  const [Username, setUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  const [newSpot, setNewSpot] = useState({ name: '', address: '', is_free: true, lat: null, lng: null });
  const [addressSuggestions, setAddressSuggestions] = useState([]);

  const currentUserId = getUserIdFromToken(token);

  const showTip = (message) => {
    setTip(message);
    setTimeout(() => setTip(null), 4000);
  };

  useEffect(() => { fetchSpots(); }, []);

  const fetchSpots = async () => {
    try {
      const res = await axios.get('http://localhost:6767/api/spots');
      setSpots(res.data);
    } catch (err) { console.error(err); }
  };

  // DYNAMISCHE SUCHE
  useEffect(() => {
    if (!searchLocation.trim()) return;
    const delayDebounceFn = setTimeout(async () => {
      try {
        const res = await axios.get(`http://localhost:8067/search`, {
          params: { q: searchLocation, format: 'json', limit: 1 }
        });
        if (res.data.length > 0) {
          setUserCoords({ lat: parseFloat(res.data[0].lat), lng: parseFloat(res.data[0].lon) });
        } else {
          showTip("TIPP: Dieser Sektor existiert auf der Karte nicht.");
        }
      } catch (err) { console.error(err); }
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchLocation]);

  // AUTOFILL
  useEffect(() => {
    if (newSpot.address.trim().length < 3 || newSpot.lat) {
      setAddressSuggestions([]);
      return;
    }
    const delayDebounceFn = setTimeout(async () => {
      try {
        const res = await axios.get(`http://localhost:8067/search`, {
          params: { q: newSpot.address, format: 'json', limit: 5 }
        });
        setAddressSuggestions(res.data);
      } catch (err) { console.error(err); }
    }, 400);
    return () => clearTimeout(delayDebounceFn);
  }, [newSpot.address, newSpot.lat]);

  const handleSelectSuggestion = (suggestion) => {
    setNewSpot({
      ...newSpot,
      address: suggestion.display_name,
      lat: parseFloat(suggestion.lat),
      lng: parseFloat(suggestion.lon)
    });
    setAddressSuggestions([]);
  };

  // AUTH LOGIK
  const handleAuth = async (e) => {
    e.preventDefault();
    const endpoint = isRegisterMode ? 'register' : 'login';
    try {
      const res = await axios.post(`http://localhost:6767/api/auth/${endpoint}`, { email: Username, password: authPassword });
      if (isRegisterMode) {
        showTip("TIPP: Identität verifiziert. Logge dich ein, um fortzufahren.");
        setIsRegisterMode(false);
      } else {
        const jwtToken = res.data.token;
        localStorage.setItem('token', jwtToken);
        setToken(jwtToken);
        setUsername('');
        setAuthPassword('');
        showTip("TIPP: Verbindung zum Netzwerk hergestellt.");
      }
    } catch (err) { showTip("TIPP: Rauschen in der Leitung. Überprüfe deine Zugangsdaten."); }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken('');
    setViewMode('all');
    showTip("TIPP: Verbindung getrennt. Bleib im Untergrund.");
  };

  // SPOT ERSTELLEN ODER BEARBEITEN
  const handleSubmitSpot = async (e) => {
    e.preventDefault();
    if (!token) return showTip("TIPP: Nur verifizierte User können das Netzwerk manipulieren.");

    let finalLat = newSpot.lat;
    let finalLng = newSpot.lng;

    if (!finalLat || !finalLng) {
      try {
        const geoRes = await axios.get(`http://localhost:8067/search`, {
          params: { q: newSpot.address, format: 'json', limit: 1 }
        });
        if (geoRes.data.length === 0) return showTip("TIPP: Diese Koordinaten sind ein blinder Fleck.");
        finalLat = parseFloat(geoRes.data[0].lat);
        finalLng = parseFloat(geoRes.data[0].lon);
      } catch (err) { return showTip("TIPP: Systemfehler beim Scannen der Koordinaten."); }
    }

    try {
      if (editSpotId) {
        // BEARBEITEN (PUT)
        await axios.put(`http://localhost:6767/api/spots/${editSpotId}`, 
          { name: newSpot.name, address: newSpot.address, is_free: newSpot.is_free, lat: finalLat, lng: finalLng }, 
          { headers: { Authorization: `Bearer ${token}` } }
        );
        showTip("TIPP: Die Parameter des Knotens wurden überschrieben.");
      } else {
        // ERSTELLEN (POST)
        await axios.post('http://localhost:6767/api/spots', 
          { name: newSpot.name, address: newSpot.address, is_free: newSpot.is_free, lat: finalLat, lng: finalLng }, 
          { headers: { Authorization: `Bearer ${token}` } }
        );
        showTip("TIPP: Die Matrix wurde um einen Knotenpunkt erweitert.");
      }
      
      // Formular zurücksetzen
      setNewSpot({ name: '', address: '', is_free: true, lat: null, lng: null });
      setEditSpotId(null);
      fetchSpots(); 
    } catch (err) { 
      showTip("TIPP: Eine Anomalie verhindert die Speicherung."); 
    }
  };

  // SPOT LÖSCHEN
  const handleDeleteSpot = async (id) => {
    try {
      await axios.delete(`http://localhost:6767/api/spots/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      showTip("TIPP: Knotenpunkt aus der Datenbank radiert.");
      if (editSpotId === id) {
        // Falls wir den gelöschten Spot gerade bearbeitet haben, Formular leeren
        setNewSpot({ name: '', address: '', is_free: true, lat: null, lng: null });
        setEditSpotId(null);
      }
      fetchSpots();
    } catch (err) {
      showTip("TIPP: Du hast keine Berechtigung, diese Daten zu löschen.");
    }
  };

  // BEARBEITUNGS-MODUS STARTEN
  const startEditing = (spot) => {
    setNewSpot({ name: spot.name, address: spot.address, is_free: spot.is_free, lat: spot.lat, lng: spot.lng });
    setEditSpotId(spot.id);
    showTip("TIPP: Editier-Modus aktiviert. Passe die Parameter an.");
  };

  const cancelEditing = () => {
    setNewSpot({ name: '', address: '', is_free: true, lat: null, lng: null });
    setEditSpotId(null);
  };

  // FILTERUNG ANWENDEN
  const filteredSpots = spots.filter(spot => {
    // Wenn ViewMode auf "mine" steht, filtern wir fremde Spots aus
    if (viewMode === 'mine' && spot.created_by !== currentUserId) return false;
    
    const dist = getDistance(userCoords.lat, userCoords.lng, spot.lat, spot.lng);
    return dist <= radius;
  });

  return (
    <div className="dashboard">
      {tip && <div className="tip-box">{tip}</div>}

      <div className="top-bar">
        <h2>★ SPOTFINDER ★</h2>
        <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
          <input 
            type="text" 
            placeholder="Standort eingeben..." 
            value={searchLocation} 
            onChange={(e) => setSearchLocation(e.target.value)} 
          />
          <label>Umkreis (km):</label>
          <input 
            type="number" 
            value={radius} 
            onChange={(e) => setRadius(Number(e.target.value))} 
            style={{ width: '70px' }}
          />
          
          {/* TOGGLE BUTTON: Alle Spots / Meine Spots (Nur wenn eingeloggt) */}
          {token && (
            <button 
              className={`toggle-btn ${viewMode === 'mine' ? 'active' : ''}`}
              onClick={() => setViewMode(viewMode === 'all' ? 'mine' : 'all')}
            >
              {viewMode === 'all' ? 'ALLE SPOTS' : 'MEINE SPOTS'}
            </button>
          )}
        </div>
        
        <div className="auth-status">
          {token ? (
            <button onClick={handleLogout} className="logout-btn">LOGOUT</button>
          ) : (
            <span style={{ color: 'var(--neon-yellow)' }}>[ GAST-MODUS ]</span>
          )}
        </div>
      </div>

      <div className="panel">
        <h3>ERGEBNISSE ({filteredSpots.length})</h3>
        {filteredSpots.map(spot => {
          const dist = getDistance(userCoords.lat, userCoords.lng, spot.lat, spot.lng).toFixed(1);
          // Gehört der Spot dem aktuell angemeldeten User?
          const isMySpot = spot.created_by === currentUserId;

          return (
            <div key={spot.id} className="spot-card">
              <h4>{spot.name}</h4>
              <p style={{ fontSize: '0.9rem', color: '#ccc' }}>{spot.address}</p>
              <p>Entfernung: {dist} km</p>
              <p>Kostenlos: {spot.is_free ? "JA" : "NEIN"}</p>
              
              {/* EIGENE SPOTS: Edit & Delete Buttons */}
              {isMySpot && (
                <div style={{ marginTop: '10px' }}>
                  <button className="action-btn edit" onClick={() => startEditing(spot)}>BEARBEITEN</button>
                  <button className="action-btn delete" onClick={() => handleDeleteSpot(spot.id)}>LÖSCHEN</button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="panel" style={{ padding: 0, border: 'none' }}>
        <MapView spots={filteredSpots} center={[userCoords.lat, userCoords.lng]} />
      </div>

      <div className="panel">
        {!token ? (
          <div>
            <h3>{isRegisterMode ? "ACCOUNT ERSTELLEN" : "ANMELDEN"}</h3>
            <form onSubmit={handleAuth}>
              <input type="text" placeholder="Username" required value={Username} onChange={(e) => setUsername(e.target.value)} />
              <input type="password" placeholder="Passwort" required value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} />
              <button type="submit" style={{ width: '100%', marginTop: '10px' }}>{isRegisterMode ? "SIGN-UP" : "LOGIN"}</button>
            </form>
            <p onClick={() => setIsRegisterMode(!isRegisterMode)} style={{ color: 'var(--neon-yellow)', cursor: 'pointer', textAlign: 'center', marginTop: '20px', textDecoration: 'underline' }}>
              {isRegisterMode ? "TIPP: Frequenz bekannt? Hier einloggen" : "TIPP: Neue Identität? Hier Registrieren"}
            </p>
          </div>
        ) : (
          <div>
            {/* DYNAMISCHE ÜBERSCHRIFT: Erstellen oder Bearbeiten */}
            <h3>{editSpotId ? "SPOT BEARBEITEN" : "NEUEN SPOT ERSTELLEN"}</h3>
            <form onSubmit={handleSubmitSpot}>
              <input 
                type="text" 
                placeholder="Name des Ortes" 
                required 
                value={newSpot.name}
                onChange={(e) => setNewSpot({...newSpot, name: e.target.value})}
              />
              
              <div className="autocomplete-wrapper">
                <input 
                  type="text" 
                  placeholder="Genaue Adresse..." 
                  required 
                  value={newSpot.address}
                  onChange={(e) => setNewSpot({...newSpot, address: e.target.value, lat: null, lng: null})}
                />
                
                {addressSuggestions.length > 0 && (
                  <ul className="suggestions-dropdown">
                    {addressSuggestions.map((suggestion) => (
                      <li key={suggestion.place_id} className="suggestion-item" onClick={() => handleSelectSuggestion(suggestion)}>
                        {suggestion.display_name}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <label style={{ display: 'block', marginBottom: '20px', cursor: 'pointer', marginTop: '10px' }}>
                <input 
                  type="checkbox" 
                  checked={newSpot.is_free}
                  onChange={(e) => setNewSpot({...newSpot, is_free: e.target.checked})}
                /> Kostenlos zum Lernen?
              </label>
              
              <button type="submit" style={{ width: '100%' }}>{editSpotId ? "ÄNDERUNGEN SPEICHERN" : "SPEICHERN"}</button>
              
              {/* ABBRECHEN BUTTON FÜR EDIT-MODUS */}
              {editSpotId && (
                <button type="button" onClick={cancelEditing} style={{ width: '100%', marginTop: '10px', borderColor: '#ff0055', color: '#ff0055' }}>
                  ABBRECHEN
                </button>
              )}
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;