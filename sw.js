// Tyler's Games offline cache. Bump VERSION whenever you upload new files.
const VERSION = 'tylers-games-v163';
<<<<<<< Updated upstream
const FILES = ['./', './index.html', './gatedash.html', './swamp.html', './chess.html', './checkers.html', './connect4.html', './uno.html', './gofish.html', './mancala.html', './mancala-art.js', './gems.html', './gems-art.js', './pizza.html', './pizza-art.js', './copter.html', './pool.html', './hockey.html', './clearland.html', './climb.html', './fireside.html', './fireside-words.js', './fireside-defs.js', './jigsaw.html', './jigsaw-scenes.js', './crossword.html', './crossword-puzzles.js', './swamp-music.js', './swamp-beach.js', './swamp-jungle.js', './swamp-volcano.js', './games/sudoku.js', './games/sudoku.css', './games/veggie-chop.js', './games/veggie-chop-art.js', './games/veggie-chop.css', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
=======
const FILES = ['./', './index.html', './gatedash.html', './swamp.html', './chess.html', './checkers.html', './connect4.html', './uno.html', './gofish.html', './mancala.html', './mancala-art.js', './pizza.html', './pizza-art.js', './copter.html', './pool.html', './hockey.html', './clearland.html', './climb.html', './fireside.html', './fireside-words.js', './fireside-defs.js', './jigsaw.html', './jigsaw-scenes.js', './crossword.html', './crossword-puzzles.js', './swamp-music.js', './swamp-beach.js', './swamp-jungle.js', './swamp-volcano.js', './games/sudoku.js', './games/sudoku.css', './games/veggie-chop.js', './games/veggie-chop-art.js', './games/veggie-chop.css', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
>>>>>>> Stashed changes

self.addEventListener('install', e => {
  // save each file on its own, so one missing or slow file can't block the whole update
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(FILES.map(f => c.add(new Request(f, { cache: 'no-cache' })).catch(() => {})))).then(() => self.skipWaiting()));
});

// the app asks which version is running (for the Updates button)
self.addEventListener('message', e => {
  if (e.data && e.data.q === 'v' && e.ports && e.ports[0]) e.ports[0].postMessage({ v: VERSION });
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// The page itself: get the newest copy when there's signal (so updates show on the first open),
// fall back to the saved copy when offline or if the network takes longer than 4 seconds.
function pageFirst(req) {
  // each page is saved under its own name (gatedash.html and swamp.html run in a frame inside index.html)
  const pth = new URL(req.url).pathname;
  // game script and style files (swamp-*.js, games/*.js, games/*.css) are kept fresh like pages so they always match their page;
  // they're saved under their path from the app folder (e.g. ./games/sudoku.js) so the folder isn't lost
  const rel = './' + pth.slice(new URL(self.registration.scope).pathname.length);
  const key = (pth.endsWith('.js') || pth.endsWith('.css')) ? rel : pth.endsWith('/clearland.html') ? './clearland.html' : pth.endsWith('/gatedash.html') ? './gatedash.html' : pth.endsWith('/swamp.html') ? './swamp.html' : pth.endsWith('/checkers.html') ? './checkers.html' : pth.endsWith('/connect4.html') ? './connect4.html' : pth.endsWith('/uno.html') ? './uno.html' : pth.endsWith('/gofish.html') ? './gofish.html' : pth.endsWith('/mancala.html') ? './mancala.html' : pth.endsWith('/gems.html') ? './gems.html' : pth.endsWith('/pizza.html') ? './pizza.html' : pth.endsWith('/copter.html') ? './copter.html' : pth.endsWith('/pool.html') ? './pool.html' : pth.endsWith('/hockey.html') ? './hockey.html' : pth.endsWith('/climb.html') ? './climb.html' : pth.endsWith('/fireside.html') ? './fireside.html' : pth.endsWith('/jigsaw.html') ? './jigsaw.html' : pth.endsWith('/crossword.html') ? './crossword.html' : './index.html';
  return caches.open(VERSION).then(cache => {
    const saved = () => cache.match(req, { ignoreSearch: true }).then(hit => hit || cache.match(key));
    const net = fetch(req, { cache: 'no-cache' }).then(res => {
      if (res && res.ok) { cache.put(key, res.clone()); return res; }
      return saved().then(hit => hit || res);
    });
    const slow = new Promise(r => setTimeout(r, 4000)).then(saved);
    return Promise.race([net.catch(saved), slow.then(hit => hit || net)]);
  });
}

// Icons and other files: saved copy first, refreshed in the background.
self.addEventListener('fetch', e => {
  // '?fresh' requests (the app's update check) always go straight to the network
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin || new URL(e.request.url).searchParams.has('fresh')) return;
  const path = new URL(e.request.url).pathname;
  if (e.request.mode === 'navigate' || path.endsWith('/') || path.endsWith('/index.html') || path.endsWith('/clearland.html') || path.endsWith('/gatedash.html') || path.endsWith('/swamp.html') || path.endsWith('/checkers.html') || path.endsWith('/connect4.html') || path.endsWith('/uno.html') || path.endsWith('/gofish.html') || path.endsWith('/mancala.html') || path.endsWith('/gems.html') || path.endsWith('/pizza.html') || path.endsWith('/copter.html') || path.endsWith('/pool.html') || path.endsWith('/hockey.html') || path.endsWith('/climb.html') || path.endsWith('/fireside.html') || path.endsWith('/jigsaw.html') || path.endsWith('/crossword.html') || path.endsWith('.js') || path.endsWith('.css')) {
    e.respondWith(pageFirst(e.request));
    return;
  }
  e.respondWith(
    caches.open(VERSION).then(cache =>
      cache.match(e.request, { ignoreSearch: true }).then(hit => {
        const net = fetch(e.request)
          .then(res => { if (res && res.ok) cache.put(e.request, res.clone()); return res; })
          .catch(() => hit || cache.match('./index.html'));
        return hit || net;
      })
    )
  );
});
