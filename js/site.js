/* OneOfOne – Website. Ohne Bibliotheken, ohne fremde Server.
   Deutsch steht im HTML, Englisch in data-en. Die Links zum Laden trägst du unten bei LINKS ein. */
(function () {
  'use strict';

  // Sobald es die Apps öffentlich gibt: Adressen hier eintragen. Leer = Knopf zeigt „Bald verfügbar“.
  var LINKS = { apk: 'radio/', ios: '' };

  var DESIGNS = [
    { id: 'bernstein', name: { de: 'Bernstein', en: 'Amber' } },
    { id: 'original', name: { de: 'MidnightPerfection', en: 'MidnightPerfection' } },
    { id: 'cockpit', name: { de: 'Cockpit', en: 'Cockpit' } },
    { id: 'mono', name: { de: 'Mono', en: 'Mono' } },
    { id: 'aurora', name: { de: 'Aurora', en: 'Aurora' } },
    { id: 'bordcomputer', name: { de: 'Bordcomputer', en: 'Trip computer' } },
    { id: 'horizont', name: { de: 'Horizont', en: 'Horizon' } }
  ];
  // Eigene Zeilen (von uns geschrieben), wie in den Radio-Bildern
  var ZEILEN = {
    de: ['Die Stadt wird leiser hinter mir', 'und vor mir nur noch Licht und Straße', 'ich dreh die Nacht ein bisschen lauter', 'die Uhr zeigt spät, mir ist es gleich', 'solang die Zeile mit mir fährt'],
    en: ['The city’s fading out behind me', 'just light and open road ahead', 'I turn the night a little louder', 'the clock says late, I don’t mind', 'as long as the line rides with me']
  };
  var TEXTE = {
    de: { bald: 'Bald verfügbar', titel: 'OneOfOne – Dein Radio. Dein Design.', schirm: 'Startbildschirm eines Autoradios im Design ' },
    en: { bald: 'Coming soon', titel: 'OneOfOne – Your radio. Your design.', schirm: 'Home screen of a car radio in the design ' }
  };

  var $ = function (id) { return document.getElementById(id); };
  var ruhig = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sprache = 'de';
  var bild = function (id) { return 'img/radio-' + id + '-' + sprache + '.jpg'; };

  /* ---------------------------------------------------------------- Sprache */
  function merkeDeutsch() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-en]'), function (el) { el.setAttribute('data-de', el.innerHTML); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-en-alt]'), function (el) { el.setAttribute('data-de-alt', el.getAttribute('alt')); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-en-label]'), function (el) { el.setAttribute('data-de-label', el.getAttribute('aria-label')); });
  }
  function setzeSprache(s, merken) {
    sprache = s === 'en' ? 'en' : 'de';
    document.documentElement.lang = sprache;
    document.title = TEXTE[sprache].titel;
    Array.prototype.forEach.call(document.querySelectorAll('[data-en]'), function (el) { el.innerHTML = el.getAttribute('data-' + sprache); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-en-alt]'), function (el) { el.setAttribute('alt', el.getAttribute('data-' + sprache + '-alt')); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-en-label]'), function (el) { el.setAttribute('aria-label', el.getAttribute('data-' + sprache + '-label')); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-sprache]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-sprache') === sprache)); });
    links();
    wahlZeige(wahlI, true);
    appZeige(appI, true);
    zeilenNeu();
    if (merken) { try { localStorage.setItem('sprache', sprache); } catch (e) { /* privates Fenster: dann eben ohne Merken */ } }
  }

  /* ---------------------------------------------------------------- Links zum Laden */
  function links() {
    var gibt = true;
    Array.prototype.forEach.call(document.querySelectorAll('[data-ziel]'), function (a) {
      var ziel = LINKS[a.getAttribute('data-ziel')];
      if (ziel) { a.href = ziel; a.removeAttribute('aria-disabled'); }
      else { gibt = false; a.setAttribute('aria-disabled', 'true'); a.className = 'knopf leer'; a.textContent = a.getAttribute('data-' + sprache).replace(/\s*\(APK\)/, '') + ' · ' + TEXTE[sprache].bald; a.onclick = function (e) { e.preventDefault(); }; }
    });
    var h = $('ladenHinweis'); if (h) h.style.display = gibt ? 'none' : '';
  }

  /* ---------------------------------------------------------------- Überblenden zwischen zwei Bildern */
  function blende(schirm, quelle, sofort) {
    var a = schirm.querySelector('img.an'), b = schirm.querySelector('img:not(.an)');
    if (a && a.getAttribute('src') === quelle) return;
    if (sofort || ruhig) { a.src = quelle; return; }
    var lade = new Image();
    lade.onload = function () { b.src = quelle; b.classList.add('an'); a.classList.remove('an'); };
    lade.src = quelle;
  }

  /* ---------------------------------------------------------------- Designs zum Auswählen */
  var wahlI = 0;
  function wahlZeige(i, sofort) {
    wahlI = i;
    var d = DESIGNS[i];
    blende($('wahl'), bild(d.id), sofort);
    $('wahl').setAttribute('aria-label', TEXTE[sprache].schirm + d.name[sprache]);
    Array.prototype.forEach.call($('liste').children, function (b, n) {
      b.setAttribute('aria-selected', String(n === i));
      b.tabIndex = n === i ? 0 : -1;
      b.querySelector('b').textContent = DESIGNS[n].name[sprache];
    });
  }
  function wahlBauen() {
    DESIGNS.forEach(function (d, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'tab');
      b.innerHTML = '<b></b>';
      b.onclick = function () { wahlZeige(i); };
      b.onkeydown = function (e) {
        var n = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
        if (!n) return;
        e.preventDefault();
        var z = (i + n + DESIGNS.length) % DESIGNS.length;
        wahlZeige(z); $('liste').children[z].focus();
      };
      $('liste').appendChild(b);
    });
  }

  /* ---------------------------------------------------------------- Die App: ein Handy, drei Bildschirme zum Antippen */
  var appI = 0, APP = ['start', 'designs', 'editor', 'sounds'];
  function appZeige(i, sofort) {
    appI = i;
    var knoepfe = $('appListe').children;
    blende($('appSchirm'), 'img/app-' + APP[i] + '-' + sprache + '.jpg', sofort);
    Array.prototype.forEach.call(knoepfe, function (b, n) { b.setAttribute('aria-selected', String(n === i)); b.tabIndex = n === i ? 0 : -1; });
    $('appSchirm').setAttribute('aria-label', knoepfe[i].querySelector('b').textContent);
  }
  function appBauen() {
    Array.prototype.forEach.call($('appListe').children, function (b, i) {
      b.onclick = function () { appZeige(i); };
      b.onkeydown = function (e) {
        var n = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
        if (!n) return;
        e.preventDefault();
        var z = (i + n + APP.length) % APP.length;
        appZeige(z); $('appListe').children[z].focus();
      };
    });
  }

  /* ---------------------------------------------------------------- Lyrics im Takt (Beispiel) */
  var zeileI = 0, zeilenT = null;
  function zeilenStellen() {
    var l = $('zeilen').children, n = l.length;
    for (var k = 0; k < n; k++) {
      var pos = ((k - zeileI) % n + n) % n;          // 0 = läuft gerade
      if (pos === n - 1) pos = -1; else if (pos === n - 2) pos = -2;
      l[k].setAttribute('data-pos', String(pos > 1 ? 2 : pos));
    }
    $('taktBalken').style.width = (22 + (zeileI % n) * 14) + '%';
  }
  function zeilenNeu() {
    var box = $('zeilen'); box.innerHTML = '';
    ZEILEN[sprache].forEach(function (t) { var p = document.createElement('p'); p.textContent = t; box.appendChild(p); });
    zeilenStellen();
    clearInterval(zeilenT);
    if (!ruhig) zeilenT = setInterval(function () { if (document.hidden) return; zeileI = (zeileI + 1) % ZEILEN[sprache].length; zeilenStellen(); }, 2600);
  }
  function uhr() {
    var d = new Date(), p = function (x) { return (x < 10 ? '0' : '') + x; };
    $('taktZeit').textContent = p(d.getHours()) + ':' + p(d.getMinutes());
  }

  /* ---------------------------------------------------------------- Start */
  merkeDeutsch();
  wahlBauen();
  appBauen();
  var wunsch = (location.search.match(/[?&]lang=(de|en)/) || [])[1];
  if (!wunsch) { try { wunsch = localStorage.getItem('sprache'); } catch (e) { /* ohne Speicher */ } }
  if (!wunsch) wunsch = /^de/i.test(navigator.language || 'de') ? 'de' : 'en';
  setzeSprache(wunsch, false);
  uhr(); setInterval(uhr, 20000);

  Array.prototype.forEach.call(document.querySelectorAll('[data-sprache]'), function (b) {
    b.onclick = function () { setzeSprache(b.getAttribute('data-sprache'), true); };
  });

  // Leiste bekommt einen Grund, sobald gescrollt ist
  var leiste = $('leiste'), fest = function () { leiste.classList.toggle('fest', window.scrollY > 24); };
  window.addEventListener('scroll', fest, { passive: true }); fest();

  // Abschnitte blenden ein, wenn sie ins Bild kommen
  var teile = document.querySelectorAll('.kommt');
  if (ruhig || !('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(teile, function (el) { el.classList.add('da'); });
  } else {
    var seher = new IntersectionObserver(function (ein) {
      ein.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('da'); seher.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    Array.prototype.forEach.call(teile, function (el, i) { el.style.transitionDelay = (i % 3) * 70 + 'ms'; seher.observe(el); });
  }

  // Die übrigen Radio-Bilder im Leerlauf vorladen, damit das Wechseln nicht hakt
  var vor = function () { DESIGNS.forEach(function (d) { new Image().src = bild(d.id); }); APP.forEach(function (a) { new Image().src = 'img/app-' + a + '-' + sprache + '.jpg'; }); };
  if ('requestIdleCallback' in window) requestIdleCallback(vor, { timeout: 4000 }); else setTimeout(vor, 2500);
})();
