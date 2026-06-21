-- Tabelle für Login/Registrierung
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Tabelle für Spots
CREATE TABLE spots (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    address VARCHAR(255) NOT NULL,
    lat DECIMAL(9,6) NOT NULL,
    lng DECIMAL(9,6) NOT NULL,
    is_free BOOLEAN DEFAULT true,
    created_by INTEGER REFERENCES users(id)
);

-- Testdaten einfügen (Passwort: "EVENBIGGER")
INSERT INTO users (email, password_hash) VALUES 
('BIGBIGBIGMARS ', '$2b$10$yp8rTmxpfDVmWAmSRWGrLe8T3TAfj9duEy5XzCVI.GxtcZmobGTyG');

INSERT INTO spots (name, address, lat, lng, is_free, created_by) VALUES 
('Bib Mannheim', 'Schloss, 68159 Mannheim', 49.4831, 8.4618, true, 1),
('Universitätsbibliothek Stuttgart','Hans-Thoma-Straße 51, 68163 Mannheim', 48.745570,  9.104940, true, 1),
('Bibliothek der Universität Heidelberg', 'Universitätsbibliothek Heidelberg, 107-109, Plöck, Altstadt, Heidelberg, Baden-Württemberg, 69117, Germany', 49.409752, 8.705889, true, 1);