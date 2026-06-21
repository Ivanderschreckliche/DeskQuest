import React, { useState } from 'react';
import axios from 'axios';

function LoginForm({ onLoginSuccess }) {
  // State, um zwischen Login (true) und Registrierung (false) zu wechseln
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Holt die Backend-URL aus der Docker-Umgebungsvariable oder nutzt den Fallback-Port 6767
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:6767';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    // Endpunkt dynamisch je nach Modus wählen
    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';

    try {
      const response = await axios.post(`${apiUrl}${endpoint}`, {
        email: email,
        password: password
      });

      if (isLogin) {
        // --- LOGIN ERFOLGREICH ---
        const token = response.data.token;
        localStorage.setItem('token', token); // Token für zukünftige Requests speichern
        
        if (onLoginSuccess) {
          onLoginSuccess(token); // Benachrichtigt die App.jsx, dass der User drin ist
        }
      } else {
        // --- REGISTRIERUNG ERFOLGREICH ---
        setMessage('ACCOUNT_CREATED // Bitte logge dich jetzt ein.');
        setIsLogin(true); // Automatisch zum Login wechseln
        setPassword(''); // Passwort-Feld leeren
      }
    } catch (err) {
      // Fehlerbehandlung: Zeigt die Fehlermeldung des Backends an
      if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error);
      } else {
        setError('CRITICAL_ERROR // Keine Verbindung zum Authentifizierungsserver.');
      }
    }
  };

  return (
    <div className="card">
      {/* Überschrift im Retro-Hacker-Style */}
      <h2>{isLogin ? ':: USER_LOGIN ::' : ':: SIGN_UP_NEW_USER ::'}</h2>
      
      {/* Fehler- und Erfolgsmeldungen */}
      {error && (
        <div style={{ color: '#ff0055', marginBottom: '15px', textTransform: 'uppercase' }}>
          [SYSTEM_ERROR] {error}
        </div>
      )}
      {message && (
        <div style={{ color: 'var(--neon-yellow)', marginBottom: '15px' }}>
          [SUCCESS] {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '15px' }}>
          <label htmlFor="email" style={{ display: 'block', marginBottom: '5px' }}>
            NET_ADDRESS (EMAIL):
          </label>
          <input
            type="text"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="user@spotfinder.de"
            required
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label htmlFor="password" style={{ display: 'block', marginBottom: '5px' }}>
            SECURE_KEY (PASSWORD):
          </label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="********"
            required
          />
        </div>

        <button type="submit" style={{ width: '100%' }}>
          {isLogin ? 'EXECUTE_LOGIN_' : 'CONFIRM_REGISTRATION_'}
        </button>
      </form>

      {/* Switcher zwischen Login und Registrierung */}
      <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '1rem' }}>
        <span
          onClick={() => {
            setIsLogin(!isLogin);
            setError('');
            setMessage('');
          }}
          style={{
            color: 'var(--neon-pink)',
            cursor: 'pointer',
            textDecoration: 'underline',
            textTransform: 'uppercase'
          }}
        >
          {isLogin ? '>> Neuen Account erstellen' : '>> Bereits registriert? Zum Login'}
        </span>
      </div>
    </div>
  );
}

export default LoginForm;