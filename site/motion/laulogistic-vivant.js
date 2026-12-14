/* vivant.js — la part de la page qui change toute seule, sans serveur.
 *
 * Trois choses seulement, et aucune invention :
 *   1. La saison : l'accent d'or glisse avec le mois (attribut data-saison).
 *   2. Le direct : l'heure de Paris, et si je suis joignable (9 h – 21 h).
 *   3. Le fait du jour : une phrase technique vraie, tirée au sort par la date.
 *
 * Source des phrases : data/vivant.json. Si le fichier ne se charge pas
 * (ouverture en file://, réseau coupé), une liste de secours est écrite ici.
 * Sans JavaScript, la page reste entière : les blocs « direct » sont masqués
 * par CSS et le reste se lit normalement.
 */
(function () {
  'use strict';

  var racine = document.documentElement;

  /* ── 1. LA SAISON : une ligne de calcul, pas de stockage, pas de cookie ── */
  var mois = new Date().getMonth();
  var saison = (mois === 11 || mois < 2) ? 'hiver' : (mois < 5) ? 'printemps' : (mois < 8) ? 'ete' : 'automne';
  racine.setAttribute('data-saison', saison);

  /* ── 2. LE DIRECT : heure de Paris et disponibilité ── */
  var HEURE_DEBUT = 9, HEURE_FIN = 21;

  function heureParis() {
    try {
      return new Intl.DateTimeFormat('fr-FR', {
        timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit'
      }).format(new Date());
    } catch (e) {
      var d = new Date();
      return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    }
  }
  function heureParis24() {
    try {
      return Number(new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Paris', hour: '2-digit', hour12: false
      }).format(new Date()));
    } catch (e) {
      return new Date().getHours();
    }
  }

  function peindreDirect() {
    var h = heureParis24();
    var ouvert = h >= HEURE_DEBUT && h < HEURE_FIN;
    var el = document.getElementById('direct');
    if (!el) return;
    var hEl = document.getElementById('direct-heure');
    var eEl = document.getElementById('direct-etat');
    if (hEl) hEl.textContent = heureParis();
    if (eEl) eEl.textContent = ouvert ? 'je réponds' : 'je réponds demain à 9 h';
    el.setAttribute('data-ouvert', ouvert ? 'oui' : 'non');
  }

  peindreDirect();
  setInterval(peindreDirect, 30000);

  /* ── 3. LE FAIT DU JOUR ── */
  var SECOURS = [
    { k: 'Le son', t: 'Une salle vide ne sonne pas comme une salle pleine.', d: 'Les corps absorbent. Je règle avec des chaises occupées, ou je compense à la baisse avant l\u2019arrivée des invités.' },
    { k: 'La pierre', t: 'Dans une église, le son dure deux fois plus longtemps.', d: 'Les mots doivent être plus courts, les silences plus francs, les micros plus proches.' },
    { k: 'Le départ', t: 'Le démontage fait partie de la prestation.', d: 'Un lieu rendu tel qu\u2019on l\u2019a reçu, c\u2019est la dernière impression.' }
  ];

  function jourDeLAnnee() {
    var d = new Date();
    return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000);
  }

  function peindreFait(liste) {
    if (!liste || !liste.length) liste = SECOURS;
    var f = liste[jourDeLAnnee() % liste.length];
    var k = document.getElementById('fait-k');
    var t = document.getElementById('fait-t');
    var d = document.getElementById('fait-d');
    if (k) k.textContent = f.k;
    if (t) t.textContent = f.t;
    if (d) d.textContent = f.d;
  }

  fetch('data/vivant.json', { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) {
      if (j && j.faits && j.faits.length) {
        peindreFait(j.faits);
        var s = j.saisons && j.saisons[saison];
        if (s && s.note) {
          var n = document.getElementById('saison-note');
          if (n) n.textContent = s.note;
        }
      } else {
        peindreFait(SECOURS);
      }
    })
    .catch(function () { peindreFait(SECOURS); });

  /* ── Le trait du chapitre en cours (lecture au défilement) ── */
  var chapitres = [].slice.call(document.querySelectorAll('[data-chapitre]'));
  if (chapitres.length && 'IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        if (e.isIntersecting) e.target.setAttribute('data-vu', 'oui');
      });
    }, { rootMargin: '-20% 0px -55% 0px' });
    chapitres.forEach(function (c) { obs.observe(c); });
  }
})();
