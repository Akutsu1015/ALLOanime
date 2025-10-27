# 🎬 Guide d'Utilisation AlloAnime

## ✅ Étapes Simples pour Uploader une Vidéo

### 1. Se Connecter
- Aller sur http://localhost:3000/login
- **Email:** `admin@alloanime.com`
- **Mot de passe:** `Admin123!`
- Cliquer sur "Se connecter"

### 2. Aller sur Upload
- Cliquer sur le bouton "Upload" dans la navbar
- Ou aller directement sur http://localhost:3000/upload

### 3. Sélectionner un Fichier Vidéo
- Cliquer sur la zone de drop
- Sélectionner un fichier vidéo (MP4, AVI, MKV, MOV, WEBM)
- Maximum 5GB
- Le système va extraire automatiquement le titre

### 4. Remplir les Informations

**Obligatoire:**
- ✅ **Titre:** Nom de votre anime/vidéo
- ✅ **Description:** Une description courte
- ✅ **Année:** Année de sortie
- ✅ **Catégories:** Sélectionner au moins 1 catégorie

**Catégories Disponibles:**
- Action
- Aventure
- Comédie
- Drame
- Fantasy
- Romance
- Science-Fiction
- Thriller
- Horreur
- Mystère
- Slice of Life
- Sport
- Surnaturel
- Mecha

**Optionnel:**
- Numéro d'épisode (par défaut: 1)

### 5. Uploader
- Cliquer sur "Uploader"
- Une barre de progression apparaît
- Attendez que l'upload se termine

### 6. Traitement Automatique
Le système va automatiquement:
1. ✅ Valider le fichier
2. ✅ Convertir en MP4 si nécessaire
3. ✅ Générer une thumbnail
4. ✅ Scraper les métadonnées (titre, description, images)
5. ✅ Rendre la vidéo disponible

### 7. Regarder la Vidéo
- Aller dans votre profil
- Voir le statut de l'upload
- Une fois "completed", la vidéo est visible sur le site
- Cliquer sur l'anime pour voir les détails
- Cliquer sur "Regarder"

---

## 🔧 En Cas de Problème

### Erreur "FOREIGN KEY constraint failed"
✅ **CORRIGÉ** - La base a été nettoyée

### Erreur lors de l'upload
1. Vérifier la console du navigateur (F12)
2. Vérifier que le fichier fait moins de 5GB
3. Vérifier le format vidéo
4. Essayer avec un fichier MP4

### La vidéo ne se convertit pas
1. Vérifier que FFmpeg est installé: `ffmpeg -version`
2. Regarder les logs du backend
3. Vérifier l'espace disque disponible

### La vidéo ne s'affiche pas
1. Attendre que le statut soit "completed"
2. Recharger la page
3. Vérifier le profil utilisateur

---

## 📊 Commandes Utiles

### Nettoyer la base de données
```bash
cd backend
node clean-db.js
```

### Diagnostic
```bash
cd backend
node diagnostic.js
```

### Voir les animés
```bash
cd backend
node -e "import('./src/config/database.js').then(m => { const db = m.default; console.log(db.prepare('SELECT * FROM animes').all()); db.close(); })"
```

---

## 💡 Conseils

1. **Utilisez des MP4** - Pas de conversion nécessaire, plus rapide
2. **Titres clairs** - Aide au scraping automatique
3. **Bonnes descriptions** - Important pour la recherche
4. **Plusieurs catégories** - Meilleure découvrabilité

---

## 🎯 Exemple Complet

```
Titre: One Piece
Description: Les aventures de Monkey D. Luffy et son équipage
Année: 1999
Épisode: 1
Catégories: Action, Aventure, Comédie
```

Cliquer sur "Uploader" → Attendre → C'est prêt! 🎉

---

**Support:** Si vous avez des problèmes, vérifiez les logs du backend (terminal) et la console du navigateur (F12).
