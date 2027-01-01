/* OneOfOne – Website. Ohne Bibliotheken, ohne fremde Server.
   Deutsch steht im HTML, Englisch in data-en. Die Links zum Laden trägst du unten bei LINKS ein.
   Das Radio im Einstieg ist die echte Oberfläche (demo/radio.html, gebaut mit tools/website_demo.py). */
(function () {
  'use strict';

  // Adressen zum Laden. Leer = Karte zeigt „Bald verfügbar“. Die Store-Adresse steht ohne Land, Apple wählt selbst das richtige.
  // Sie steht auch in index.html (Karte), hilfe/, lyrics/ und radio/.
  var LINKS = { apk: 'radio/', ios: 'https://apps.apple.com/app/id6851347402' };

  var DESIGNS = [
    { id: 'bernstein', name: { de: 'Bernstein', en: 'Amber' } },
    { id: 'original', name: { de: 'MidnightPerfection', en: 'MidnightPerfection' } },
    { id: 'cockpit', name: { de: 'Cockpit', en: 'Cockpit' } },
    { id: 'mono', name: { de: 'Mono', en: 'Mono' } },
    { id: 'aurora', name: { de: 'Aurora', en: 'Aurora' } },
    { id: 'bordcomputer', name: { de: 'Bordcomputer', en: 'Trip computer' } },
    { id: 'horizont', name: { de: 'Horizont', en: 'Horizon' } }
  ];
  var TEXTE = {
    de: { bald: 'Bald verfügbar', titel: 'OneOfOne – Dein Radio. Dein Design.', radio: 'OneOfOne zum Ausprobieren' },
    en: { bald: 'Coming soon', titel: 'OneOfOne – Your radio. Your design.', radio: 'OneOfOne to try out' }
  };

  var $ = function (id) { return document.getElementById(id); };
  var ruhig = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sprache = 'de';
  var bild = function (id) { return 'img/radio-' + id + '-' + sprache + '.jpg'; };

  /* ---------------------------------------------------------------- Sprache */
  function merkeDeutsch() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-en]'), function (el) { el.setAttribute('data-de', el.innerHTML); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-en-label]'), function (el) { el.setAttribute('data-de-label', el.getAttribute('aria-label')); });
  }
  function setzeSprache(s, merken) {
    var vorher = sprache;
    sprache = s === 'en' ? 'en' : 'de';
    document.documentElement.lang = sprache;
    document.title = TEXTE[sprache].titel;
    Array.prototype.forEach.call(document.querySelectorAll('[data-en]'), function (el) { el.innerHTML = el.getAttribute('data-' + sprache); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-en-label]'), function (el) { el.setAttribute('aria-label', el.getAttribute('data-' + sprache + '-label')); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-sprache]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-sprache') === sprache)); });
    links();
    namen();
    $('wahlBild').src = bild(DESIGNS[wahlI].id);
    if (!radioGeladen || vorher !== sprache) radioLaden();
    appZeige(appI, true);
    if (merken) { try { localStorage.setItem('sprache', sprache); } catch (e) { /* privates Fenster: dann eben ohne Merken */ } }
  }

  /* ---------------------------------------------------------------- Links zum Laden */
  function links() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-ziel]'), function (a) {
      var ziel = LINKS[a.getAttribute('data-ziel')], z = a.querySelector('.zustand');
      if (ziel) { a.href = ziel; a.removeAttribute('aria-disabled'); return; }
      a.setAttribute('aria-disabled', 'true');
      a.removeAttribute('href');
      if (z) z.textContent = TEXTE[sprache].bald;
    });
  }

  /* ---------------------------------------------------------------- Das Radio: echte Oberfläche, Bild davor, bis sie steht */
  var radioGeladen = false;
  function radioLaden() {
    var f = $('radio');
    radioGeladen = true;
    f.classList.remove('da');
    f.title = TEXTE[sprache].radio;
    var mit = DESIGNS[wahlI].id;
    f.onload = function () {
      if (DESIGNS[wahlI].id !== mit) f.contentWindow.postMessage({ typ: 'design', id: DESIGNS[wahlI].id }, '*');   // während des Ladens gewechselt
      setTimeout(function () { f.classList.add('da'); }, 350);
    };
    f.src = 'demo/radio.html?design=' + mit + '&lang=' + sprache;
  }

  /* ---------------------------------------------------------------- Designs am Rand */
  var wahlI = 0;
  function namen() {
    Array.prototype.forEach.call($('liste').children, function (b, n) { b.textContent = DESIGNS[n].name[sprache]; });
  }
  function wahlZeige(i) {
    wahlI = i;
    $('wahlBild').src = bild(DESIGNS[i].id);
    var f = $('radio');
    if (f.contentWindow) f.contentWindow.postMessage({ typ: 'design', id: DESIGNS[i].id }, '*');
    Array.prototype.forEach.call($('liste').children, function (b, n) {
      b.setAttribute('aria-selected', String(n === i));
      b.tabIndex = n === i ? 0 : -1;
    });
  }
  function wahlBauen() {
    DESIGNS.forEach(function (d, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'tab');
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
    wahlZeige(0);
  }

  /* ---------------------------------------------------------------- Die App: ein Handy, die Bildschirme zum Antippen */
  function blende(schirm, quelle, sofort) {
    var a = schirm.querySelector('img.an'), b = schirm.querySelector('img:not(.an)');
    if (a && a.getAttribute('src') === quelle) return;
    if (sofort || ruhig) { a.src = quelle; return; }
    var lade = new Image();
    lade.onload = function () { b.src = quelle; b.classList.add('an'); a.classList.remove('an'); };
    lade.src = quelle;
  }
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

  /* ---------------------------------------------------------------- Start */
  merkeDeutsch();
  wahlBauen();
  appBauen();
  var wunsch = (location.search.match(/[?&]lang=(de|en)/) || [])[1];
  if (!wunsch) { try { wunsch = localStorage.getItem('sprache'); } catch (e) { /* ohne Speicher */ } }
  if (!wunsch) wunsch = /^de/i.test(navigator.language || 'de') ? 'de' : 'en';
  setzeSprache(wunsch, false);

  Array.prototype.forEach.call(document.querySelectorAll('[data-sprache]'), function (b) {
    b.onclick = function () { setzeSprache(b.getAttribute('data-sprache'), true); };
  });

  // Leiste bekommt einen Grund, sobald gescrollt ist
  var leiste = $('leiste'), fest = function () { leiste.classList.toggle('fest', window.scrollY > 8); };
  window.addEventListener('scroll', fest, { passive: true }); fest();

  // Bilder fürs Handy im Leerlauf vorladen, damit das Wechseln nicht hakt
  var vor = function () { APP.forEach(function (a) { new Image().src = 'img/app-' + a + '-' + sprache + '.jpg'; }); };
  if ('requestIdleCallback' in window) requestIdleCallback(vor, { timeout: 4000 }); else setTimeout(vor, 2500);
})();
