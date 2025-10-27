# 🎬 AlloAnime - Guide Complet

## 📋 Table des Matières

1. [Vue d'ensemble](#vue-densemble)
2. [Architecture](#architecture)
3. [Installation](#installation)
4. [Utilisation](#utilisation)
5. [API Documentation](#api-documentation)
6. [Fonctionnalités](#fonctionnalités)
7. [Sécurité](#sécurité)
8. [FAQ](#faq)

---

## 🎯 Vue d'ensemble

AlloAnime est une plateforme de streaming complète avec:
- **Frontend React moderne** avec TailwindCSS
- **Backend Node.js/Express** robuste
- **Upload et conversion vidéo** automatique avec FFmpeg
- **Scraping intelligent** de métadonnées (AniList, TMDB)
- **Streaming adaptatif** optimisé
- **Authentification JWT** sécurisée
- **Base de données SQLite** avec full-text search

### ℹ️ Note

**Système de streaming personnel:**
- Upload et partage de vos vidéos
- Conversion automatique
- Scraping de métadonnées

---

## 🏗️ Architecture

```
alloanime/
├── frontend/              # Application React
│   ├── src/
│   │   ├── components/   # Composants réutilisables
│   │   ├── pages/        # Pages de l'app
│   │   ├── services/     # API services
│   │   ├── context/      # React Context (Auth)
│   │   └── data/         # Données mock
│   └── public/
│
└── backend/              # API Node.js
    ├── src/
    │   ├── controllers/  # Logique métier
    │   ├── routes/       # Routes API
    │   ├── middleware/   # Middlewares
    │   ├── services/     # Services (FFmpeg, Scraping)
    │   ├── database/     # Configuration DB
    │   └── config/       # Configuration
    ├── uploads/          # Fichiers temporaires
    ├── videos/           # Vidéos converties
    ├── thumbnails/       # Vignettes
    └── data/            # Base de données
```

---

## 🚀 Installation

### Prérequis

- **Node.js** 18+ ([Télécharger](https://nodejs.org/))
- **FFmpeg** installé ([Télécharger](https://ffmpeg.org/download.html))
- **5GB** d'espace disque minimum
- **Windows 10+** / macOS / Linux

### Étape 1: Installer FFmpeg (si pas déjà fait)

**Windows:**
1. Télécharger FFmpeg depuis https://ffmpeg.org/download.html
2. Extraire dans `C:\ffmpeg`
3. Ajouter `C:\ffmpeg\bin` au PATH système

Vérifier l'installation:
```bash
ffmpeg -version
```

### Étape 2: Installation Frontend

```bash
cd alloanime
npm install
```

### Étape 3: Installation Backend

```bash
cd backend
npm install
```

### Étape 4: Configuration

1. Backend - Copier `.env.example` vers `.env`:
```bash
cd backend
copy .env.example .env
```

2. Frontend - Le fichier `.env` est déjà créé avec:
```
VITE_API_URL=http://localhost:5000/api
```

### Étape 5: Initialiser la base de données

```bash
cd backend
npm run migrate
npm run seed
```

### Étape 6: Lancer l'application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd ..
npm run dev
```

🎉 **Application accessible sur:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

---

## 💻 Utilisation

### Première Connexion

**Compte Admin par défaut:**
- Email: `admin@alloanime.local`
- Mot de passe: `Admin123!`

⚠️ **Changez le mot de passe en production!**

### Créer un compte

1. Aller sur http://localhost:3000/register
2. Remplir le formulaire
3. Connexion automatique

### Upload une vidéo

1. Se connecter
2. Cliquer sur "Upload" dans la navbar
3. Sélectionner un fichier vidéo (max 5GB)
4. Remplir les informations:
   - Titre
   - Description
   - Catégories
   - Type de licence
5. Cliquer sur "Uploader"

### Processus d'upload

```
Upload → Validation → Conversion MP4 → Génération Thumbnail → Scraping → Prêt
```

- La conversion peut prendre du temps selon la taille
- Le statut est visible dans le profil utilisateur
- Notification une fois terminé

### Regarder une vidéo

1. Parcourir les animés
2. Cliquer sur un animé
3. Cliquer sur "Regarder"
4. Lecteur vidéo avec contrôles complets

---

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication

#### Register
```http
POST /auth/register
Content-Type: application/json

{
  "username": "user123",
  "email": "user@example.com",
  "password": "password123"
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response: {
  "success": true,
  "data": {
    "user": {...},
    "token": "jwt_token_here"
  }
}
```

#### Get Profile
```http
GET /auth/me
Authorization: Bearer {token}
```

### Animes

#### Get All Animes
```http
GET /animes?category=action&status=ongoing&sort=rating&limit=20

Response: {
  "success": true,
  "count": 10,
  "data": [...]
}
```

#### Get Anime by ID
```http
GET /animes/:id
```

#### Create Anime (Auth required)
```http
POST /animes
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "My Anime",
  "description": "Description...",
  "year": 2024,
  "categories": ["action", "adventure"],
  "languages": ["fr", "ja"],
  "license_type": "personal"
}
```

#### Search
```http
GET /animes/search?q=naruto
```

### Upload

#### Upload Video (Auth required)
```http
POST /upload/video
Authorization: Bearer {token}
Content-Type: multipart/form-data

FormData:
- video: File
- anime_id: string
- episode_number: number
- language: string
- license_type: string
- auto_scrape: boolean
```

#### Get Upload Status
```http
GET /upload/status/:jobId
Authorization: Bearer {token}
```

### Streaming

#### Stream Video
```http
GET /stream/video/:videoId
Range: bytes=0-1024
```

#### Get Thumbnail
```http
GET /stream/thumbnail/:videoId
```

### Categories

#### Get All Categories
```http
GET /categories
```

---

## ⚡ Fonctionnalités

### Frontend

✅ **Interface Moderne**
- Design responsive (Mobile, Tablette, PC, TV)
- Animations fluides
- Navigation intuitive

✅ **Pages**
- Accueil avec hero et sections
- Catégories avec filtres
- Recherche avancée
- Détails d'animé complets
- Lecteur vidéo professionnel
- Upload avec progression
- Profil utilisateur avec stats

✅ **Authentification**
- Login/Register
- JWT tokens
- Session persistante
- Routes protégées

### Backend

✅ **Upload & Traitement**
- Validation fichiers (type, taille)
- Conversion automatique MP4
- Génération thumbnails
- Métadonnées vidéo (durée, résolution)

✅ **Scraping**
- AniList API
- TMDB API
- Extraction auto depuis nom fichier
- Mapping intelligent genres/catégories

✅ **Streaming**
- Range requests (streaming partiel)
- Optimisation bande passante
- Cache headers
- Multi-qualités (TODO)

✅ **Base de Données**
- SQLite avec WAL mode
- Full-text search (FTS5)
- Relations complexes
- Indexes optimisés

✅ **Sécurité**
- Rate limiting
- Helmet.js headers
- Validation Joi
- Bcrypt passwords
- JWT tokens
- CORS configuré

---

## 🔒 Sécurité

### Recommandations Production

1. **Changer les secrets**
```env
JWT_SECRET=votre-secret-ultra-securise-ici
ADMIN_PASSWORD=MotDePasseComplexe123!@#
```

2. **Utiliser HTTPS**
```bash
# Avec nginx reverse proxy
server {
    listen 443 ssl;
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    location / {
        proxy_pass http://localhost:3000;
    }
    
    location /api {
        proxy_pass http://localhost:5000;
    }
}
```

3. **Base de données**
- Sauvegardes régulières
- Permissions strictes
- Considérer PostgreSQL pour prod

4. **Monitoring**
- Logs application
- Métriques performance
- Alertes erreurs

---

## 📊 Performance

### Optimisations Incluses

- ✅ Compression Gzip
- ✅ Streaming par chunks
- ✅ Cache intelligent
- ✅ Index DB optimisés
- ✅ Lazy loading images
- ✅ Code splitting

### Pour Scalabilité

**Si > 100 utilisateurs simultanés:**

1. **PostgreSQL** au lieu de SQLite
2. **Redis** pour cache/sessions
3. **CDN** pour assets statiques
4. **Queue jobs** (Bull/BeeQueue) pour conversions
5. **Load balancer** si multiple instances
6. **S3/Cloud Storage** pour vidéos

---

## 🐛 Dépannage

### FFmpeg non trouvé

```bash
# Vérifier installation
ffmpeg -version

# Si erreur, spécifier le chemin dans .env
FFMPEG_PATH=C:/ffmpeg/bin/ffmpeg.exe
FFPROBE_PATH=C:/ffmpeg/bin/ffprobe.exe
```

### Port déjà utilisé

**Backend:**
```env
# Changer dans backend/.env
PORT=5001
```

**Frontend:**
```bash
# Vite propose automatiquement un autre port
```

### Base de données corrompue

```bash
cd backend
rm -rf data/
npm run migrate
npm run seed
```

### Conversion vidéo échoue

- Vérifier que FFmpeg est installé
- Vérifier l'espace disque
- Vérifier les logs backend
- Formats supportés: MP4, AVI, MKV, MOV, WEBM

### Upload échoue

- Taille max: 5GB
- Format vidéo uniquement
- Vérifier connexion réseau
- Vérifier espace disque

---

## 📝 FAQ

**Q: Puis-je uploader n'importe quelle vidéo?**
R: Non, seulement du contenu légal dont vous avez les droits.

**Q: Combien d'espace disque nécessaire?**
R: Minimum 5GB, recommandé 50GB+ pour plusieurs vidéos.

**Q: Puis-je changer le port?**
R: Oui, dans les fichiers `.env`.

**Q: Puis-je désactiver le scraping?**
R: Oui, passez `auto_scrape=false` lors de l'upload.

**Q: Puis-je ajouter des sous-titres?**
R: Pas encore, feature à venir.

**Q: Combien de temps prend la conversion?**
R: Dépend de la taille. ~1-5 minutes pour 1GB.

**Q: Puis-je héberger en ligne?**
R: Oui, mais assurez-vous d'avoir un contenu légal.

**Q: API externe nécessaire?**
R: Non, mais recommandé (TMDB API key gratuite).

---

## 🎯 Roadmap

### À venir

- [ ] Sous-titres support
- [ ] Multi-qualités streaming
- [ ] Système de commentaires
- [ ] Notifications push
- [ ] App mobile (React Native)
- [ ] Mode hors-ligne
- [ ] Watchlist partagée
- [ ] Recommandations AI
- [ ] Support Chromecast/AirPlay

---

## 🤝 Support

Pour questions ou problèmes:
1. Vérifier ce guide
2. Consulter les logs: `backend/logs/`
3. Vérifier issues GitHub
4. Créer une issue avec détails

---

## 📄 License

MIT License - Usage à vos propres risques

**Rappel:** Utilisez uniquement pour du contenu légal.

---

Créé avec ❤️ pour les fans d'animés
