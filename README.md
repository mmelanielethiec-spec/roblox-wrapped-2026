# ROBLOX WRAPPED 2026

Application web full-stack (Node.js + SQLite + API officielles publiques Roblox) pour consulter les statistiques publiques vérifiées d'un compte Roblox et suivre leur évolution quotidienne.

## Sécurité et confidentialité
- Aucune connexion Roblox requise.
- Ne demande jamais de mot de passe ni de cookie `.ROBLOSECURITY`.
- Utilise exclusivement les endpoints publics officiels de Roblox.
- Cache quotidien intégré (1 instantané maximum par joueur et par jour).

## Installation sur Windows 11

1. Installe **Node.js LTS** (version 18 ou 20+) depuis https://nodejs.org/.
2. Extrais le dossier `roblox-wrapped-2026`.
3. Ouvre **PowerShell** dans ce dossier et lance :
   ```powershell
   npm install
   ```
4. Copie `.env.example` en `.env` (optionnel) :
   ```powershell
   Copy-Item .env.example .env
   ```

## Lancement local

```powershell
npm start
```
Ouvre ensuite : **http://localhost:3000**

## Déploiement sur GitHub + Render / Railway
1. Pousse ce dossier sur ton dépôt GitHub (`git init`, `git add .`, `git commit -m "Initial commit"`, `git push`).
2. Crée un **Web Service** Node.js sur **Render.com** ou **Railway.app**.
3. Build command : `npm install`
4. Start command : `npm start`
5. Ajoute un disque persistant monté sur `/opt/render/project/src/data` pour conserver `roblox_wrapped.db`.
