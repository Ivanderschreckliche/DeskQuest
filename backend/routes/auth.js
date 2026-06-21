const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../db');

const router = express.Router();
const SALT_ROUNDS = 10;

// --- REGISTRIERUNG ---
// POST /api/auth/register  { email, password }
router.post('/register', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: "Username und Passwort erforderlich" });
    }
    if (password.length < 8) {
        return res.status(400).json({ error: "Passwort muss mindestens 8 Zeichen haben" });
    }

    try {
        const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
        if (existing.rows.length > 0) {
            return res.status(409).json({ error: "Username bereits registriert" });
        }

        const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

        const result = await pool.query(
            `INSERT INTO users (email, password_hash) VALUES ($1, $2)
             RETURNING id, email, created_at`,
            [email, passwordHash]
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Interner Serverfehler" });
    }
});

// --- LOGIN ---
// POST /api/auth/login  { email, password }
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: "Username und Passwort erforderlich" });
    }

    try {
        const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        const user = result.rows[0];

        // Bewusst gleiche Fehlermeldung bei "User nicht gefunden" und "Passwort falsch"
        // -> verhindert, dass Angreifer herausfinden können, welche Usernames registriert sind.
        if (!user) {
            return res.status(401).json({ error: "Username oder Passwort falsch" });
        }

        const passwordMatches = await bcrypt.compare(password, user.password_hash);
        if (!passwordMatches) {
            return res.status(401).json({ error: "Username oder Passwort falsch" });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: '2h' }
        );

        res.json({ token });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Interner Serverfehler" });
    }
});

module.exports = router;
