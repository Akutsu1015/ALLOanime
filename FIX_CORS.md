# 🔧 Fix CORS - Solution Complète

## Le Problème

Erreur CORS : Le backend bloque les requêtes du frontend.

```
Access to XMLHttpRequest has been blocked by CORS policy
```

---

## ✅ Solution en 3 Étapes

### **Étape 1 : Arrêter TOUS les serveurs**

**Dans CHAQUE terminal où tourne Node.js :**
```
Ctrl + C
```

Ou tuez tous les processus Node :
```powershell
Get-Process node | Stop-Process -Force
```

### **Étape 2 : Vérifier le fichier server.js**

Ouvrez `backend/server.js` et vérifiez que CORS est configuré comme ceci :

**Ligne 49-55 (AVANT Helmet et Rate Limiting) :**
```javascript
// CORS - DOIT ÊTRE EN PREMIER
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

Si ce n'est pas le cas, modifiez le fichier pour avoir CORS EN PREMIER.

### **Étape 3 : Redémarrer dans le bon ordre**

**Terminal 1 - Backend :**
```bash
cd c:/Users/Batou/Documents/alloanime/backend
npm run dev
```

**Attendez** de voir :
```
✅ Serveur prêt à recevoir des requêtes!
```

**Terminal 2 - Frontend :**
```bash
cd c:/Users/Batou/Documents/alloanime
npm run dev
```

**Attendez** de voir :
```
➜  Local:   http://localhost:3000/
```

---

## 🧪 Tester que CORS Fonctionne

### **Ouvrez** http://localhost:3000

### **F12** → Console → Tapez :
```javascript
fetch('http://localhost:5000/health').then(r => r.json()).then(console.log)
```

### **Résultat Attendu :**
```json
{
  "success": true,
  "message": "AlloAnime API is running",
  "version": "1.0.0",
  "timestamp": "2025-10-22T...",
  "mode": "personal"
}
```

✅ Si vous voyez ça → **CORS fonctionne !**
❌ Si erreur CORS → Recommencez les étapes

---

## 🔍 Si le Problème Persiste

### **Vérification 1 : Ports**
```bash
# Backend doit être sur 5000
curl http://localhost:5000/health

# Frontend doit être sur 3000
# Ouvrir http://localhost:3000 dans le navigateur
```

### **Vérification 2 : Variables d'environnement**

`backend/.env` doit contenir :
```env
PORT=5000
CORS_ORIGIN=http://localhost:3000
```

### **Vérification 3 : Ordre des middlewares**

Dans `server.js`, l'ordre DOIT être :
1. CORS (ligne ~49)
2. Helmet (ligne ~57)
3. Rate Limiting (ligne ~62)
4. Compression (ligne ~71)
5. Body Parser (ligne ~75)

---

## 🆘 Solution de Dernier Recours

### **1. Supprimez le dossier node_modules du backend**
```bash
cd backend
Remove-Item -Recurse -Force node_modules
```

### **2. Réinstallez**
```bash
npm install
```

### **3. Redémarrez**
```bash
npm run dev
```

---

## 📝 Checklist Finale

Avant de dire que ça ne fonctionne pas :

- [ ] Tous les processus Node ont été arrêtés
- [ ] `server.js` a CORS EN PREMIER (ligne 49)
- [ ] Backend redémarré et affiche "Serveur prêt"
- [ ] Frontend redémarré et affiche "Local: http://localhost:3000"
- [ ] Navigateur fermé complètement puis rouvert
- [ ] Test fetch dans la console effectué
- [ ] Mode navigation privée testé

---

## 🎯 Contact

Si après TOUT ça le problème persiste :

1. Prenez un screenshot de la console (F12)
2. Copiez les logs du terminal backend
3. Vérifiez qu'aucun antivirus/firewall ne bloque

---

**Bon courage ! Ça va fonctionner ! 💪**
