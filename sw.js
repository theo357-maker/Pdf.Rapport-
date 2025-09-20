// Nom du cache. Changez ce nom pour forcer la mise à jour du cache.
const CACHE_NAME = 'rapports-repetition-v1.2'; 

// Liste des fichiers essentiels à mettre en cache pour que l'application fonctionne hors ligne.
const FILES_TO_CACHE = [
  '/',
  'index.html',
  'gestionnaire.html', // Assurez-vous que ce fichier existe ou retirez-le de la liste
  'manifest.json',
  'R.png', // Votre logo principal
  'icon-192x192.png',
  'icon-512x512.png',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'
];

// 1. Événement d'installation : mise en cache des fichiers de l'application.
self.addEventListener('install', (event ) => {
  console.log('[Service Worker] Installation...');
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Mise en cache des fichiers de l\'application');
      return cache.addAll(FILES_TO_CACHE);
    })
  );
  self.skipWaiting(); // Force le nouveau Service Worker à s'activer immédiatement.
});

// 2. Événement d'activation : nettoyage des anciens caches.
self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Activation...');
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(keyList.map((key) => {
        // Si le nom du cache n'est pas le nouveau, on le supprime.
        if (key !== CACHE_NAME) {
          console.log('[Service Worker] Suppression de l\'ancien cache', key);
          return caches.delete(key);
        }
      }));
    })
  );
  self.clients.claim(); // Permet au SW de contrôler les clients non contrôlés immédiatement.
});

// 3. Événement de fetch : servir les fichiers depuis le cache en priorité.
self.addEventListener('fetch', (event) => {
  // On ne met en cache que les requêtes GET (pas les POST, etc.)
  if (event.request.method !== 'GET') {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((response) => {
      // Si la ressource est dans le cache, on la retourne.
      if (response) {
        console.log(`[Service Worker] Ressource trouvée dans le cache: ${event.request.url}`);
        return response;
      }
      
      // Sinon, on essaie de la récupérer sur le réseau.
      console.log(`[Service Worker] Ressource non trouvée, récupération sur le réseau: ${event.request.url}`);
      return fetch(event.request);
    })
  );
});

// 4. Écoute du message pour activer la mise à jour.
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    console.log('[Service Worker] Message SKIP_WAITING reçu. Activation de la nouvelle version.');
    self.skipWaiting();
  }
});
