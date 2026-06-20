-- Tabellen erstellen
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('student', 'admin')),
    password_hash VARCHAR(255) NOT NULL -- In einer echten App gehasht!
);

CREATE TABLE spots (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    lat NUMERIC(10, 7) NOT NULL,
    lng NUMERIC(10, 7) NOT NULL,
    access_type VARCHAR(50) NOT NULL, -- z.B. 'Jeder', 'Nur Studenten'
    is_free BOOLEAN NOT NULL,
    created_by INTEGER REFERENCES users(id)
);

-- Testuser mit unterschiedlichen Rollen einfügen (Anforderung erfüllt)
INSERT INTO users (username, role, password_hash) VALUES 
('test_student', 'student', 'passwort123'),
('admin_user', 'admin', 'adminpass');

-- Test-Lernplätze einfügen
INSERT INTO spots (name, description, lat, lng, access_type, is_free, created_by) VALUES 
('Universitätsbibliothek', 'Ruhiger Lernort mit Steckdosen', 49.487459, 8.466039, 'Nur Studenten', true, 1),
('Café Extrablatt', 'Gut für Gruppenarbeiten, aber laut', 49.488333, 8.464722, 'Jeder', false, 1);