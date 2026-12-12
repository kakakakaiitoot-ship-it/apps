// アプリ置き場：ネットがなくても ひらけるようにする しくみ（サービスワーカー）
// ・ネットのある ところで 一度 アプリ置き場か アプリを ひらくと、下の ファイルを iPad に ほぞんします
// ・ネットが あるときは、うらで あたらしい ものに 入れかえます（つぎに ひらいたときに 反映）
// ・アプリを ふやしたら、下の FILES に フォルダと ファイルを たし、CACHE の 数字を 1つ 上げる
const CACHE = 'apps-v1';
const FILES = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png",
  "./habatobi/",
  "./habatobi/index.html",
  "./haiku/",
  "./haiku/html2canvas.min.js",
  "./haiku/index.html",
  "./hanga/",
  "./hanga/index.html",
  "./jugyokiroku/",
  "./jugyokiroku/index.html",
  "./junbi-gacha/",
  "./junbi-gacha/index.html",
  "./junbi-gacha/cards/card01.jpg",
  "./junbi-gacha/cards/card02.jpg",
  "./junbi-gacha/cards/card03.jpg",
  "./junbi-gacha/cards/card04.jpg",
  "./junbi-gacha/cards/card05.jpg",
  "./junbi-gacha/cards/card06.jpg",
  "./junbi-gacha/cards/card07.jpg",
  "./junbi-gacha/cards/card08.jpg",
  "./junbi-gacha/cards/card09.jpg",
  "./junbi-gacha/cards/card10.jpg",
  "./junbi-gacha/cards/card11.jpg",
  "./junbi-gacha/cards/card12.jpg",
  "./junbi-gacha/cards/card13.jpg",
  "./junbi-gacha/cards/card14.jpg",
  "./junbi-gacha/cards/card15.jpg",
  "./junbi-gacha/cards/card16.jpg",
  "./junbi-gacha/cards/card17.jpg",
  "./junbi-gacha/cards/card18.jpg",
  "./junbi-gacha/cards/card19.jpg",
  "./junbi-gacha/cards/card20.jpg",
  "./junbi-gacha/cards/card21.jpg",
  "./junbi-gacha/cards/card22.jpg",
  "./junbi-gacha/cards/card23.jpg",
  "./junbi-gacha/cards/card24.jpg",
  "./junbi-gacha/cards/card25.jpg",
  "./junbi-gacha/cards/card26.jpg",
  "./junbi-gacha/cards/card27.jpg",
  "./junbi-gacha/cards/card28.jpg",
  "./junbi-gacha/cards/card29.jpg",
  "./junbi-gacha/cards/card30.jpg",
  "./junbi-gacha/cards/card31.jpg",
  "./junbi-gacha/cards/card32.jpg",
  "./junbi-gacha/cards/card33.jpg",
  "./junbi-gacha/cards/card34.jpg",
  "./junbi-gacha/cards/card35.jpg",
  "./junbi-gacha/cards/card36.jpg",
  "./junbi-gacha/cards/card37.jpg",
  "./junbi-gacha/cards/card38.jpg",
  "./junbi-gacha/cards/card39.jpg",
  "./junbi-gacha/cards/card40.jpg",
  "./junbi-gacha/cards/card41.jpg",
  "./junbi-gacha/cards/card42.jpg",
  "./junbi-gacha/cards/card43.jpg",
  "./junbi-gacha/cards/card44.jpg",
  "./junbi-gacha/cards/card45.jpg",
  "./junbi-gacha/cards/card46.jpg",
  "./junbi-gacha/cards/card47.jpg",
  "./junbi-gacha/cards/card48.jpg",
  "./junbi-gacha/cards/card49.jpg",
  "./junbi-gacha/cards/card50.jpg",
  "./koepost/",
  "./koepost/index.html",
  "./kuku/",
  "./kuku/index.html",
  "./okurete-camera/",
  "./okurete-camera/apple-touch-icon.png",
  "./okurete-camera/icon-192.png",
  "./okurete-camera/icon-512.png",
  "./okurete-camera/index.html",
  "./okurete-camera/manifest.webmanifest",
  "./okurete-camera/sw.js",
  "./onsei/",
  "./onsei/index.html",
  "./orei/",
  "./orei/index.html",
  "./romaji/",
  "./romaji/index.html",
  "./shuji/",
  "./shuji/index.html",
  "./taiiku/",
  "./taiiku/index.html",
  "./taiiku-worksheet/",
  "./taiiku-worksheet/index.html"
];
// 外の サイトで ほぞんして よいもの（一覧ページの フォント）
const EXTERNAL = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all(FILES.map(f => c.add(f).catch(() => null))))  // 1つ だめでも ほかは ほぞん
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('apps-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;   // どうがの とちゅう よみこみは ネットに まかせる
  const url = new URL(req.url);
  const same = url.origin === self.location.origin;
  if (!same && !EXTERNAL.includes(url.hostname)) return;          // GAS や Gemini などは さわらない
  if (same && url.pathname.endsWith('.mp4')) return;

  e.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: same });
    const net = fetch(req)
      .then(res => { if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()); return res; })
      .catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    const res = await net;
    if (res) return res;
    if (req.mode === 'navigate') {
      // 「/hanga」のように さいごの / が ない ときも ひらけるように
      const alt = await cache.match(url.pathname.replace(/\/?$/, '/'), { ignoreSearch: true });
      return alt || (await cache.match('./')) || Response.error();
    }
    return Response.error();
  }));
});
