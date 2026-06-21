require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const pool = require('./db');
const authRouter = require('./routes/auth');
const authenticateToken = require('./middleware/authenticateToken');

const app = express();
const port = process.env.PORT || 6767;

// --- SICHERHEITS-SETUP ---
app.use(helmet()); // Setzt sichere HTTP-Header gegen XSS etc.
app.use(cors());
app.use(express.json());

// Rate Limiting (Schutz vor DDoS / Brute-Force)
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 Minuten
    max: 100, // max 100 Anfragen pro IP
    message: "Zu viele Anfragen von dieser IP, bitte versuche es später erneut."
});
app.use('/api/', apiLimiter);

// --- AUTH-ROUTEN ---
// stellt bereit: POST /api/auth/register, POST /api/auth/login
app.use('/api/auth', authRouter);

// --- ROUTEN BEISPIEL (Spots abrufen) ---
app.get('/api/spots', async (req, res) => {
    try {
        const { is_free } = req.query;
        let query = 'SELECT * FROM spots';
        let values = [];

        // Simple Filter-Logik
        if (is_free === 'true') {
            query += ' WHERE is_free = $1';
            values.push(true);
        }

        const result = await pool.query(query, values); // Sichere Parameter gegen SQL-Injection!
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Interner Serverfehler" });
    }
});

// --- BEISPIEL: GESCHÜTZTE ROUTE ---
// Nur erreichbar mit gültigem JWT im Header: "Authorization: Bearer <token>"
app.post('/api/spots', authenticateToken, async (req, res) => {
    try {
        const { name, address, lat, lng, is_free } = req.body;

        const result = await pool.query(
            `INSERT INTO spots (name, address, lat, lng, is_free, created_by)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [name, address, lat, lng, is_free, req.user.id]
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Interner Serverfehler" });
    }
});

// --- EIGENEN SPOT BEARBEITEN (UPDATE) ---
app.put('/api/spots/:id', authenticateToken, async (req, res) => {
    try {
        const { name, address, is_free, lat, lng } = req.body;
        const result = await pool.query(
            `UPDATE spots 
             SET name = $1, address = $2, is_free = $3, lat = $4, lng = $5 
             WHERE id = $6 AND created_by = $7 
             RETURNING *`,
            [name, address, is_free, lat, lng, req.params.id, req.user.id]
        );

        if (result.rowCount === 0) {
            return res.status(403).json({ error: "Nicht autorisiert oder Spot existiert nicht." });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Fehler beim Bearbeiten" });
    }
});

// --- EIGENEN SPOT LÖSCHEN (DELETE) ---
app.delete('/api/spots/:id', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            'DELETE FROM spots WHERE id = $1 AND created_by = $2 RETURNING *',
            [req.params.id, req.user.id]
        );

        if (result.rowCount === 0) {
            return res.status(403).json({ error: "Nicht autorisiert oder Spot existiert nicht." });
        }
        res.json({ message: "Erfolgreich gelöscht" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Fehler beim Löschen" });
    }
});

app.listen(port, () => {
    console.log(`Backend läuft auf Port ${port}`);
});
