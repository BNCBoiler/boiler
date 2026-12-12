// BNC Boiler Daily — เปิดแอปได้ทันทีจากที่เก็บไว้ในเครื่อง แล้วค่อยอัปเดตไฟล์ใหม่เบื้องหลัง
const CACHE = 'bnc-boiler-v5';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  // ฟอนต์: ใช้ที่เก็บไว้ (ไม่ต้องโหลดใหม่ทุกครั้ง)
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(CACHE).then(c => c.match(e.request).then(m => m || fetch(e.request).then(r => { c.put(e.request, r.clone()); return r; }))));
    return;
  }
  if (u.origin !== location.origin) return;   // ข้อมูลจาก Google Apps Script ไม่แคช
  // ไฟล์ของแอป: แสดงจากที่เก็บไว้ทันที แล้วโหลดเวอร์ชันใหม่เบื้องหลัง (ใช้ได้ตั้งแต่ครั้งถัดไป)
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request).then(m => {
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => m || c.match('./index.html'));
    return m || net;
  })));
});
