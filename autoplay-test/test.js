// Autoplay test (public, test sound only). Each page tries to start sound by itself the moment it opens,
// then reports what the browser allowed. No podcast audio, no tracking, nothing is sent anywhere.
(function () {
  const page = document.body.dataset.page;          // "1", "2" or "3"
  const results = {};
  const $ = id => document.getElementById(id);
  function show(key, text, good) {
    results[key] = text;
    const el = $(key); if (!el) return;
    el.textContent = text; el.className = 'v ' + (good === true ? 'ok' : good === false ? 'no' : 'wait');
  }
  // device and browser, in plain words
  const ua = navigator.userAgent;
  const device = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'iPhone or iPad'
    : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows PC' : 'Other';
  const browser = /Edg(A|iOS)?\//.test(ua) ? 'Edge' : /CriOS|Chrome\//.test(ua) && !/OPR\//.test(ua) ? 'Chrome' : /FxiOS|Firefox\//.test(ua) ? 'Firefox'
    : /Safari\//.test(ua) ? 'Safari' : 'Other';
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  show('dev', device + ', ' + browser + (installed ? ' (opened from the home screen)' : ''), null);

  // Test A: sound starts by itself
  const snd = $('snd');
  let soundOn = false;
  snd.play().then(() => { soundOn = true; show('sound', 'YES: playing with sound', true); })
    .catch(e => { show('sound', 'NO: the browser blocked it', false); offerTap(); });

  // Test B (page 1 only): muted video starts by itself, then tries to turn its own sound on
  const vid = $('vid');
  if (vid) {
    vid.play().then(() => {
      show('muted', 'YES: playing, no sound', true);
      setTimeout(() => {
        if (soundOn) { show('unmute', 'Skipped (sound already on)', null); return; }
        vid.muted = false;
        setTimeout(() => show('unmute', vid.paused ? 'NO: the browser paused it' : 'YES: sound came on', !vid.paused), 500);
      }, 1500);
    }).catch(() => show('muted', 'NO: blocked', false));
  }

  // Test C: Web Audio (the sound engine games use)
  try {
    const AC = window.AudioContext || window.webkitAudioContext; const ac = new AC();
    setTimeout(() => show('webaudio', ac.state === 'running' ? 'YES: running' : 'NO: waiting for a tap', ac.state === 'running'), 300);
  } catch (e) { show('webaudio', 'Not available', false); }

  // If blocked: one tap anywhere starts the sound (this is the fallback every real site uses)
  function offerTap() {
    const n = $('tapnote'); if (n) n.style.display = 'block';
    const start = ev => {
      if (ev.target.closest && ev.target.closest('a,button')) return;   // let links and buttons do their own job
      snd.play().then(() => { show('tap', 'YES: one tap started it', true); if (n) n.style.display = 'none'; })
        .catch(() => show('tap', 'NO', false));
      document.removeEventListener('pointerdown', start, true);
    };
    document.addEventListener('pointerdown', start, true);
  }

  // Page 2 moves itself on to page 3 when its sound ends (or after 9 s), with no tap
  if (page === '2') {
    const go = () => { location.href = 'page3.html'; };
    snd.addEventListener('ended', go); setTimeout(go, 9000);
    let s = 9; const c = $('count'); const t = setInterval(() => { s--; if (c) c.textContent = s > 0 ? s : 0; if (s <= 0) clearInterval(t); }, 1000);
  }

  // Copy results so Joe can paste them back
  const cp = $('copy');
  if (cp) cp.addEventListener('click', () => {
    const txt = 'Autoplay test, page ' + page + ': ' + Object.entries(results).map(([k, v]) => k + ' = ' + v).join('; ') + ' | ' + ua;
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => cp.textContent = 'Copied. Paste it in our chat.')
      .catch(() => { prompt('Copy this:', txt); });
  });

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
