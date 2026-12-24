require('dotenv').config();
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const db = require('./src/db');
const { fetchPublicProfile, buildNonOfficialEstimations } = require('./src/robloxService');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", 'https://cdn.jsdelivr.net', 'https://unpkg.com'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'https://tr.rbxcdn.com', 'https://*.rbxcdn.com']
      }
    }
  })
);

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Trop de requêtes. Patiente une minute avant de réessayer.' }
});

app.use('/api/', apiLimiter);

function validateRobloxUsername(raw) {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim();
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(cleaned)) {
    return null;
  }
  return cleaned;
}

app.get('/api/wrapped/:username', async (req, res) => {
  const username = validateRobloxUsername(req.params.username);
  if (!username) {
    return res.status(400).json({
      error: 'Pseudo Roblox invalide (3 à 20 caractères, lettres, chiffres ou _ uniquement).'
    });
  }

  try {
    const existingUser = db.getUserByUsername(username);
    let todaySnapshot = existingUser ? db.getTodaySnapshot(existingUser.user_id) : null;
    let fromCache = false;
    let profileData = null;

    if (todaySnapshot && todaySnapshot.raw_json) {
      profileData = JSON.parse(todaySnapshot.raw_json);
      fromCache = true;
    } else {
      profileData = await fetchPublicProfile(username);
      if (!profileData) {
        return res.status(404).json({
          error: `Le compte Roblox « ${username} » est introuvable.`
        });
      }
      todaySnapshot = db.saveDailySnapshot(profileData);
    }

    const history = db.getUserHistory(profileData.userId);
    const estimations = buildNonOfficialEstimations(profileData);

    return res.json({
      fromCache,
      snapshotDate: todaySnapshot.snapshot_date,
      profile: profileData,
      estimations,
      tracking: {
        firstSeenDate: history.user.first_seen_date,
        daysTracked: history.snapshots.length,
        snapshots: history.snapshots
      }
    });
  } catch (err) {
    console.error('[API ERROR]', err.message);
    return res.status(502).json({
      error: err.message || 'Erreur lors de la communication avec les services Roblox.'
    });
  }
});

app.get('/api/history/:userId', (req, res) => {
  const userId = Number(req.params.userId);
  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({ error: 'Identifiant utilisateur invalide.' });
  }

  const history = db.getUserHistory(userId);
  if (!history) {
    return res.status(404).json({ error: 'Aucun historique enregistré pour ce compte.' });
  }

  return res.json({
    user: history.user,
    daysTracked: history.snapshots.length,
    snapshots: history.snapshots
  });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`ROBLOX WRAPPED 2026 démarré sur http://localhost:${PORT}`);
});
