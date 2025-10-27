# AlloAnime Backend API

🎬 Backend complet pour la plateforme de streaming AlloAnime

## ⚖️ AVERTISSEMENT LÉGAL

**CE SYSTÈME EST CONÇU POUR UN USAGE LÉGAL UNIQUEMENT**

### Utilisations Autorisées :
✅ Contenu personnel privé (vidéos familiales, projets personnels)
✅ Contenu du domaine public
✅ Contenu Creative Commons avec licence appropriée
✅ Contenu dont vous possédez les droits

### Utilisations Interdites :
❌ Partage de contenu protégé par droits d'auteur
❌ Distribution non autorisée de films/séries/animés commerciaux
❌ Violation de droits de propriété intellectuelle

**L'utilisateur est seul responsable du contenu uploadé sur sa plateforme.**

---

## 🚀 Fonctionnalités

### Core Features
- 🔐 **Authentification JWT** - Système sécurisé multi-utilisateurs
- 📤 **Upload de fichiers** - Validation et sécurité intégrées
- 🎬 **Conversion vidéo** - FFmpeg pour optimisation MP4
- 🖼️ **Génération thumbnails** - Aperçus automatiques
- 🤖 **Scraping métadonnées** - TMDB & AniList API
- 📊 **Base de données** - SQLite pour simplicité
- 🎥 **Streaming adaptatif** - Range requests optimisés
- 🔍 **Recherche avancée** - Full-text search
- 👥 **Multi-utilisateurs** - Rôles et permissions
- 📈 **Analytics** - Statistiques de visionnage

### Sécurité
- 🛡️ **Rate limiting** - Protection DDoS
- 🔒 **Helmet.js** - Headers sécurisés
- ✅ **Validation Joi** - Vérification des entrées
- 🔐 **Bcrypt** - Hash des mots de passe
- 📝 **Logs détaillés** - Audit trail

### Performance
- ⚡ **Compression Gzip** - Réponses optimisées
- 💾 **Cache intelligent** - Réduction de charge
- 🎯 **Streaming efficace** - Range requests
- 🔄 **Job queue** - Traitement asynchrone

## 📦 Installation

### Prérequis
- Node.js 18+ 
- FFmpeg installé
- 5GB d'espace disque minimum

### Étapes

1. **Installer les dépendances**
```bash
cd backend
npm install
```

2. **Installer FFmpeg**

**Windows:**
```bash
# Via Chocolatey
choco install ffmpeg

# Ou télécharger depuis: https://ffmpeg.org/download.html
```

**Linux:**
```bash
sudo apt update
sudo apt install ffmpeg
```

**macOS:**
```bash
brew install ffmpeg
```

3. **Configurer l'environnement**
```bash
cp .env.example .env
# Éditer .env avec vos paramètres
```

4. **Initialiser la base de données**
```bash
npm run migrate
npm run seed
```

5. **Lancer le serveur**
```bash
# Développement
npm run dev

# Production
npm start
```

Le serveur démarre sur `http://localhost:5000`

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Créer un compte
- `POST /api/auth/login` - Se connecter
- `GET /api/auth/me` - Profil utilisateur

### Animes
- `GET /api/animes` - Liste des animés
- `GET /api/animes/:id` - Détails d'un animé
- `POST /api/animes` - Créer un animé (admin)
- `PUT /api/animes/:id` - Modifier un animé (admin)
- `DELETE /api/animes/:id` - Supprimer un animé (admin)

### Upload
- `POST /api/upload/video` - Upload vidéo
- `POST /api/upload/validate` - Valider un fichier
- `GET /api/upload/status/:id` - Statut de conversion

### Streaming
- `GET /api/stream/:id` - Stream vidéo
- `GET /api/stream/:id/thumbnail` - Thumbnail

### Search
- `GET /api/search?q=query` - Rechercher
- `GET /api/categories` - Liste des catégories

### Admin
- `GET /api/admin/stats` - Statistiques
- `GET /api/admin/users` - Liste utilisateurs
- `POST /api/admin/scrape/:id` - Scraper métadonnées

## 🔧 Configuration

### Variables d'environnement importantes

```env
# Mode légal
LEGAL_MODE=personal  # ou public-legal

# Taille max upload (5GB par défaut)
MAX_FILE_SIZE=5368709120

# API externe pour métadonnées
TMDB_API_KEY=votre-clé-api
```

## 🏗️ Architecture

```
backend/
├── src/
│   ├── config/         # Configuration
│   ├── controllers/    # Logique métier
│   ├── middleware/     # Middlewares Express
│   ├── models/         # Modèles de données
│   ├── routes/         # Routes API
│   ├── services/       # Services (FFmpeg, scraping, etc.)
│   ├── database/       # DB setup et migrations
│   └── utils/          # Utilitaires
├── uploads/            # Fichiers temporaires
├── videos/             # Vidéos converties
├── thumbnails/         # Vignettes
└── data/              # Base de données SQLite
```

## 🎯 Workflow Upload

1. **Upload** - Fichier uploadé via API
2. **Validation** - Vérification format et taille
3. **Scan** - Détection type de fichier
4. **Conversion** - FFmpeg vers MP4 optimisé
5. **Thumbnail** - Génération aperçu
6. **Scraping** - Recherche métadonnées
7. **Storage** - Sauvegarde en base
8. **Ready** - Disponible pour streaming

## 🔒 Sécurité

### Protection intégrée
- Validation stricte des entrées
- Rate limiting par IP
- JWT avec expiration
- Headers sécurisés (Helmet)
- CORS configuré
- Logs d'audit

### Recommandations
- Changer JWT_SECRET en production
- Utiliser HTTPS en production
- Sauvegarder régulièrement la DB
- Limiter les permissions utilisateurs
- Monitorer l'espace disque

## 📊 Performance

### Optimisations
- Compression Gzip automatique
- Streaming par chunks
- Cache des métadonnées
- Jobs asynchrones pour conversion
- Index DB optimisés

### Scalabilité
Pour plus de charge :
- Utiliser PostgreSQL au lieu de SQLite
- Ajouter Redis pour cache
- Service queue (Bull/BeeQueue)
- CDN pour vidéos
- Load balancer

## 🐛 Troubleshooting

**FFmpeg non trouvé ?**
```bash
# Vérifier installation
ffmpeg -version

# Spécifier le chemin dans .env
FFMPEG_PATH=/usr/local/bin/ffmpeg
```

**Erreur de permission ?**
```bash
# Donner les droits sur les dossiers
chmod -R 755 uploads videos thumbnails
```

**Port déjà utilisé ?**
```bash
# Changer le port dans .env
PORT=5001
```

## 📝 License

MIT License - Usage à vos propres risques

## 🤝 Support

Pour questions ou problèmes, ouvrir une issue sur GitHub.

**Rappel** : Utilisez ce système de manière responsable et légale uniquement.
