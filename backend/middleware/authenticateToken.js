const jwt = require('jsonwebtoken');

// Erwartet Header: "Authorization: Bearer <token>"
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: "Kein Token vorhanden" });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: "Token ungültig oder abgelaufen" });
        }
        req.user = user; // enthält z.B. { id, email }
        next();
    });
}

module.exports = authenticateToken;
