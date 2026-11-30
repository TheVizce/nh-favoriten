// Favoriten-Archiv – Lesezeichen (Bookmarklet) zum Hinzufügen ohne Browser-Erweiterung.
// Läuft auf nhentai.net: auf einer Galerie (/g/123/) oder auf deiner Favoriten-Seite.
// Lädt die Galerie-Daten über die öffentliche API (ohne Key, 20 Abfragen/Minute)
// und übergibt sie über die Adresse (#nhadd=…) an das Tool, das sie in den Eingang legt.
// Hinweis: kein "#" und kein "%" im Code verwenden – beides stört in javascript:-Adressen.
(async () => {
  const T = 'https://thevizce.github.io/nh-favoriten/';
  const m = location.pathname.match(/^\/g\/(\d+)/);
  let ids = [];
  if (m) ids = [m[1]];
  else if (/favorites/.test(location.pathname)) {
    ids = [...document.querySelectorAll('.gallery-favorite,.gallery')]
      .map(e => e.dataset.id || ((e.querySelector('a[href*="/g/"]') || {}).getAttribute?.('href') || '').match(/\d+/)?.[0])
      .filter((v, i, a) => v && a.indexOf(v) === i);
  }
  if (!ids.length) return alert('Favoriten-Archiv: Öffne eine Galerie oder deine Favoriten-Seite und tippe dann das Lesezeichen an.');
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;z-index:2147483647;left:10px;right:10px;top:10px;background:rgb(27,27,31);color:white;padding:14px 16px;border-radius:12px;font:15px/1.4 system-ui,sans-serif;box-shadow:0 8px 30px black;border:2px solid rgb(237,37,83)';
  document.body.appendChild(box);
  let stop = false;
  box.onclick = () => { stop = true; };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const EXT = { jpg: 'j', jpeg: 'j', png: 'p', gif: 'g', webp: 'w', avif: 'a' };
  const pack = d => {
    const mid = String(d.media_id);
    const pages = (d.pages || []).slice().sort((a, b) => a.number - b.number);
    let p = '', pp = null;
    for (const x of pages) {
      const k = (String(x.path || '').match(new RegExp('^galleries/' + mid + '/' + x.number + '\\.([a-z]+)$')) || [])[1];
      if (!k || !EXT[k]) { pp = pages.map(y => y.path); break; }
      p += EXT[k];
    }
    return { i: String(d.id), m: mid, t: [d.title?.english || '', d.title?.japanese || '', d.title?.pretty || ''], u: d.upload_date || 0,
      th: d.thumbnail?.path || '', c: d.cover?.path || '', g: (d.tags || []).map(x => [x.type, x.name]), p: pp ? '' : p, pp };
  };
  const out = [];
  for (let i = 0; i < ids.length && !stop; i++) {
    box.textContent = 'Favoriten-Archiv: lade ' + (i + 1) + ' von ' + ids.length + ' …' + (ids.length > 1 ? ' (antippen = mit dem Bisherigen weiter)' : '');
    for (let a = 0; a < 4; a++) {
      const r = await fetch('/api/v2/galleries/' + ids[i]).catch(() => null);
      if (r && r.status === 429) { box.textContent = 'Favoriten-Archiv: nhentai bremst, warte 20 s …'; await sleep(20000); continue; }
      if (r && r.ok) out.push(pack(await r.json()));
      break;
    }
    if (i < ids.length - 1 && !stop) await sleep(3200);
  }
  box.remove();
  if (!out.length) return alert('Favoriten-Archiv: Konnte keine Galerie laden.');
  const b64 = btoa(unescape(encodeURIComponent(JSON.stringify({ v: 1, g: out })))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const url = T + String.fromCharCode(35) + 'nhadd=' + b64;
  const w = window.open(url, '_blank');
  if (!w) location.href = url;
})();
