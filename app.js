'use strict';
/* =========================================================================
   Agenda Cartes — web app (PWA)
   Les événements sont stockés dans Google Agenda :
   - titre, dates, lieu et rappels dans les champs normaux ;
   - toutes les autres infos en YAML à la fin de la description.
   Les screens sont lus par Gemini (clé API stockée uniquement sur le téléphone).
   ========================================================================= */

// ---------- Types d'événements (la palette) ----------
const TYPES = {
  sante:   { nom: 'Santé',         couleur: '#0F7B6C', icone: 'M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z', rappels: [1440, 60] },
  sortie:  { nom: 'Sortie',        couleur: '#5B3FC4', icone: 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z', rappels: [1440, 180] },
  voyage:  { nom: 'Voyage',        couleur: '#C2491A', icone: 'M2 16l20-6-2-3-7 2-5-5-2 1 3 6-5 2-2-2-1 1z', rappels: [10080, 1440] },
  travail: { nom: 'Travail',       couleur: '#2456C9', icone: 'M4 8h16v11H4zM9 8V5h6v3', rappels: [1440, 30] },
  sport:   { nom: 'Sport',         couleur: '#3B7A1E', icone: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18', rappels: [1440, 60] },
  repas:   { nom: 'Repas',         couleur: '#B3245A', icone: 'M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-2 7 0 8v10', rappels: [180] },
  admin:   { nom: 'Administratif', couleur: '#4A5468', icone: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5', rappels: [1440, 60] },
  perso:   { nom: 'Perso',         couleur: '#8A5A00', icone: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3 3-5 6-5s6 2 6 5M17 11a3 3 0 1 0 0-6M21 20c0-2-1-4-4-5', rappels: [1440] },
  echeance:{ nom: 'Échéance',      couleur: '#9C2F2F', icone: 'M6 2h12M6 22h12M7 2v4a5 5 0 0 0 10 0V2M7 22v-4a5 5 0 0 1 10 0v4', rappels: [40320, 10080] },
  autre:   { nom: 'Autre',         couleur: '#5F5A55', icone: 'M5 12h.01M12 12h.01M19 12h.01', rappels: [1440] }
};
const typeDe = (t) => TYPES[t] || TYPES.autre;

const ICO = {
  scan: 'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h10',
  plus: 'M12 5v14M5 12h14',
  retour: 'M15 6l-6 6 6 6',
  modifier: 'M4 20h4L19 9l-4-4L4 16v4zM13 7l4 4',
  fermer: 'M6 6l12 12M18 6L6 18',
  lieu: 'M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12zM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  itineraire: 'M3 11l18-8-8 18-2-8z',
  agenda: 'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4',
  coche: 'M5 12l5 5L20 7',
  etoile: 'M12 3l2.5 6 6.5.5-5 4.5 1.5 6.5L12 17l-5.5 3.5L8 14 3 9.5 9.5 9z',
  ampoule: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c1 1 1.5 2 1.5 3.5h5c0-1.5.5-2.5 1.5-3.5A6 6 0 0 0 12 3z',
  ticket: 'M4 7h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4z',
  liste: 'M9 11l3 3 8-8M20 12v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h11',
  note: 'M5 4h14v12l-4 4H5zM15 20v-4h4',
  reglages: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 12h2M18 12h2M12 4v2M12 18v2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4',
  actualiser: 'M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5',
  poubelle: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  etincelle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
  tel: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  partager: 'M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4',
  euro: 'M18 6a7 7 0 1 0 0 12M4 10h10M4 14h10',
  liste2: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  image: 'M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5M15 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
  chercher: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  lien: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'
};
function svg(d, couleur = 'currentColor', taille = 20, epaisseur = 2) {
  return `<svg aria-hidden="true" width="${taille}" height="${taille}" viewBox="0 0 24 24" fill="none" stroke="${couleur}" stroke-width="${epaisseur}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
}
// Motif décoratif propre à chaque type (la touche de fantaisie)
// Motif unique calculé à partir du titre : même titre = même motif, sans réseau
function graineDe(texte) {
  let h = 2166136261;
  for (const ch of String(texte)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function hasard(graine) {
  let a = graine || 1;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function motifGenere(titre, taille) {
  const r = hasard(graineDe(titre));
  const entre = (a, b) => a + r() * (b - a);
  const blanc = () => `fill="#fff" fill-opacity="${entre(0.08, 0.16).toFixed(2)}"`;
  const trait = (e) => `fill="none" stroke="#fff" stroke-opacity="${entre(0.12, 0.2).toFixed(2)}" stroke-width="${e}" stroke-linecap="round"`;
  const formes = [
    () => { const x = entre(60, 170), y = entre(20, 130), rr = entre(22, 55); return `<circle cx="${x}" cy="${y}" r="${rr}" ${trait(entre(8, 16))}/>`; },
    () => { const x = entre(70, 170), y = entre(20, 130); return `<circle cx="${x}" cy="${y}" r="${entre(12, 34)}" ${blanc()}/>`; },
    () => { const x = entre(70, 160), y = entre(30, 120), n = 4 + Math.floor(r() * 4), R = entre(26, 50), ri = R * entre(0.4, 0.55), rot = r() * Math.PI;
      const pts = []; for (let i = 0; i < n * 2; i++) { const a = rot + (i * Math.PI) / n, d = i % 2 ? ri : R; pts.push(`${(x + d * Math.cos(a)).toFixed(1)},${(y + d * Math.sin(a)).toFixed(1)}`); }
      return `<polygon points="${pts.join(' ')}" ${blanc()}/>`; },
    () => { const y = entre(40, 140), amp = entre(12, 28); return `<path d="M20 ${y} q 30 ${-amp} 60 0 t 60 0 t 60 0" ${trait(entre(6, 10))}/>`; },
    () => { const x = entre(70, 160), y = entre(20, 120), c = entre(30, 56); return `<rect x="${x}" y="${y}" width="${c}" height="${c}" rx="${(c * 0.25).toFixed(1)}" transform="rotate(${Math.round(entre(-30, 30))} ${x + c / 2} ${y + c / 2})" ${trait(entre(7, 12))}/>`; },
    () => { const x = entre(80, 170), y = entre(20, 130); let p = ''; for (let i = 0; i < 9; i++) p += `<circle cx="${(x + (i % 3) * 14).toFixed(1)}" cy="${(y + Math.floor(i / 3) * 14).toFixed(1)}" r="3.5" fill="#fff" fill-opacity=".22"/>`; return p; },
    () => { const x = entre(80, 160), y = entre(30, 120), c = entre(34, 56); return `<path d="M${x} ${y - c / 2} L${x + c / 2} ${y + c / 2} L${x - c / 2} ${y + c / 2} Z" stroke-linejoin="round" ${trait(entre(7, 11))}/>`; }
  ];
  let contenu = '';
  const nb = 3 + Math.floor(r() * 2);
  for (let i = 0; i < nb; i++) contenu += formes[Math.floor(r() * formes.length)]();
  if (r() < 0.35) contenu += `<circle cx="${entre(120, 180).toFixed(1)}" cy="${entre(48, 80).toFixed(1)}" r="${entre(8, 14).toFixed(1)}" fill="#FFE08A"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="motif" aria-hidden="true" width="${taille * 1.3}" height="${taille}" viewBox="0 0 200 150">${contenu}</svg>`;
}
function motif(type, taille = 150, titre = '') {
  if (titre) return motifGenere(titre, taille);
  const b = 'fill="none" stroke="#fff" stroke-opacity=".16"';
  const m = {
    echeance: `<path d="M40 20h70M40 130h70M48 20v22a27 27 0 0 0 54 0V20M48 130v-22a27 27 0 0 1 54 0v22" ${b} stroke-width="10" stroke-linecap="round"/>`,
    sante: `<circle cx="75" cy="75" r="55" ${b} stroke-width="18"/><circle cx="75" cy="75" r="22" fill="#fff" fill-opacity=".1"/>`,
    sortie: `<path d="M75 12 L88 58 L136 60 L97 88 L112 134 L75 106 L38 134 L53 88 L14 60 L62 58 Z" fill="#fff" fill-opacity=".11"/>`,
    voyage: `<path d="M5 120 Q45 70 85 100 T165 80" ${b} stroke-width="9" stroke-linecap="round"/><circle cx="100" cy="45" r="16" fill="#FFE08A"/>`,
    travail: `<rect x="30" y="30" width="60" height="60" rx="14" ${b} stroke-width="12"/><rect x="80" y="80" width="40" height="40" rx="10" fill="#fff" fill-opacity=".1"/>`,
    sport: `<circle cx="80" cy="70" r="50" ${b} stroke-width="10"/><path d="M30 70h100M80 20c22 25 22 75 0 100" ${b} stroke-width="8"/>`,
    repas: `<circle cx="40" cy="50" r="10" fill="#fff" fill-opacity=".14"/><circle cx="80" cy="40" r="14" fill="#fff" fill-opacity=".12"/><circle cx="110" cy="80" r="20" fill="#fff" fill-opacity=".1"/><circle cx="65" cy="95" r="8" fill="#fff" fill-opacity=".14"/>`,
    admin: `<path d="M20 40h110M20 70h110M20 100h80" ${b} stroke-width="10" stroke-linecap="round"/>`,
    perso: `<path d="M75 125s-48-30-48-62a26 26 0 0 1 48-14 26 26 0 0 1 48 14c0 32-48 62-48 62z" fill="#fff" fill-opacity=".11"/>`,
    autre: `<circle cx="75" cy="75" r="50" ${b} stroke-width="14"/>`
  };
  return `<svg class="motif" aria-hidden="true" width="${taille}" height="${taille}" viewBox="0 0 150 150">${m[type] || m.autre}</svg>`;
}

// ---------- Petits outils ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (sel, racine = document) => racine.querySelector(sel);
const stock = {
  lire(k, defaut) { try { const v = localStorage.getItem('ac_' + k); return v === null ? defaut : JSON.parse(v); } catch { return defaut; } },
  ecrire(k, v) { try { localStorage.setItem('ac_' + k, JSON.stringify(v)); } catch { /* stockage plein ou bloqué */ } }
};
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
function dateLocale(s) { const [y, m, j] = s.split('-').map(Number); return new Date(y, m - 1, j); }
function ajouterJours(s, n) { const d = dateLocale(s); d.setDate(d.getDate() + n); return ymd(d); }
const fmtJour = new Intl.DateTimeFormat('fr-BE', { weekday: 'short', day: 'numeric', month: 'short' });
const fmtJourLong = new Intl.DateTimeFormat('fr-BE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const fmtCourt = new Intl.DateTimeFormat('fr-BE', { day: 'numeric', month: 'short' });
const FUSEAU = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Brussels';
function joursAvant(d) {
  const a = new Date(); a.setHours(0, 0, 0, 0);
  const b = new Date(d); b.setHours(0, 0, 0, 0);
  return Math.round((b - a) / 86400000);
}
function texteDans(n) {
  if (n === 0) return "Aujourd'hui";
  if (n === 1) return 'Demain';
  if (n > 1) return `Dans ${n} jours`;
  if (n === -1) return 'Hier';
  return `Il y a ${-n} jours`;
}
const RAPPELS = [
  { m: 40320, t: '4 semaines' }, { m: 10080, t: '1 semaine' }, { m: 2880, t: '2 jours' }, { m: 1440, t: 'La veille' },
  { m: 180, t: '3 h avant' }, { m: 60, t: '1 h avant' }, { m: 15, t: '15 min avant' }
];
const nomRappel = (m) => (RAPPELS.find((r) => r.m === m) || { t: `${m} min avant` }).t;

function formatPrix(montant, devise = 'EUR') {
  try { return new Intl.NumberFormat('fr-BE', { style: 'currency', currency: devise || 'EUR' }).format(montant); }
  catch { return `${montant} ${devise || ''}`.trim(); }
}
function toast(msg, duree = 3500) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('visible');
  clearTimeout(toast.minuterie);
  toast.minuterie = setTimeout(() => t.classList.remove('visible'), duree);
}

// ---------- État ----------
const etat = {
  vue: 'liste',            // liste | detail | rattacher | verifier | reglages
  filtre: 'tous',
  cartes: stock.lire('cache', []),   // copie locale pour le hors-ligne
  courante: null,          // id de la carte affichée
  brouillon: null,         // carte en cours de vérification / modification
  scan: null,              // résultat du dernier scan
  cibleScan: null,         // carte depuis laquelle on a lancé "Scanner pour compléter"
  chargement: null,        // texte affiché pendant une attente
  voirPasses: false,
  edition: false,          // mode édition d'une carte
  recherche: '',           // texte de recherche dans la liste
  affichage: 'liste',      // liste | mois
  mois: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  jourChoisi: null,
  anneesOuvertes: [],
  pileOuverte: false,
  chargementListe: false,  // silhouettes pendant la mise à jour
  lecture: null,           // carte qui se remplit pendant la lecture du screen
  scrollListe: 0,
  file: [],                // screens en attente (scan de plusieurs fichiers)
  fileTotal: 0,
  besoinConnexion: false
};
const MODELE_DEFAUT = 'gemini-3.5-flash-lite';
const reglages = () => ({ clientId: '', geminiKey: '', modele: MODELE_DEFAUT, agenda: 'primary', theme: 'auto', heureAlerte: '09:00', pile: true, teinte: true, compact: false, couleurs: true, garderScreen: false, ...stock.lire('reglages', {}) });
function appliquerTheme() {
  const t = reglages().theme;
  if (t === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t;
  document.documentElement.classList.toggle('dense', !!reglages().compact);
  const sombre = t === 'sombre' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = sombre ? '#141416' : '#F4F1EC';
}
appliquerTheme();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', appliquerTheme);
const DEMO = new URLSearchParams(location.search).has('demo');

// ---------- Google Agenda ----------
const SCOPE_AGENDA = 'https://www.googleapis.com/auth/calendar.events';
const SCOPE_DRIVE = 'https://www.googleapis.com/auth/drive.file';
const SCOPE_TACHES = 'https://www.googleapis.com/auth/tasks';
const scopesVoulus = () => (reglages().garderScreen ? [SCOPE_AGENDA, SCOPE_TACHES, SCOPE_DRIVE] : [SCOPE_AGENDA, SCOPE_TACHES]);
// Couleurs Google Agenda (identifiants de couleur officiels) les plus proches de la palette
const COULEURS_GOOGLE = { sante: '7', sortie: '3', voyage: '6', travail: '9', sport: '10', repas: '4', admin: '8', perso: '5', echeance: '11' };
let jetonGoogle = stock.lire('jeton', null);

function connecterGoogle() {
  return new Promise((ok, ko) => {
    const { clientId } = reglages();
    if (!clientId) return ko(new Error('Ajoute d’abord ton identifiant Google (Client ID) dans les réglages.'));
    if (!(window.google && google.accounts && google.accounts.oauth2)) return ko(new Error('Le service de connexion Google ne s’est pas chargé. Vérifie ta connexion internet.'));
    const client = google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: scopesVoulus().join(' '),
      callback: (r) => {
        if (r.error) return ko(new Error('Connexion Google refusée : ' + r.error));
        jetonGoogle = { valeur: r.access_token, expire: Date.now() + (Number(r.expires_in || 3600) - 60) * 1000, scopes: String(r.scope || '') };
        stock.ecrire('jeton', jetonGoogle);
        etat.besoinConnexion = false;
        ok(jetonGoogle.valeur);
      },
      error_callback: (e) => ko(new Error('Connexion Google annulée (' + (e.type || 'erreur') + ').'))
    });
    client.requestAccessToken({ prompt: jetonGoogle && scopesVoulus().every((x) => (jetonGoogle.scopes || SCOPE_AGENDA).includes(x)) ? '' : 'consent' });
  });
}
const jetonValide = () => !!(jetonGoogle && jetonGoogle.expire > Date.now() && scopesVoulus().every((x) => (jetonGoogle.scopes || SCOPE_AGENDA).includes(x)));

async function google_(methode, chemin, corps, requete, interactif = true) {
  if (!jetonValide()) {
    if (!interactif) { etat.besoinConnexion = true; throw new Error('RECONNEXION'); }
    await connecterGoogle();
  }
  const url = new URL('https://www.googleapis.com/calendar/v3' + chemin);
  if (requete) Object.entries(requete).forEach(([k, v]) => url.searchParams.set(k, v));
  const r = await fetch(url, {
    method: methode,
    headers: { Authorization: 'Bearer ' + jetonGoogle.valeur, 'Content-Type': 'application/json' },
    body: corps ? JSON.stringify(corps) : undefined
  });
  if (r.status === 401) {
    jetonGoogle = null; stock.ecrire('jeton', null); etat.besoinConnexion = true;
    throw new Error('Ta session Google a expiré : touche « Se reconnecter ».');
  }
  if (!r.ok) {
    const t = await r.text();
    throw new Error(`Google Agenda a répondu ${r.status}. ${t.slice(0, 160)}`);
  }
  return r.status === 204 ? null : r.json();
}
async function appelDrive(url, options = {}) {
  if (!jetonValide()) await connecterGoogle();
  const r = await fetch(url, { ...options, headers: { ...(options.headers || {}), Authorization: 'Bearer ' + jetonGoogle.valeur } });
  if (r.status === 403) throw new Error('Google Drive refuse l’accès : vérifie que l’API Google Drive est activée dans Google Cloud.');
  if (!r.ok) throw new Error('Google Drive a répondu ' + r.status + '.');
  return r.json();
}
// ---------- Google Tasks : la tâche « prendre rendez-vous » ----------
async function appelTaches(methode, chemin, corps) {
  if (!jetonValide()) await connecterGoogle();
  const r = await fetch('https://tasks.googleapis.com/tasks/v1' + chemin, {
    method: methode, headers: { Authorization: 'Bearer ' + jetonGoogle.valeur, 'Content-Type': 'application/json' },
    body: corps ? JSON.stringify(corps) : undefined
  });
  if (r.status === 401) { jetonGoogle = null; stock.ecrire('jeton', null); etat.besoinConnexion = true; throw new Error('Ta session Google a expiré : reconnecte-toi.'); }
  if (r.status === 403) throw new Error('Google Tasks refuse l’accès : vérifie que l’API Google Tasks est activée dans Google Cloud, puis reconnecte-toi.');
  if (!r.ok && r.status !== 404) throw new Error('Google Tasks a répondu ' + r.status + '.');
  return r.status === 204 || r.status === 404 ? null : r.json();
}
async function creerTache(titre, date, notes) {
  if (DEMO) return { id: 'tache-demo-' + Date.now(), titre, date };
  const t = await appelTaches('POST', '/lists/@default/tasks', { title: titre, notes, due: `${date}T00:00:00.000Z` });
  return { id: t.id, titre, date };
}
async function supprimerTache(id) { if (!DEMO && id) await appelTaches('DELETE', `/lists/@default/tasks/${encodeURIComponent(id)}`); }
async function ajouterTachePriseRdv(echeance, r) {
  const notes = `Échéance : ${echeance.titre} le ${fmtJourLong.format(new Date(echeance.debut))}.${echeance.d.notes ? '\n' + echeance.d.notes : ''}\nAjoutée par Agenda Cartes.`;
  const t = await creerTache(r.titre, r.date, notes);
  // Alerte à heure fixe : un court événement Google Agenda qui sonne à l'heure choisie
  let alerteId = '';
  if (r.heure) {
    try { const ev = await sauver(brouillonAlerte(echeance, r)); alerteId = ev.id; }
    catch (e) { toast('L’alerte à heure fixe n’a pas pu être créée : ' + e.message, 6000); }
  }
  await modifierCarte(echeance.id, (b) => { b.d.tache = { ...t, heure: r.heure || '', alerteId }; }, 'Tâche « prendre rendez-vous » ajoutée');
}
async function retirerTacheEtAlerte(t) {
  if (!t) return;
  await supprimerTache(t.id);
  if (t.alerteId && etat.cartes.some((x) => x.id === t.alerteId)) { try { await supprimer(t.alerteId); } catch { /* déjà supprimée */ } }
}
async function dossierDrive() {
  const deja = stock.lire('dossierDrive', null);
  if (deja) return deja;
  const q = encodeURIComponent("name='Agenda Cartes' and mimeType='application/vnd.google-apps.folder' and trashed=false");
  const r = await appelDrive(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id)`);
  let id = r.files && r.files[0] && r.files[0].id;
  if (!id) {
    const c = await appelDrive('https://www.googleapis.com/drive/v3/files?fields=id', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Agenda Cartes', mimeType: 'application/vnd.google-apps.folder' })
    });
    id = c.id;
  }
  stock.ecrire('dossierDrive', id);
  return id;
}
async function deposerScreen(fichier, nom) {
  const dossier = await dossierDrive();
  const type = fichier.type || 'image/jpeg';
  const ext = type === 'application/pdf' ? 'pdf' : (type.split('/')[1] || 'jpg');
  const meta = { name: `${nom}.${ext}`, parents: [dossier] };
  const limite = 'agendacartes' + Date.now();
  const corps = new Blob([
    `--${limite}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${limite}\r\nContent-Type: ${type}\r\n\r\n`,
    fichier, `\r\n--${limite}--`
  ]);
  const f = await appelDrive('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,webViewLink,iconLink', {
    method: 'POST', headers: { 'Content-Type': `multipart/related; boundary=${limite}` }, body: corps
  });
  return { fileUrl: f.webViewLink, title: f.name, mimeType: f.mimeType, iconLink: f.iconLink || '', fileId: f.id };
}
// Le compte Google connecté : sert à ouvrir Drive, Agenda et Tasks directement sur le bon compte
function retenirCompte(evs) {
  const moi = evs.find((e) => (e.creator && e.creator.self && e.creator.email) || (e.organizer && e.organizer.self && e.organizer.email));
  if (moi) stock.ecrire('compte', (moi.creator && moi.creator.self ? moi.creator.email : moi.organizer.email));
}
function lienCompte(url) {
  const compte = stock.lire('compte', '');
  if (!compte || !url) return url;
  return url + (url.includes('?') ? '&' : '?') + 'authuser=' + encodeURIComponent(compte);
}
const cheminAgenda = () => `/calendars/${encodeURIComponent(reglages().agenda || 'primary')}/events`;

// ---------- Conversion événement Google <-> carte ----------
const SEPARATEUR = '──────── données de la carte (ne pas modifier) ────────';

function nettoyerHtml(s) {
  // Si la description a été modifiée dans Google Agenda, elle peut contenir du HTML.
  if (!/<[a-z][\s\S]*>/i.test(s)) return s;
  const t = s.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li)>/gi, '\n').replace(/<[^>]+>/g, '');
  const zone = document.createElement('textarea');
  zone.innerHTML = t;
  return zone.value;
}
function lireDateGoogle(o, fin = false) {
  if (!o) return null;
  if (o.date) { const d = dateLocale(o.date); if (fin) d.setDate(d.getDate() - 1); return d; }
  return new Date(o.dateTime);
}
function versCarte(ev) {
  const priv = (ev.extendedProperties && ev.extendedProperties.private) || {};
  let donnees = {};
  const desc = nettoyerHtml(ev.description || '');
  const i = desc.indexOf(SEPARATEUR);
  let lisible = false;
  if (i >= 0) {
    try { donnees = jsyaml.load(desc.slice(i + SEPARATEUR.length)) || {}; lisible = typeof donnees === 'object' && !Array.isArray(donnees); } catch { donnees = {}; }
  }
  if (!lisible) donnees = {};
  // Description abîmée ou effacée dans Google Agenda : on reprend la copie cachée
  let restauree = false;
  if (!lisible || !donnees.type) {
    const copie = lireCopieCachee(priv);
    if (copie) { donnees = copie; restauree = true; }
  }
  const journee = !!(ev.start && ev.start.date);
  return {
    restauree,
    id: ev.id,
    parent: priv.parent || null,
    type: TYPES[donnees.type] ? donnees.type : (TYPES[priv.type] ? priv.type : 'autre'),
    titre: ev.summary || '(sans titre)',
    lieu: ev.location || '',
    journee,
    debut: lireDateGoogle(ev.start).toISOString(),
    fin: lireDateGoogle(ev.end, journee).toISOString(),
    rappels: ((ev.reminders && ev.reminders.overrides) || []).map((o) => o.minutes),
    lien: ev.htmlLink || '',
    pieces: (ev.attachments || []).map((a) => ({ fileUrl: a.fileUrl, title: a.title || 'Pièce jointe', mimeType: a.mimeType || '', iconLink: a.iconLink || '', fileId: a.fileId || '' })),
    d: {
      adresse: donnees.adresse || '', reference: donnees.reference || '', telephone: donnees.telephone || '',
      qrcode: donnees.qrcode || '', qrformat: donnees.qrformat || '', notes: donnees.notes || '',
      idees: Array.isArray(donnees.idees) ? donnees.idees.map(String) : [],
      astuces: Array.isArray(donnees.astuces) ? donnees.astuces.map(String) : [],
      checklist: Array.isArray(donnees.checklist) ? donnees.checklist.map((x) => ({ texte: String(x.texte ?? x), fait: !!x.fait })) : [],
      champs: donnees.champs && typeof donnees.champs === 'object' ? donnees.champs : {},
      historique: Array.isArray(donnees.historique) ? donnees.historique : [],
      prix: Number.isFinite(Number(donnees.prix)) && donnees.prix !== '' && donnees.prix !== null && donnees.prix !== undefined ? Number(donnees.prix) : null,
      devise: donnees.devise || 'EUR',
      recurrence: Number(donnees.recurrence) || 0,
      suivi: donnees.suivi || '',
      suggestions: nettoyerSuggestions(donnees.suggestions),
      role: donnees.role || '',
      uid: donnees.uid || '',
      fait: donnees.fait ? String(donnees.fait) : '',
      tache: donnees.tache && donnees.tache.id ? { id: String(donnees.tache.id), titre: String(donnees.tache.titre || ''), date: String(donnees.tache.date || ''), heure: String(donnees.tache.heure || ''), alerteId: String(donnees.tache.alerteId || '') } : null
    }
  };
}
// Rappel « prendre rendez-vous » proposé avec une échéance (date modifiable)
function rappelRdvParDefaut(b, delai = 60) {
  let date = b.dateDebut ? ajouterJours(b.dateDebut, -delai) : '';
  const demain = ajouterJours(ymd(new Date()), 1);
  if (date && date < demain) date = demain;
  const quoi = (b.titre || 'document').replace(/\s*(expire|à refaire|à renouveler)\s*$/i, '').trim();
  return { actif: true, date, delai, heure: reglages().heureAlerte || '09:00', titre: `Prendre rendez-vous : ${quoi || 'renouvellement'}` };
}
function nettoyerSuggestions(s) {
  const r = {};
  if (s && typeof s === 'object') ['astuces', 'checklist', 'idees'].forEach((k) => { if (Array.isArray(s[k]) && s[k].length) r[k] = s[k].map(String).filter(Boolean).slice(0, 6); });
  return r;
}
function carteVersBrouillon(c) {
  const deb = new Date(c.debut), fin = new Date(c.fin);
  return {
    id: c.id, parent: c.parent, type: c.type, titre: c.titre, lieu: c.lieu,
    dateDebut: ymd(deb), heureDebut: c.journee ? '' : hm(deb),
    dateFin: ymd(fin) === ymd(deb) ? '' : ymd(fin), heureFin: c.journee ? '' : hm(fin),
    rappels: [...c.rappels], d: JSON.parse(JSON.stringify(c.d)), incertains: [], pieces: [...(c.pieces || [])]
  };
}
function sansVide(o) {
  const r = {};
  for (const [k, v] of Object.entries(o)) {
    if (v === '' || v === null || v === undefined) continue;
    if (Array.isArray(v) && !v.length) continue;
    if (typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length) continue;
    r[k] = v;
  }
  return r;
}
function donneesCarte(b) {
  const d = b.d;
  const donnees = { type: b.type, ...d, historique: d.historique.slice(-20) };
  if (d.prix === null || d.prix === undefined || d.prix === '') { delete donnees.prix; delete donnees.devise; }
  if (!d.recurrence) delete donnees.recurrence;
  if (!d.tache) delete donnees.tache;
  return sansVide(donnees);
}
// Copie cachée des données dans l'événement (propriétés privées, par morceaux)
const TAILLE_MORCEAU = 450;
function copieCachee(b) {
  const json = JSON.stringify(donneesCarte(b));
  if (json.length > 24000) return {};
  const props = {}; let n = 0;
  for (let i = 0; i < json.length; i += TAILLE_MORCEAU) props['acd' + n++] = json.slice(i, i + TAILLE_MORCEAU);
  props.acdn = String(n);
  return props;
}
function lireCopieCachee(priv) {
  const n = Number(priv.acdn);
  if (!n) return null;
  let json = '';
  for (let i = 0; i < n; i++) { if (typeof priv['acd' + i] !== 'string') return null; json += priv['acd' + i]; }
  try { const o = JSON.parse(json); return o && typeof o === 'object' ? o : null; } catch { return null; }
}
function construireDescription(b) {
  const d = b.d, l = [];
  if (d.adresse) l.push('📍 ' + d.adresse);
  if (d.telephone) l.push('📞 ' + d.telephone);
  if (d.reference) l.push('🔖 Réf. ' + d.reference);
  Object.entries(d.champs || {}).forEach(([k, v]) => l.push(`• ${k} : ${v}`));
  if (d.fait) l.push(`✅ Fait le ${d.fait}`);
  if (d.tache) l.push(`📋 Tâche : ${d.tache.titre} (${d.tache.date}${d.tache.heure ? ', alerte à ' + d.tache.heure : ''})`);
  if (d.notes) l.push('', d.notes);
  if (d.idees.length) { l.push('', 'À faire :'); d.idees.forEach((x) => l.push('• ' + x)); }
  if (d.astuces.length) { l.push('', 'Astuces :'); d.astuces.forEach((x) => l.push('💡 ' + x)); }
  if (d.checklist.length) { l.push('', 'Check-list :'); d.checklist.forEach((x) => l.push((x.fait ? '☑ ' : '☐ ') + x.texte)); }
  const yaml = jsyaml.dump(donneesCarte(b), { lineWidth: -1 });
  return `${typeDe(b.type).nom}\n${l.join('\n')}\n\n${SEPARATEUR}\n${yaml}`;
}
function heureFinParDefaut(date, heure) {
  const d = new Date(`${date}T${heure}:00`);
  d.setHours(d.getHours() + 1);
  return { date: ymd(d), heure: hm(d) };
}
function construireEvenement(b) {
  const ev = {
    summary: b.titre,
    location: b.lieu || '',
    description: construireDescription(b),
    extendedProperties: { private: { agendaCartes: '1', type: b.type, parent: b.parent || '', ...copieCachee(b) } },
    ...(reglages().couleurs ? { colorId: COULEURS_GOOGLE[b.type] || null } : {}),
    reminders: { useDefault: false, overrides: [...new Set(b.rappels)].slice(0, 5).map((m) => ({ method: 'popup', minutes: m })) }
  };
  if (!b.heureDebut) {
    const fin = b.dateFin && b.dateFin >= b.dateDebut ? b.dateFin : b.dateDebut;
    ev.start = { date: b.dateDebut };
    ev.end = { date: ajouterJours(fin, 1) };
  } else {
    let finDate = b.dateFin || b.dateDebut, finHeure = b.heureFin;
    if (!finHeure || `${finDate}T${finHeure}` <= `${b.dateDebut}T${b.heureDebut}`) {
      const f = heureFinParDefaut(b.dateDebut, b.heureDebut); finDate = f.date; finHeure = f.heure;
    }
    ev.start = { dateTime: `${b.dateDebut}T${b.heureDebut}:00`, timeZone: FUSEAU };
    ev.end = { dateTime: `${finDate}T${finHeure}:00`, timeZone: FUSEAU };
  }
  return ev;
}
const trace = (b, action) => { b.d.historique = [...(b.d.historique || []), { date: ymd(new Date()), action }]; };

// ---------- Chargement / sauvegarde ----------
async function charger(interactif = false) {
  if (DEMO) { etat.cartes = donneesDemo(); return; }
  if (!reglages().clientId) return;
  const debut = new Date(); debut.setFullYear(debut.getFullYear() - 3);
  const fin = new Date(); fin.setFullYear(fin.getFullYear() + 12);
  try {
    const items = [];
    let page = null, tours = 0;
    do {
      const r = await google_('GET', cheminAgenda(), null, {
        privateExtendedProperty: 'agendaCartes=1', singleEvents: 'true', orderBy: 'startTime',
        timeMin: debut.toISOString(), timeMax: fin.toISOString(), maxResults: '500', ...(page ? { pageToken: page } : {})
      }, interactif);
      items.push(...(r.items || []));
      page = r.nextPageToken;
    } while (page && ++tours < 10);
    const r = { items };
    retenirCompte(r.items || []);
    etat.cartes = (r.items || []).filter((e) => e.status !== 'cancelled').map(versCarte);
    stock.ecrire('cache', etat.cartes);
  } catch (e) {
    if (e.message !== 'RECONNEXION') toast(e.message, 6000);
  }
}
async function sauver(b) {
  if (DEMO) {
    const ev = construireEvenement(b);
    const c = versCarte({ ...ev, id: b.id || 'demo' + Date.now(), extendedProperties: ev.extendedProperties });
    etat.cartes = [...etat.cartes.filter((x) => x.id !== c.id), c].sort((a, z) => a.debut.localeCompare(z.debut));
    return c;
  }
  const corps = construireEvenement(b);
  if (b.nouvellePiece && reglages().garderScreen) {
    try {
      const piece = await deposerScreen(b.nouvellePiece, `${b.titre || 'Carte'} - ${b.dateDebut || ymd(new Date())}`);
      corps.attachments = [...(b.pieces || []), piece].slice(-25);
    } catch (e) { toast('Le screen n’a pas pu être gardé dans Drive : ' + e.message, 6000); }
  }
  const options = { supportsAttachments: 'true' };
  const ev = b.id
    ? await google_('PATCH', `${cheminAgenda()}/${encodeURIComponent(b.id)}`, corps, options)
    : await google_('POST', cheminAgenda(), corps, options);
  retenirCompte([ev]);
  const c = versCarte(ev);
  etat.cartes = [...etat.cartes.filter((x) => x.id !== c.id), c].sort((a, z) => a.debut.localeCompare(z.debut));
  stock.ecrire('cache', etat.cartes);
  return c;
}
async function supprimer(id) {
  if (!DEMO) await google_('DELETE', `${cheminAgenda()}/${encodeURIComponent(id)}`);
  etat.cartes = etat.cartes.filter((x) => x.id !== id);
  stock.ecrire('cache', etat.cartes);
}
// Petite modification d'une carte existante (case cochée, astuce ajoutée…)
async function modifierCarte(id, changer, action) {
  const c = etat.cartes.find((x) => x.id === id);
  if (!c) return;
  const b = carteVersBrouillon(c);
  changer(b);
  if (action) trace(b, action);
  try { await sauver(b); } catch (e) { toast(e.message, 6000); }
  afficher();
}

// ---------- Lecture du screen ----------
// ---------- PDF : on affiche la 1re page et on y cherche le QR ----------
let pdfjs = null;
async function chargerPdfJs() {
  if (pdfjs) return pdfjs;
  pdfjs = await import(new URL('lib/pdfjs/pdf.min.js', location.href).href);
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('lib/pdfjs/pdf.worker.min.js', location.href).href;
  return pdfjs;
}
async function pagesPdf(fichier, maxPages = 3) {
  const lib = await chargerPdfJs();
  let doc;
  try { doc = await lib.getDocument({ data: new Uint8Array(await fichier.arrayBuffer()) }).promise; }
  catch (e) {
    if (e && e.name === 'PasswordException') throw new Error('Ce PDF est protégé par un mot de passe : fais plutôt une capture d’écran du billet.');
    throw new Error('Ce PDF est illisible ou abîmé.');
  }
  const pages = [];
  for (let i = 1; i <= Math.min(doc.numPages, maxPages); i++) {
    const page = await doc.getPage(i);
    const base = page.getViewport({ scale: 1 });
    const vue = page.getViewport({ scale: Math.min(3, 1600 / Math.max(base.width, base.height)) });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(vue.width); canvas.height = Math.round(vue.height);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: vue }).promise;
    pages.push({ canvas, ctx });
  }
  return { pages, total: doc.numPages };
}
const enBase64 = (blob) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.readAsDataURL(blob); });
async function preparerImage(fichier) {
  if (fichier.type === 'application/pdf') {
    if (fichier.size > 15 * 1024 * 1024) throw new Error('Ce PDF est trop lourd (plus de 15 Mo).');
    const res = { pdf: true, mime: 'application/pdf', base64: await enBase64(fichier), apercu: '', pages: [] };
    try {
      const { pages, total } = await pagesPdf(fichier);
      res.pages = pages; res.totalPages = total;
      const b = await new Promise((ok) => pages[0].canvas.toBlob(ok, 'image/jpeg', 0.82));
      res.apercu = URL.createObjectURL(b);
    } catch (e) {
      if (/mot de passe|illisible/.test(e.message)) throw e;
      /* pdf.js indisponible : on envoie quand même le PDF à Gemini */
    }
    return res;
  }
  const bitmap = await createImageBitmap(fichier);
  const max = 1280, ratio = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * ratio);
  canvas.height = Math.round(bitmap.height * ratio);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((ok) => canvas.toBlob(ok, 'image/jpeg', 0.82));
  return { bitmap, canvas, ctx, mime: 'image/jpeg', base64: await enBase64(blob), apercu: URL.createObjectURL(blob) };
}
// Image de secours d'un PDF (pages collées l'une sous l'autre) si Gemini refuse le PDF
async function imageDesPages(pages) {
  const larg = Math.max(...pages.map((p) => p.canvas.width));
  const haut = pages.reduce((n, p) => n + p.canvas.height, 0);
  const ratio = Math.min(1, 2400 / haut, 1400 / larg);
  const cv = document.createElement('canvas');
  cv.width = Math.round(larg * ratio); cv.height = Math.round(haut * ratio);
  const ctx = cv.getContext('2d'); let y = 0;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
  pages.forEach((p) => { ctx.drawImage(p.canvas, 0, y, p.canvas.width * ratio, p.canvas.height * ratio); y += p.canvas.height * ratio; });
  return enBase64(await new Promise((ok) => cv.toBlob(ok, 'image/jpeg', 0.85)));
}
async function lireCode(bitmap, canvas, ctx) {
  try {
    if ('BarcodeDetector' in window) {
      const codes = await new BarcodeDetector().detect(bitmap);
      if (codes.length) return { texte: codes[0].rawValue, format: codes[0].format };
    }
  } catch { /* pas grave, on essaie autrement */ }
  try {
    if (window.jsQR) {
      const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const r = jsQR(img.data, img.width, img.height);
      if (r && r.data) return { texte: r.data, format: 'qr_code' };
    }
  } catch { /* aucun code lisible */ }
  return null;
}
async function analyserAvecGemini(base64, mime = 'image/jpeg', progres = null, nomFichier = '') {
  const { geminiKey, modele } = reglages();
  if (DEMO && !geminiKey && /annulation/i.test(nomFichier)) {
    return { annulation: true, titre: 'Soirée jazz', type: 'sortie', date_debut: ajouterJours(ymd(new Date()), 22), heure_debut: '20:00', lieu: null, reference: null, incertains: [], champs: {}, suggestions: {} };
  }
  if (DEMO && !geminiKey && /passeport/i.test(nomFichier)) {
    if (progres) { progres('{"titre": "Passeport expire", "type": "echeance", "date_debut": "' + ajouterJours(ymd(new Date()), 150) + '"'); await new Promise((ok) => setTimeout(ok, 400)); }
    return { titre: 'Passeport expire', type: 'echeance', date_debut: ajouterJours(ymd(new Date()), 150), heure_debut: null, date_fin: null, heure_fin: null,
      lieu: null, adresse: null, reference: null, telephone: null, qrcode: null, notes: null, champs: { Titulaire: 'Pierre' }, incertains: [],
      recurrence_mois: null, delai_rdv_jours: 75, demarche: 'Renouvellement à la commune, sur rendez-vous',
      suggestions: { checklist: ['Photo d’identité aux normes', 'Ancien passeport', 'Carte d’identité'], astuces: ['Les délais sont plus longs avant l’été'], idees: [] } };
  }
  if (DEMO && !geminiKey) {
    if (progres) {
      const faux = '{"titre": "Billet de musée", "type": "sortie", "date_debut": "' + ajouterJours(ymd(new Date()), 30) + '", "heure_debut": "10:00", "lieu": "Musée [Nom]"';
      for (let k = 10; k <= faux.length; k += 12) { progres(faux.slice(0, k)); await new Promise((ok) => setTimeout(ok, 90)); }
    }
    return { titre: 'Billet de musée', type: 'sortie', date_debut: ajouterJours(ymd(new Date()), 30), heure_debut: '10:00', date_fin: null, heure_fin: null,
      lieu: 'Musée [Nom]', adresse: null, reference: 'MU-48213', telephone: null, qrcode: null, notes: 'Entrée côté parc', champs: { Tarif: 'Adulte' }, incertains: ['adresse'],
      recurrence_mois: null,
      suggestions: { astuces: ['Arriver tôt pour éviter la file'], checklist: ['Billet sur le téléphone', 'Pièce d’identité'], idees: ['Café du musée', 'Parc juste à côté'] } };
  }
  if (!geminiKey) throw new Error('Ajoute ta clé Gemini dans les réglages pour lire les screens.');
  const types = Object.entries(TYPES).map(([k, v]) => `${k} (${v.nom})`).join(', ');
  const consigne = `Tu lis une capture d'écran ou un PDF : confirmation de rendez-vous, billet, réservation, ticket ou e-mail. S'il y a plusieurs pages, regroupe les infos de l'événement principal (ignore les conditions générales et la publicité).
Aujourd'hui nous sommes le ${ymd(new Date())}. Réponds UNIQUEMENT avec un objet JSON contenant ces clés :
- titre : titre court et clair en français (ex. "Dentiste", "Concert de X", "Vol Bruxelles → Rome")
- type : un seul parmi ${types}
- date_debut : "AAAA-MM-JJ" ou null ; heure_debut : "HH:MM" (24 h) ou null
- date_fin : "AAAA-MM-JJ" ou null ; heure_fin : "HH:MM" ou null
- lieu : nom du lieu ; adresse : adresse complète
- reference : numéro de réservation, de commande ou de dossier
- telephone ; qrcode : texte écrit en clair sous un code-barres, sinon null
- notes : infos pratiques courtes (porte, siège, voiture, consignes, à apporter)
- champs : objet {nom: valeur} pour les autres infos utiles (max 6)
- recurrence_mois : si c'est un rendez-vous qui revient en général (dentiste 6, contrôle médical 12, coiffeur 2…), le nombre de mois habituel, sinon null
- suggestions : objet avec jusqu'à 3 "astuces" utiles, jusqu'à 5 éléments de "checklist" à préparer, et jusqu'à 3 "idees" d'activités à faire sur place ou autour (listes de phrases courtes en français, adaptées à CET événement ; listes vides si rien de pertinent)
- incertains : liste des clés que tu as dû deviner ou qui sont mal lisibles
- annulation : true si l'image annonce l'ANNULATION d'un rendez-vous, d'une réservation ou d'un événement (dans ce cas, remplis titre, date, heure, lieu et référence de ce qui est annulé), sinon false
ÉCHÉANCES : si l'image est un document avec une date d'expiration ou de fin (passeport, carte d'identité, permis, carte de séjour, assurance, contrôle technique, abonnement, garantie, contrat), mets type "echeance", date_debut = la date d'expiration, heure_debut = null, et un titre comme "Passeport expire" ou "Contrôle technique à refaire". Pour un ticket de caisse, la date de fin de garantie si elle est indiquée.
Pour une échéance, ajoute aussi : delai_rdv_jours = combien de jours AVANT l'expiration il est prudent de prendre rendez-vous pour le renouvellement (ex. passeport 75, carte d'identité 45, permis 45, contrôle technique 30, assurance ou abonnement 30), et demarche = où et comment renouveler, en une phrase courte (ex. "Renouvellement à la commune, sur rendez-vous"). Sinon mets ces deux clés à null.
CONFIDENTIALITÉ : ne recopie JAMAIS le numéro d'un document d'identité, d'un permis, d'une carte bancaire ou d'un compte (mets null à la place).
Si l'année manque, prends la prochaine date à venir. N'invente rien : mets null si l'info n'apparaît pas.`;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modele || MODELE_DEFAUT)}:streamGenerateContent?alt=sse`;
  const appel = (rapide) => fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': geminiKey },
    body: JSON.stringify({
      contents: [{ parts: [{ text: consigne }, { inline_data: { mime_type: mime, data: base64 } }] }],
      generationConfig: rapide
        ? { responseMimeType: 'application/json', thinkingConfig: { thinkingLevel: 'low' } }
        : { responseMimeType: 'application/json' }
    })
  });
  // On demande une réflexion courte (beaucoup plus rapide). Si le modèle ne connaît pas ce réglage, on réessaie sans.
  let r = await appel(true);
  if (r.status === 400) { const t = await r.clone().text(); if (/think/i.test(t)) r = await appel(false); }
  if (!r.ok) {
    const t = await r.text();
    if (r.status === 429) throw new Error('Limite gratuite de Gemini atteinte pour aujourd’hui. Réessaie demain ou remplis la carte à la main.');
    if (r.status === 400 && mime === 'application/pdf') { const e = new Error('Gemini n’a pas pu lire ce PDF.'); e.statut = 400; throw e; }
    if (r.status === 400 || r.status === 403) throw new Error('Gemini refuse la clé ou le modèle. Vérifie les réglages. (' + t.slice(0, 120) + ')');
    if (r.status === 404) throw new Error('Modèle Gemini introuvable : vérifie son nom dans les réglages.');
    throw new Error(`Gemini a répondu ${r.status}.`);
  }
  // La réponse arrive par morceaux : on affiche les infos au fur et à mesure
  const lecteur = r.body.getReader(), dec = new TextDecoder();
  let tampon = '', brut = '';
  for (;;) {
    const { done, value } = await lecteur.read();
    if (done) break;
    tampon += dec.decode(value, { stream: true });
    let i;
    while ((i = tampon.indexOf('\n')) >= 0) {
      const ligne = tampon.slice(0, i).trim(); tampon = tampon.slice(i + 1);
      if (!ligne.startsWith('data:')) continue;
      try {
        const j = JSON.parse(ligne.slice(5));
        brut += (j.candidates?.[0]?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || '').join('');
        if (progres) progres(brut);
      } catch { /* morceau incomplet */ }
    }
  }
  const texte = brut.replace(/^```(json)?|```$/g, '').trim();
  try { return JSON.parse(texte); } catch { throw new Error('La réponse de Gemini est illisible. Réessaie.'); }
}
async function traiterImage(fichier) {
  const n = etat.fileTotal - etat.file.length;
  etat.lecture = { rang: etat.fileTotal > 1 ? `Screen ${n} / ${etat.fileTotal}` : '' };
  afficher();
  try {
    const img = await preparerImage(fichier);
    const chercherCode = async () => {
      if (!img.pdf) return lireCode(img.bitmap, img.canvas, img.ctx);
      for (const p of img.pages || []) { const c = await lireCode(p.canvas, p.canvas, p.ctx); if (c) return c; }
      return null;
    };
    const suivre = (brut) => {
      ['titre', 'type', 'date_debut', 'heure_debut', 'lieu'].forEach((k) => { const v = champPartiel(brut, k); if (v !== null) etat.lecture[k] = v; });
      majChargement();
    };
    const lireAvecSecours = async () => {
      try { return await analyserAvecGemini(img.base64, img.mime, suivre, fichier.name || ''); }
      catch (e) {
        // Certains modèles refusent les PDF : on renvoie les pages en image
        if (img.pdf && img.pages && img.pages.length && (e.statut === 400 || e.statut === 415 || /PDF|mime|illisible/i.test(e.message))) {
          return analyserAvecGemini(await imageDesPages(img.pages), 'image/jpeg', suivre, fichier.name || '');
        }
        throw e;
      }
    };
    const [code, ia] = await Promise.all([chercherCode(), lireAvecSecours()]);
    vibrer(10);
    const type = TYPES[ia.type] ? ia.type : 'autre';
    const nbInfos = ['titre', 'date_debut', 'heure_debut', 'lieu', 'adresse', 'reference', 'telephone', 'notes'].filter((k) => ia[k]).length + Object.keys(ia.champs || {}).length + (code ? 1 : 0);
    const b = {
      id: null, parent: null, type, titre: ia.titre || '', lieu: ia.lieu || '',
      dateDebut: ia.date_debut || '', heureDebut: ia.heure_debut || '',
      dateFin: ia.date_fin && ia.date_fin !== ia.date_debut ? ia.date_fin : '', heureFin: ia.heure_fin || '',
      rappels: [...typeDe(type).rappels],
      d: {
        adresse: ia.adresse || '', reference: ia.reference || '', telephone: ia.telephone || '',
        qrcode: code ? code.texte : (ia.qrcode || ''), qrformat: code ? code.format : '',
        notes: ia.notes || '', idees: [], astuces: [], checklist: [],
        champs: ia.champs && typeof ia.champs === 'object' ? Object.fromEntries(Object.entries(ia.champs).filter(([, v]) => v !== null && v !== '').map(([k, v]) => [k, String(v)])) : {},
        historique: [],
        prix: null, devise: 'EUR',
        recurrence: Number(ia.recurrence_mois) || 0, suivi: '',
        suggestions: nettoyerSuggestions(ia.suggestions)
      },
      incertains: Array.isArray(ia.incertains) ? ia.incertains : [],
      nouvellePiece: fichier, pieces: []
    };
    if (!b.dateDebut) b.incertains.push('date_debut');
    if (type === 'echeance') {
      // Les codes-barres d'un document officiel peuvent contenir des données personnelles : on ne les garde pas
      b.d.qrcode = ''; b.d.qrformat = '';
      if (ia.demarche) b.d.notes = [ia.demarche, b.d.notes].filter(Boolean).join('\n');
      b.rappelRdv = rappelRdvParDefaut(b, Number(ia.delai_rdv_jours) || 60);
    }
    etat.scan = { brouillon: b, apercu: img.apercu, pdf: !!img.pdf, code, nbInfos, rang: etat.fileTotal > 1 ? `${n} / ${etat.fileTotal}` : '' };
    etat.chargement = null; etat.lecture = null;
    if (ia.annulation === true) { etat.scan.annulation = true; etat.vue = 'annulation'; }
    else orienterScan(b);
  } catch (e) {
    etat.chargement = null; etat.lecture = null;
    toast(e.message, 7000);
    if (etat.file.length) { afficher(); return suivantDansFile(); }
  }
  afficher();
  window.scrollTo(0, 0);
}
// Passe au screen suivant quand on en a choisi plusieurs
function suivantDansFile() {
  const f = etat.file.shift();
  if (f && f.ics) {
    const n = etat.fileTotal - etat.file.length;
    etat.scan = { brouillon: f.ics, apercu: '', ics: true, code: null, nbInfos: [f.ics.titre, f.ics.dateDebut, f.ics.heureDebut, f.ics.lieu, f.ics.d.notes].filter(Boolean).length, rang: etat.fileTotal > 1 ? `${n} / ${etat.fileTotal}` : '' };
    orienterScan(f.ics); afficher(); window.scrollTo(0, 0);
    return true;
  }
  if (f) { traiterImage(f); return true; }
  etat.fileTotal = 0;
  return false;
}
// Après un scan (ou une invitation .ics) : doublon ? carte proche ? sinon vérification
function orienterScan(b) {
  const doublon = trouverDoublon(b);
  if (doublon) { etat.scan.doublon = doublon.id; etat.vue = 'rattacher'; return; }
  if (cartesCandidates(b).length || etat.cibleScan) etat.vue = 'rattacher';
  else { etat.brouillon = b; etat.vue = 'verifier'; }
}
const normal = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
function trouverDoublon(b) {
  const ref = normal(b.d.reference), qr = b.d.qrcode, uid = b.d.uid;
  return etat.cartes.find((c) => (ref && ref.length >= 4 && normal(c.d.reference) === ref) || (qr && qr.length >= 6 && c.d.qrcode === qr) || (uid && c.d.uid === uid)) || null;
}
// Cartes qui ressemblent le plus à un e-mail d'annulation
function cartesAnnulables(b) {
  const mots = new Set(normal(b.titre).split(' ').filter((m) => m.length > 2));
  return etat.cartes.map((c) => {
    let score = 0;
    if (b.d.reference && normal(c.d.reference) === normal(b.d.reference)) score += 10;
    if (b.d.qrcode && c.d.qrcode === b.d.qrcode) score += 10;
    if (b.dateDebut && ymd(new Date(c.debut)) === b.dateDebut) score += 4;
    if (b.heureDebut && !c.journee && hm(new Date(c.debut)) === b.heureDebut) score += 2;
    score += normal(c.titre).split(' ').filter((m) => mots.has(m)).length * 2;
    if (b.lieu && normal(c.lieu) && normal(c.lieu) === normal(b.lieu)) score += 2;
    return { c, score };
  }).filter((x) => x.score >= 3 && joursAvant(new Date(x.c.fin)) >= -1).sort((a, z) => z.score - a.score).map((x) => x.c);
}
function cartesCandidates(b) {
  const parents = etat.cartes.filter((c) => !c.parent);
  if (!b.dateDebut) return etat.cibleScan ? parents.filter((c) => c.id === etat.cibleScan) : [];
  return parents.filter((c) => {
    const deb = ymd(new Date(c.debut)), fin = ymd(new Date(c.fin));
    return (b.dateDebut >= deb && b.dateDebut <= fin && fin > deb) || c.id === etat.cibleScan;
  });
}

// ---------- Rendu des écrans ----------
const app = $('#app');
let dernierBrouillon = null;
function afficher() {
  if (etat.brouillon !== dernierBrouillon) { dernierBrouillon = etat.brouillon; etat.avertissements = null; }
  let html = '';
  if (etat.vue === 'liste') html = vueListe();
  else if (etat.vue === 'detail') html = vueDetail();
  else if (etat.vue === 'rattacher') html = vueRattacher();
  else if (etat.vue === 'annulation') html = vueAnnulation();
  else if (etat.vue === 'verifier') html = vueVerifier();
  else if (etat.vue === 'reglages') html = vueReglages();
  app.innerHTML = html;
  majChargement();
  appliquerTeinte();
  if (etat.vue === 'liste' && etat.nouvelle) {
    const el = app.querySelector('.carte.arrivee');
    if (el) setTimeout(() => el.scrollIntoView({ block: 'center', behavior: mouvementReduit() ? 'auto' : 'smooth' }), 120);
    setTimeout(() => { etat.nouvelle = null; }, 2000);
  }
  document.querySelectorAll('.qr-auto').forEach((z) => dessinerQR(z));
  if (etat.vue === 'detail') activerGlisser();
}

function quandTexte(c, long = false) {
  const deb = new Date(c.debut), fin = new Date(c.fin);
  const f = long ? fmtJourLong : fmtJour;
  if (ymd(deb) !== ymd(fin)) {
    const n = joursAvant(fin) - joursAvant(deb) + 1;
    return `${fmtCourt.format(deb)} → ${fmtCourt.format(fin)}${long ? ` · ${n} jours` : ''}`;
  }
  return c.journee ? f.format(deb) : `${f.format(deb)} · ${hm(deb)}`;
}
function vueCarte(c) {
  const T = typeDe(c.type);
  const n = joursAvant(new Date(c.debut));
  const passee = joursAvant(new Date(c.fin)) < 0 || !!c.d.fait;
  const enfants = etat.cartes.filter((x) => x.parent === c.id).length;
  const ajouts = enfants + c.d.idees.length + c.d.astuces.length + c.d.checklist.length;
  const badges = [];
  if (!passee && c.rappels.length) badges.push(`<span class="badge jaune">Rappel ${esc(nomRappel(Math.max(...c.rappels)).toLowerCase())}</span>`);
  const minutes = (new Date(c.debut) - Date.now()) / 60000;
  const bientot = !c.journee && minutes > 0 && minutes <= 60;
  const enCours = !c.journee && minutes <= 0 && new Date(c.fin) > new Date();
  if (bientot) badges.push(`<span class="badge jaune b-dans"><i class="pulse" aria-hidden="true"></i>Dans ${Math.ceil(minutes)} min</span>`);
  else if (enCours) badges.push(`<span class="badge b-dans"><i class="pulse fixe" aria-hidden="true"></i>En cours</span>`);
  else if (!passee) badges.push(`<span class="badge b-dans">${esc(texteDans(n))}</span>`);
  if (c.d.fait) badges.unshift(`<span class="badge">✓ Fait le ${esc(fmtCourt.format(dateLocale(c.d.fait)))}</span>`);
  if (c.d.qrcode) badges.push('<span class="badge">Code</span>');
  if (ajouts) badges.push(`<span class="badge">${ajouts} ajout${ajouts > 1 ? 's' : ''}</span>`);
  const ticket = c.type === 'sortie' || c.type === 'voyage';
  return `<button class="carte${passee ? ' passee' : ''}${ticket ? ' ticket' : ''}${etat.nouvelle === c.id ? ' arrivee' : ''}" style="background:${T.couleur};view-transition-name:${nomTransition(c.id)}" data-action="ouvrir" data-id="${esc(c.id)}">
    ${motif(c.type, 150, c.titre)}
    ${etat.nouvelle === c.id ? '<span class="eclat" aria-hidden="true"></span>' : ''}
    <span class="haut"><span class="ico">${svg(T.icone, '#fff', 22)}</span>
      <span style="display:flex;flex-direction:column;min-width:0"><span class="type">${esc(T.nom)}</span><span class="nom">${esc(c.titre)}</span></span></span>
    ${ticket ? '<span class="ticket-sep" aria-hidden="true"><i class="g"></i><i class="d"></i></span>' : ''}
    <span class="quand">${c.type === 'echeance' ? 'Expire le ' : ''}${esc(quandTexte(c))}</span>
    ${c.lieu || c.d.adresse ? `<span class="ou">${esc(c.lieu || c.d.adresse)}</span>` : ''}
    ${badges.length ? `<span class="badges">${badges.join('')}</span>` : ''}
  </button>`;
}
const estAujourdhui = (c) => joursAvant(new Date(c.debut)) <= 0 && joursAvant(new Date(c.fin)) >= 0;
// Carte mise en avant le jour J : grande, avec son code directement visible
function vueCarteJourJ(c) {
  const T = typeDe(c.type);
  const parent = c.parent ? etat.cartes.find((x) => x.id === c.parent) : null;
  const deb = new Date(c.debut);
  const avant = !c.journee && deb > new Date();
  const tete = `<span class="type">${esc(T.nom)}${parent ? ` · ${esc(parent.titre)}` : ''}</span>
      <span class="nom">${esc(c.titre)}</span>
      <span class="quand">${c.journee ? esc(quandTexte(c)) : `${avant ? 'À' : 'Depuis'} ${hm(deb)}`}${c.lieu ? ` · ${esc(c.lieu)}` : ''}</span>
      ${avant && (deb - Date.now()) <= 3600000 ? `<span class="badge jaune b-dans" style="align-self:flex-start;margin-top:6px"><i class="pulse" aria-hidden="true"></i>Dans ${Math.ceil((deb - Date.now()) / 60000)} min</span>` : ''}`;
  const partir = c.lieu || c.d.adresse ? `<button class="bouton jourj-partir" data-action="partir" data-id="${esc(c.id)}">${svg(ICO.itineraire, 'currentColor', 18)}Partir</button>` : '';
  const details = `<button class="bouton jourj-partir" data-action="ouvrir" data-id="${esc(c.id)}">Détails</button>`;
  if (!c.d.qrcode) {
    return `<div class="jourj" style="background:${T.couleur};view-transition-name:${nomTransition(c.id)}">${motif(c.type, 170, c.titre)}
      <button class="jourj-haut" data-action="ouvrir" data-id="${esc(c.id)}">${tete}</button>
      <div class="jourj-boutons">${partir}${details}</div></div>`;
  }
  return `<div class="jourj-flip" style="view-transition-name:${nomTransition(c.id)}">
    <div class="faces">
      <div class="face jourj" style="background:${T.couleur}">${motif(c.type, 170, c.titre)}
        <button class="jourj-haut" data-action="retourner" aria-label="Retourner la carte pour afficher le code">${tete}
          <span class="indice">${svg(ICO.actualiser, '#fff', 16)}Touche pour afficher le code</span></button>
        <div class="jourj-milieu">
          <button class="zone-qr qr-auto mini" data-action="qr-plein" data-titre="${esc(c.titre)}" data-texte="${esc(c.d.qrcode)}" aria-label="Afficher le code en plein écran"></button>
          <span class="grande-heure" aria-hidden="true">${c.journee ? 'Aujourd’hui' : hm(deb)}</span>
        </div>
        <div class="jourj-boutons">${partir}${details}</div>
      </div>
      <div class="face arriere jourj" style="background:${T.couleur}" aria-hidden="true">
        <span class="nom-dos">${esc(c.titre)}</span>
        <button class="zone-qr qr-auto" data-action="qr-plein" data-titre="${esc(c.titre)}" data-texte="${esc(c.d.qrcode)}" aria-label="Afficher le code en plein écran"></button>
        <button class="bouton jourj-partir" data-action="retourner">${svg(ICO.actualiser, 'currentColor', 18)}Retourner la carte</button>
      </div>
    </div>
  </div>`;
}
function vueMois(cartes) {
  const m = etat.mois;
  const premier = new Date(m.getFullYear(), m.getMonth(), 1);
  const decalage = (premier.getDay() + 6) % 7; // lundi = 0
  const nbJours = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
  const aujourdhui = ymd(new Date());
  const parJour = {};
  cartes.forEach((c) => {
    let d = new Date(c.debut); d.setHours(0, 0, 0, 0);
    const f = new Date(c.fin);
    for (let i = 0; i < 62 && ymd(d) <= ymd(f); i++) { (parJour[ymd(d)] = parJour[ymd(d)] || []).push(c); d.setDate(d.getDate() + 1); }
  });
  let cases = '';
  for (let i = 0; i < decalage; i++) cases += '<span></span>';
  for (let j = 1; j <= nbJours; j++) {
    const k = ymd(new Date(m.getFullYear(), m.getMonth(), j));
    const evs = parJour[k] || [];
    cases += `<button class="jour${k === aujourdhui ? ' auj' : ''}${k === etat.jourChoisi ? ' choisi' : ''}" data-action="jour" data-jour="${k}" aria-label="${esc(fmtJourLong.format(dateLocale(k)))}${evs.length ? `, ${evs.length} carte(s)` : ''}">
      <span class="num">${j}</span><span class="points">${evs.slice(0, 3).map((c) => `<i style="background:${typeDe(c.type).couleur}"></i>`).join('')}</span></button>`;
  }
  const titre = new Intl.DateTimeFormat('fr-BE', { month: 'long', year: 'numeric' }).format(m);
  const duJour = etat.jourChoisi ? (parJour[etat.jourChoisi] || []) : [];
  return `<div class="bloc mois">
      <div class="mois-tete"><button class="rond" data-action="mois" data-sens="-1" aria-label="Mois précédent">${svg(ICO.retour)}</button>
        <b>${esc(titre)}</b>
        <button class="rond" data-action="mois" data-sens="1" aria-label="Mois suivant" style="transform:scaleX(-1)">${svg(ICO.retour)}</button></div>
      <div class="grille-mois">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((x) => `<span class="jsem">${x}</span>`).join('')}${cases}</div>
    </div>
    ${etat.jourChoisi ? `<span class="section-titre">${esc(fmtJourLong.format(dateLocale(etat.jourChoisi)))}</span>
      ${duJour.length ? `<div class="liste">${duJour.map(vueCarte).join('')}</div>` : '<p class="aide">Rien ce jour-là.</p>'}` : '<p class="aide">Touche un jour pour voir ses cartes.</p>'}`;
}
// Carte rangée dans la pile (style Wallet) : seule sa bande du bas dépasse, avec l'essentiel bien lisible
function vueCarteCompacte(c, rang) {
  const T = typeDe(c.type);
  const n = joursAvant(new Date(c.debut));
  const retrait = Math.min(rang, 3) * 5;
  return `<button class="carte compacte${etat.nouvelle === c.id ? ' arrivee' : ''}" style="background:${T.couleur};view-transition-name:${nomTransition(c.id)};z-index:${100 - rang};margin-left:${retrait}px;margin-right:${retrait}px;width:calc(100% - ${retrait * 2}px)" data-action="ouvrir" data-id="${esc(c.id)}">
    ${motif(c.type, 110, c.titre)}
    <span class="ligne-compacte"><span class="ico">${svg(T.icone, '#fff', 20)}</span>
      <span class="txt"><span class="nom">${esc(c.titre)}</span><span class="quand-c">${esc(quandTexte(c))}</span></span>
      <span class="badge">${esc(texteDans(n))}</span></span>
  </button>`;
}
function vueListe() {
  const r = reglages();
  const pret = DEMO || (r.clientId && r.geminiKey);
  const parents = etat.cartes.filter((c) => !c.parent || !etat.cartes.some((p) => p.id === c.parent));
  const typesPresents = [...new Set(parents.map((c) => c.type))];
  const q = etat.recherche.trim().toLowerCase();
  const correspond = (c) => !q || [c.titre, c.lieu, c.d.adresse, c.d.reference, c.d.notes, ...Object.values(c.d.champs), ...etat.cartes.filter((e) => e.parent === c.id).map((e) => e.titre)]
    .some((v) => String(v || '').toLowerCase().includes(q));
  const parType = (c) => etat.filtre === 'tous' || c.type === etat.filtre;
  const filtrees = parents.filter((c) => parType(c) && correspond(c));
  // Jour J : toutes les cartes du jour, y compris les réservations d'un voyage
  const archivee = (c) => joursAvant(new Date(c.fin)) < 0 || (c.type === 'echeance' && !!c.d.fait) || (c.parent && etat.cartes.some((p) => p.id === c.parent && p.type === 'echeance' && p.d.fait));
  const duJour = q ? [] : etat.cartes.filter((c) => parType(c) && estAujourdhui(c) && !archivee(c)).sort((a, z) => a.debut.localeCompare(z.debut));
  const aVenirTout = filtrees.filter((c) => !archivee(c) && !duJour.includes(c));
  const aVenir = aVenirTout.filter((c) => c.type !== 'echeance');
  const echeances = aVenirTout.filter((c) => c.type === 'echeance');
  const aReprendre = etat.cartes.filter((c) => c.d.recurrence && !c.d.suivi && c.type !== 'echeance' && joursAvant(new Date(c.fin)) < 0 && joursAvant(new Date(c.fin)) > -90);
  const passees = filtrees.filter(archivee).sort((a, z) => (z.d.fait || z.debut).localeCompare(a.d.fait || a.debut));
  const mois = new Intl.DateTimeFormat('fr-BE', { month: 'long', year: 'numeric' }).format(new Date());
  let corps = '';
  if (!pret) {
    corps = `<div class="vide"><h2>Bienvenue 👋</h2><p>Pour commencer, ouvre les réglages et colle ton identifiant Google (Client ID) et ta clé Gemini.</p>
      <button class="bouton noir" data-action="reglages">${svg(ICO.reglages, '#fff')}Ouvrir les réglages</button></div>`;
  } else {
    if (etat.besoinConnexion || (!DEMO && !jetonValide())) {
      corps += `<div class="bandeau">${svg(ICO.agenda, 'currentColor')}<span>Connecte Google Agenda pour voir tes cartes à jour.</span><button class="puce active" data-action="connecter">Se connecter</button></div>`;
    }
    corps += blocInstallation(true);
    corps += `<div class="onglets" role="tablist" aria-label="Affichage">
      <button role="tab" class="onglet${etat.affichage === 'liste' ? ' actif' : ''}" aria-selected="${etat.affichage === 'liste'}" data-action="affichage" data-mode="liste">${svg(ICO.liste2, 'currentColor', 18)}Liste</button>
      <button role="tab" class="onglet${etat.affichage === 'mois' ? ' actif' : ''}" aria-selected="${etat.affichage === 'mois'}" data-action="affichage" data-mode="mois">${svg(ICO.agenda, 'currentColor', 18)}Mois</button>
    </div>`;
    if (parents.length > 2 && etat.affichage === 'liste') {
      corps += `<label class="recherche">${svg(ICO.chercher, 'currentColor', 18)}<span class="visuellement-cache">Rechercher</span><input id="recherche" type="search" placeholder="Rechercher, même dans les archives…" value="${esc(etat.recherche)}" enterkeyhint="search"></label>`;
    }
    if (typesPresents.length > 1) {
      corps += `<div class="puces" role="group" aria-label="Filtrer par type">
        <button class="puce${etat.filtre === 'tous' ? ' active' : ''}" data-action="filtre" data-type="tous">Tous</button>
        ${typesPresents.map((t) => `<button class="puce${etat.filtre === t ? ' active' : ''}" data-action="filtre" data-type="${t}"><span class="pastille" style="background:${typeDe(t).couleur}"></span>${esc(typeDe(t).nom)}</button>`).join('')}
      </div>`;
    }
    if (etat.chargementListe && !etat.cartes.length) {
      corps += `<div class="liste" aria-label="Chargement">${[0, 1, 2].map(() => '<div class="silhouette"><i></i><i></i><i></i></div>').join('')}</div>`;
    } else if (etat.affichage === 'mois') {
      corps += vueMois(etat.cartes.filter(parType));
    } else {
      etat.cartes.filter((c) => c.type === 'echeance' && !c.d.fait && c.d.tache && !etat.cartes.some((e) => e.parent === c.id && e.d.role === 'rdv') && joursAvant(dateLocale(c.d.tache.date)) <= 0)
        .forEach((c) => {
          const n = -joursAvant(dateLocale(c.d.tache.date));
          corps += `<button class="bandeau" style="text-align:left;border:none;width:100%" data-action="ouvrir" data-id="${esc(c.id)}">${svg(ICO.liste, typeDe(c.type).couleur)}<span><b>${esc(c.titre)}</b> : pense à prendre rendez-vous${n > 0 ? ` (prévu il y a ${n} jour${n > 1 ? 's' : ''})` : ' aujourd’hui'}.</span>${svg('M9 6l6 6-6 6', 'currentColor', 18)}</button>`;
        });
      aReprendre.slice(0, 2).forEach((c) => {
        corps += `<button class="bandeau" style="text-align:left;border:none;width:100%" data-action="ouvrir" data-id="${esc(c.id)}">${svg(ICO.actualiser, typeDe(c.type).couleur)}<span><b>${esc(c.titre)}</b> : il y a ${-joursAvant(new Date(c.fin))} jours. Reprendre rendez-vous ?</span>${svg('M9 6l6 6-6 6', 'currentColor', 18)}</button>`;
      });
      if (duJour.length) corps += `<span class="section-titre">Aujourd’hui</span><div class="liste">${duJour.map(vueCarteJourJ).join('')}</div>`;
      if (!aVenirTout.length && !passees.length && !duJour.length && q) {
        corps += `<div class="vide"><p>Aucune carte ne contient « ${esc(etat.recherche)} ».</p></div>`;
      } else if (!aVenirTout.length && !passees.length && !duJour.length) {
        corps += `<div class="vide"><h2>Aucune carte pour l’instant</h2><p>Fais une capture d’écran d’une confirmation ou d’un billet, puis touche « Scanner un screen ». Tu peux aussi partager une image ou un PDF vers l’app depuis ta galerie.</p></div>`;
      }
      if (aVenir.length) {
        const empiler = reglages().pile && aVenir.length > 1 && !q;
        if (empiler && !etat.pileOuverte) {
          corps += `<span class="section-titre">À venir</span><div class="pile">${vueCarte(aVenir[0])}${aVenir.slice(1).map((c, i) => vueCarteCompacte(c, i + 1)).join('')}</div>
            <button class="pointille" data-action="pile">Déplier les ${aVenir.length} cartes</button>`;
        } else {
          corps += `<span class="section-titre">À venir</span><div class="liste">${aVenir.map(vueCarte).join('')}</div>`;
          if (empiler) corps += `<button class="pointille" data-action="pile">Empiler les cartes</button>`;
        }
      }
      if (echeances.length) corps += `<span class="section-titre">Échéances</span><div class="liste">${echeances.map(vueCarte).join('')}</div>`;
      if (passees.length) {
        // Archives rangées par année (ouvertes automatiquement pendant une recherche)
        const annees = {};
        passees.forEach((c) => { const a = c.d.fait ? Number(c.d.fait.slice(0, 4)) : new Date(c.debut).getFullYear(); (annees[a] = annees[a] || []).push(c); });
        corps += `<span class="section-titre">Archives</span>`;
        Object.keys(annees).sort((a, z) => z - a).forEach((a) => {
          const ouvert = q || etat.anneesOuvertes.includes(a);
          corps += `<button class="annee" data-action="annee" data-annee="${a}" aria-expanded="${!!ouvert}"><b>${a}</b><span>${annees[a].length} carte${annees[a].length > 1 ? 's' : ''}</span>${svg(ouvert ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6', 'currentColor', 18)}</button>`;
          if (ouvert) corps += `<div class="liste">${annees[a].map(vueCarte).join('')}</div>`;
        });
      }
    }
  }
  return `<div class="page">
    <div class="entete"><div class="titres"><span class="surtitre">${esc(mois)}${DEMO ? ' · démo' : ''}</span><h1 class="grand-titre">Mes cartes</h1></div>
      <div class="actions-entete">
        <button class="rond" data-action="actualiser" aria-label="Actualiser">${svg(ICO.actualiser)}</button>
        <button class="rond" data-action="reglages" aria-label="Réglages">${svg(ICO.reglages)}</button>
      </div></div>
    <div id="resultats-wrap">${corps}</div>
  </div>
  ${pret ? `<button class="fab" data-action="scanner">${svg(ICO.scan, '#FFE08A', 22)}Scanner un screen</button>` : ''}`;
}

function vueDetail() {
  const c = etat.cartes.find((x) => x.id === etat.courante);
  if (!c) { etat.vue = 'liste'; return vueListe(); }
  const T = typeDe(c.type);
  const parent = c.parent ? etat.cartes.find((x) => x.id === c.parent) : null;
  const enfants = etat.cartes.filter((x) => x.parent === c.id);
  const d = c.d;
  const lieuTexte = c.lieu || d.adresse;
  const n = joursAvant(new Date(c.debut));
  const infos = [];
  if (!c.journee) infos.push(['Heure', `${hm(new Date(c.debut))} – ${hm(new Date(c.fin))}`]);
  if (d.reference) infos.push(['Référence', d.reference]);
  if (c.type === 'echeance') infos.unshift(['Expire le', fmtJourLong.format(new Date(c.debut))]);
  Object.entries(d.champs).forEach(([k, v]) => infos.push([k, v]));
  const blocs = [];
  let blocRenouvellement = '';

  if (infos.length || lieuTexte || d.telephone || d.notes) {
    blocs.push(`<div class="bloc">
      ${infos.length ? `<div class="infos">${infos.map(([k, v]) => `<div class="info"><span class="k">${esc(k)}</span><span class="v">${esc(v)}</span></div>`).join('')}</div>` : ''}
      ${lieuTexte ? `<div class="ligne-ico">${svg(ICO.lieu, T.couleur)}<div style="display:flex;flex-direction:column">${c.lieu ? `<b>${esc(c.lieu)}</b>` : ''}${d.adresse ? `<span style="color:var(--gris)">${esc(d.adresse)}</span>` : ''}</div></div>` : ''}
      ${d.telephone ? `<div class="ligne-ico">${svg(ICO.tel, T.couleur)}<a href="tel:${esc(d.telephone.replace(/[^\d+]/g, ''))}">${esc(d.telephone)}</a></div>` : ''}
      ${d.notes ? `<div class="ligne-ico note-bloc">${svg(ICO.note, 'currentColor', 18)}<span style="white-space:pre-line">${esc(d.notes)}</span></div>` : ''}
    </div>`);
  }
  if (d.qrcode) {
    blocs.push(`<div class="bloc"><div class="qr"><button class="zone-qr qr-auto" id="zone-qr" data-action="qr-plein" data-texte="${esc(d.qrcode)}" aria-label="Afficher le code en plein écran"></button>
      <span class="aide">Touche le code pour l’afficher en grand</span>
      <span class="code">${esc(d.qrcode.length > 80 ? d.qrcode.slice(0, 80) + '…' : d.qrcode)}</span>
      ${d.qrformat && d.qrformat !== 'qr_code' ? `<span class="aide" style="text-align:center">Le code d’origine était un ${esc(d.qrformat)}. Garde aussi le screen au cas où.</span>` : ''}</div></div>`);
  }
  if (c.type === 'echeance' && !c.parent) {
    const prise = enfants.find((e) => e.d.role === 'prise-rdv');
    const rdv = enfants.find((e) => e.d.role === 'rdv');
    const etape = (num, fait, titre, contenu) => `<div class="etape${fait ? ' faite' : ''}"><span class="num" style="${fait ? `background:${T.couleur};color:#fff` : ''}">${fait ? svg(ICO.coche, '#fff', 14, 3) : num}</span><div class="etape-txt"><b>${titre}</b>${contenu}</div></div>`;
    const sousCarte = (e) => `<button class="sous-carte" style="background:${T.couleur}14" data-action="ouvrir" data-id="${esc(e.id)}"><span class="txt"><b>${esc(e.titre)}</b><small>${esc(quandTexte(e))}</small></span>${svg('M9 6l6 6-6 6', 'currentColor', 18)}</button>`;
    if (c.d.fait) {
      blocRenouvellement = `<div class="bloc fait-bloc"><div class="bloc-titre">${svg(ICO.coche, '#0F7B6C', 20, 2.6)}Fait le ${esc(fmtJourLong.format(dateLocale(c.d.fait)))}</div>
        <p class="aide">Cette échéance est rangée dans les archives et ne t’envoie plus de rappels. Scanne ton nouveau document pour suivre sa prochaine date d’expiration.</p>
        <div class="boutons"><button class="bouton noir" data-action="scanner">${svg(ICO.scan, '#FFE08A', 18)}Scanner le nouveau document</button><button class="bouton" data-action="defaire">Annuler « fait »</button></div></div>`;
    } else
    blocRenouvellement = (`<div class="bloc"><div class="bloc-titre">${svg(ICO.liste, T.couleur, 18)}Renouvellement</div>
      ${etape(1, !!rdv, 'Prendre rendez-vous', rdv ? '<small>Fait : le rendez-vous est pris.</small>'
        : c.d.tache ? (() => {
            const n = joursAvant(dateLocale(c.d.tache.date));
            const etatTache = n > 0 ? `Prévue ${texteDans(n).toLowerCase()}` : n === 0 ? 'C’est aujourd’hui !' : `En retard de ${-n} jour${n < -1 ? 's' : ''}`;
            return `<div class="tache${n <= 0 ? ' urgente' : ''}">${svg(ICO.liste, 'currentColor', 18)}<span class="txt"><b>${esc(c.d.tache.titre)}</b><small>${esc(fmtJourLong.format(dateLocale(c.d.tache.date)))}${c.d.tache.heure ? ` · alerte à ${esc(c.d.tache.heure)}` : ''} · ${etatTache}</small></span></div>
              <div class="boutons"><button class="bouton" data-action="changer-tache">Changer le jour ou l’heure</button><a class="bouton" href="${esc(lienCompte('https://tasks.google.com/'))}" target="_blank" rel="noopener">Google Tasks</a></div>`;
          })()
        : prise ? sousCarte(prise)
        : `<button class="bouton" data-action="creer-prise-rdv">${svg(ICO.plus, 'currentColor', 18)}Créer la tâche</button>`)}
      ${etape(2, !!rdv, 'Rendez-vous', rdv ? sousCarte(rdv) : `<div class="boutons"><button class="bouton noir" data-action="scanner-rdv">${svg(ICO.scan, '#FFE08A', 18)}Scanner la confirmation</button><button class="bouton" data-action="ajouter-rdv">À la main</button></div>`)}
      ${etape(3, !!c.d.fait || joursAvant(new Date(c.debut)) < 0, 'Expiration', `<small>${esc(fmtJourLong.format(new Date(c.debut)))}</small>`)}
      <button class="bouton noir" data-action="fait" style="background:#0F7B6C;border-color:#0F7B6C">${svg(ICO.coche, '#fff', 18, 2.6)}C’est fait : document renouvelé</button>
    </div>`);
  }
  const autresEnfants = c.type === 'echeance' ? enfants.filter((e) => !e.d.role) : enfants;
  if (autresEnfants.length) {
    blocs.push(`<div class="bloc"><div class="bloc-titre">${svg(ICO.ticket, T.couleur, 18)}Réservations<span class="compte">${autresEnfants.length}</span></div>
      ${autresEnfants.map((e) => { const Te = typeDe(e.type); return `<button class="sous-carte" style="background:${Te.couleur}14" data-action="ouvrir" data-id="${esc(e.id)}">
        <span class="ico" style="background:${Te.couleur}">${svg(Te.icone, '#fff')}</span>
        <span class="txt"><b>${esc(e.titre)}</b><small>${esc(quandTexte(e))}</small></span>${e.d.qrcode ? svg(ICO.scan, 'currentColor') : ''}</button>`; }).join('')}</div>`);
  }
  if (d.idees.length) {
    blocs.push(`<div class="bloc"><div class="bloc-titre">${svg(ICO.etoile, '#5B3FC4', 18)}À faire<span class="compte">${d.idees.length}</span></div>
      ${d.idees.map((x, i) => `<div class="item"><span class="pastille" style="background:#5B3FC4;margin-top:6px;width:8px;height:8px"></span><span class="txt">${esc(x)}</span>${boutonRetirer('idees', i)}</div>`).join('')}</div>`);
  }
  if (d.astuces.length) {
    blocs.push(`<div class="bloc jaune"><div class="bloc-titre">${svg(ICO.ampoule, 'currentColor', 18)}Astuces</div>
      ${d.astuces.map((x, i) => `<div class="item"><span class="txt">• ${esc(x)}</span>${boutonRetirer('astuces', i)}</div>`).join('')}</div>`);
  }
  if (d.checklist.length) {
    const faits = d.checklist.filter((x) => x.fait).length;
    blocs.push(`<div class="bloc"><div class="bloc-titre">${svg(ICO.liste, '#0F7B6C', 18)}Check-list<span class="compte" style="color:#0F7B6C">${faits} / ${d.checklist.length}</span></div>
      <div class="progres"><div style="width:${Math.round(faits / d.checklist.length * 100)}%"></div></div>
      <div id="liste-coches">${d.checklist.map((x, i) => `<div class="item" data-i="${i}">${etat.edition ? `<span class="poignee" aria-hidden="true">⠿</span>` : ''}<label class="coche${x.fait ? ' fait' : ''}" style="flex:1"><input type="checkbox" data-action="cocher" data-i="${i}" ${x.fait ? 'checked' : ''} style="accent-color:#0F7B6C"><span>${esc(x.texte)}</span></label>${boutonRetirer('checklist', i)}</div>`).join('')}</div>
      ${etat.edition && d.checklist.length > 1 ? '<span class="aide">Maintiens ⠿ et fais glisser pour changer l’ordre.</span>' : ''}</div>`);
  }
  const sug = c.d.suggestions || {};
  const nbSug = ['astuces', 'checklist', 'idees'].reduce((n, k) => n + (sug[k] || []).length, 0);
  if (nbSug) {
    const groupes = [['checklist', 'À préparer', ICO.liste], ['idees', 'À faire', ICO.etoile], ['astuces', 'Astuces', ICO.ampoule]];
    blocs.unshift(`<div class="bloc suggestions"><div class="bloc-titre">${svg(ICO.etincelle, '#5B3FC4', 18)}Suggestions de Gemini<span class="compte">${nbSug}</span></div>
      <p class="aide">Touche une suggestion pour l’ajouter à ta carte.</p>
      ${groupes.filter(([k]) => (sug[k] || []).length).map(([k, t, ico]) => `<div class="champ"><span class="lab" style="display:flex;gap:6px;align-items:center">${svg(ico, 'currentColor', 16)}${t}</span>
        <div class="puces-wrap">${sug[k].map((x, i) => `<button class="puce" data-action="suggestion" data-liste="${k}" data-i="${i}">+ ${esc(x)}</button>`).join('')}</div></div>`).join('')}
      <div class="boutons"><button class="bouton" data-action="suggestions-toutes">Tout ajouter</button><button class="bouton" data-action="suggestions-ignorer">Ignorer</button></div>
    </div>`);
  }
  const finie = joursAvant(new Date(c.fin)) < 0;
  if (finie && c.type !== 'echeance' && !c.d.suivi) {
    const choix = [[1, '1 mois'], [3, '3 mois'], [6, '6 mois'], [12, '1 an']];
    if (c.d.recurrence && !choix.some(([m]) => m === c.d.recurrence)) choix.push([c.d.recurrence, `${c.d.recurrence} mois`]);
    blocs.unshift(`<div class="bloc" style="border:2px solid ${T.couleur}"><div class="bloc-titre">${svg(ICO.actualiser, T.couleur, 18)}Reprendre rendez-vous ?</div>
      <p class="aide">${c.d.recurrence ? `D’habitude, ça revient tous les ${c.d.recurrence} mois.` : 'Crée la prochaine carte en un tap.'} Tu pourras ajuster la date avant d’enregistrer.</p>
      <div class="puces-wrap">${choix.map(([m, t]) => `<button class="puce${m === c.d.recurrence ? ' active' : ''}" data-action="reprendre" data-mois="${m}">Dans ${t}</button>`).join('')}
      <button class="puce" data-action="reprendre-non">Non merci</button></div></div>`);
  }
  if (c.pieces.length) {
    blocs.push(`<div class="bloc"><div class="bloc-titre">${svg(ICO.image, T.couleur, 18)}Screen d’origine<span class="compte">${c.pieces.length}</span></div>
      ${c.pieces.map((p, i) => `<button class="sous-carte" style="background:${T.couleur}14" data-action="voir-piece" data-i="${i}">
        <span class="ico" style="background:${T.couleur}">${svg(p.mimeType === 'application/pdf' ? ICO.note : ICO.image, '#fff')}</span>
        <span class="txt"><b>${esc(p.title)}</b><small>${p.mimeType === 'application/pdf' ? 'Ouvrir le PDF' : 'Afficher'}</small></span>${svg('M9 6l6 6-6 6', 'currentColor', 18)}</button>`).join('')}</div>`);
  }
  const lienCarte = lieuTexte ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(d.adresse || c.lieu)}` : '';
  blocs.push(`<div class="boutons">
    ${lienCarte ? `<button class="bouton noir" data-action="partir" data-id="${esc(c.id)}">${svg(ICO.itineraire, '#fff', 18)}Partir maintenant</button>` : ''}
    <button class="bouton" data-action="partager">${svg(ICO.partager, 'currentColor', 18)}Partager</button>
    ${joursAvant(new Date(c.debut)) >= 0 && !c.journee && c.type !== 'echeance' && !c.d.role ? `<button class="bouton" data-action="reporter">${svg(ICO.agenda, 'currentColor', 18)}Reporter</button>` : ''}
    ${c.lien ? `<a class="bouton" href="${esc(lienCompte(c.lien))}" target="_blank" rel="noopener">${svg(ICO.agenda, 'currentColor', 18)}Google Agenda</a>` : ''}
  </div>`);
  if (d.historique.length) {
    blocs.push(`<p class="histo"><b>Historique</b><br>${d.historique.slice(-8).reverse().map((h) => `${esc(fmtCourt.format(dateLocale(String(h.date))))} · ${esc(h.action)}`).join('<br>')}</p>`);
  }
  if (blocRenouvellement) blocs.unshift(blocRenouvellement);
  if (c.restauree) blocs.unshift(`<div class="bandeau">${svg(ICO.etincelle, '#B08A00')}<span>Les infos de cette carte avaient été abîmées dans Google Agenda. Elles ont été retrouvées grâce à la copie de sécurité.</span><button class="puce active" data-action="reparer">Réparer</button></div>`);
  if (etat.edition) {
    blocs.unshift(`<div class="bloc" style="border:2px dashed ${T.couleur}">
      <div class="bloc-titre">${svg(ICO.modifier, T.couleur, 18)}Mode édition</div>
      <p class="aide">Ajoute des infos avec les boutons en bas, retire un élément avec sa corbeille, ou modifie les infos principales.</p>
      <button class="bouton" data-action="modifier">${svg(ICO.agenda, 'currentColor', 18)}Modifier titre, date, lieu, rappels…</button>
      <button class="bouton danger" data-action="supprimer">${svg(ICO.poubelle, 'currentColor', 18)}Supprimer la carte</button>
    </div>`);
  }

  return `<header class="tete" style="background:${T.couleur};view-transition-name:${nomTransition(c.id)}">
      ${motif(c.type, 170, c.titre)}
      <div class="ligne-boutons">
        <button class="rond clair" data-action="${parent ? 'ouvrir' : 'liste'}" ${parent ? `data-id="${esc(parent.id)}"` : ''} aria-label="Retour">${svg(ICO.retour, '#fff', 22)}</button>
        ${etat.edition
          ? `<button class="puce" data-action="edition" style="height:44px;border:none;background:#fff;color:#1B1B1F;font-weight:700">${svg(ICO.coche, '#1B1B1F', 18, 2.4)}Terminer</button>`
          : `<button class="rond clair" data-action="edition" aria-label="Passer en mode édition">${svg(ICO.modifier, '#fff')}</button>`}
      </div>
      <span class="type">${esc(T.nom)}${parent ? ` · ${esc(parent.titre)}` : ''}</span>
      <h1>${esc(c.titre)}</h1>
      <span class="quand">${esc(quandTexte(c, true))}</span>
      ${c.d.fait ? `<div class="badges" style="margin-top:8px"><span class="badge jaune">✓ Fait le ${esc(fmtCourt.format(dateLocale(c.d.fait)))}</span></div>` : n >= 0 ? `<div class="badges" style="margin-top:8px"><span class="badge jaune">${esc(texteDans(n))}</span>${c.rappels.map((m) => `<span class="badge">${esc(nomRappel(m))}</span>`).join('')}</div>` : ''}
    </header>
    <div class="page" style="padding-top:18px">${blocs.join('')}</div>
    ${etat.edition ? `<div class="barre-bas">
      <button class="principal" style="background:${T.couleur}" data-action="scanner-ici">${svg(ICO.scan, '#FFE08A')}Scanner pour compléter</button>
      <button class="plus" data-action="ajouter" aria-label="Ajouter une note, une astuce, une tâche ou une idée">${svg(ICO.plus, '#3D2E00', 24, 2.4)}</button>
    </div>` : ''}`;
}
function activerGlisser() {
  const zone = $('#liste-coches');
  if (!zone || !etat.edition || !window.Sortable) return;
  Sortable.create(zone, {
    handle: '.poignee', animation: 150,
    onEnd: (e) => {
      if (e.oldIndex === e.newIndex) return;
      modifierCarte(etat.courante, (b) => { const [x] = b.d.checklist.splice(e.oldIndex, 1); b.d.checklist.splice(e.newIndex, 0, x); }, null);
    }
  });
}
function partagerCarte(c = etat.cartes.find((x) => x.id === etat.courante)) {
  if (!c) return;
  if (!c.d.qrcode) { envoyerPartage(c, false); return; }
  const f = $('#feuille');
  f.innerHTML = `<div style="display:flex;flex-direction:column;gap:14px">
    <h2 style="font-size:20px;font-weight:800">Inclure le code à présenter ?</h2>
    <p class="aide">Avec le code, la personne qui reçoit l’image peut utiliser ton billet. Pratique pour donner une place, mais garde-le pour toi sinon.</p>
    <div class="boutons"><button class="bouton" data-partage="avec">Avec le code</button><button class="bouton noir" data-partage="sans">Sans le code</button></div>
    <button class="bouton" data-ajout="fermer">Annuler</button></div>`;
  f.onclick = (e) => {
    const b = e.target.closest('[data-partage]');
    if (!b) return;
    f.onclick = null; f.close();
    envoyerPartage(c, b.dataset.partage === 'avec');
  };
  f.addEventListener('close', () => { f.onclick = null; }, { once: true });
  if (!f.open) f.showModal();
}
async function envoyerPartage(c, avecCode) {
  const lieu = [c.lieu, c.d.adresse].filter(Boolean).join(', ');
  const lignes = [c.titre, quandTexte(c, true)];
  if (lieu) lignes.push('📍 ' + lieu, 'Itinéraire : https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(c.d.adresse || c.lieu));
  const texte = lignes.join('\n');
  try {
    const blob = await imageDeCarte(c, { avecCode });
    const fichier = new File([blob], `${c.titre.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'carte'}.png`, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [fichier] })) { await navigator.share({ files: [fichier], title: c.titre, text: texte }); return; }
    if (navigator.share) { await navigator.share({ title: c.titre, text: texte }); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fichier.name; a.click();
    try { await navigator.clipboard.writeText(texte); } catch {}
    toast('Image téléchargée et infos copiées.');
  } catch (e) { if (e && e.name !== 'AbortError') toast('Partage impossible : ' + e.message); }
}
// Afficher le screen d'origine directement dans l'app (pas de choix de compte Google)
const cachePieces = new Map();
async function ouvrirPiece(p) {
  if (!p) return;
  const ouvrirDrive = () => window.open(lienCompte(p.fileUrl), '_blank', 'noopener');
  if (!p.fileId) { ouvrirDrive(); return; }
  try {
    let url = cachePieces.get(p.fileId);
    if (!url) {
      etat.chargement = 'Ouverture du document…'; afficher();
      if (!jetonValide()) await connecterGoogle();
      const r = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(p.fileId)}?alt=media`, { headers: { Authorization: 'Bearer ' + jetonGoogle.valeur } });
      if (!r.ok) throw new Error('Drive ' + r.status);
      url = URL.createObjectURL(await r.blob());
      cachePieces.set(p.fileId, url);
      etat.chargement = null; afficher();
    }
    if (p.mimeType === 'application/pdf') {
      // Le PDF s'ouvre avec la visionneuse du téléphone
      const a = document.createElement('a'); a.href = url; a.download = p.title || 'document.pdf'; a.target = '_blank'; a.click();
      return;
    }
    const o = document.createElement('div');
    o.className = 'visionneuse';
    o.innerHTML = `<img src="${url}" alt="${esc(p.title)}"><div class="visionneuse-boutons"><button class="bouton" data-v="drive">Google Drive</button><button class="bouton noir" data-v="fermer">Fermer</button></div>`;
    o.addEventListener('click', (e) => {
      const b = e.target.closest('[data-v]');
      if (!b) return;
      if (b.dataset.v === 'drive') ouvrirDrive();
      o.remove();
    });
    document.body.appendChild(o);
    document.body.classList.add('superpose');
    o.addEventListener('click', () => { if (!document.body.contains(o)) document.body.classList.remove('superpose'); });
  } catch {
    etat.chargement = null; afficher();
    ouvrirDrive();
  }
}
let verrouEcran = null;
async function ouvrirQRPleinEcran(texte, titre) {
  const o = document.createElement('div');
  o.className = 'qr-plein';
  o.innerHTML = `<b>${esc(titre)}</b><div class="zone-qr-grand" data-texte="${esc(texte)}"></div><span class="code">${esc(texte.length > 80 ? texte.slice(0, 80) + '…' : texte)}</span><button class="bouton noir">Fermer</button>`;
  document.body.appendChild(o);
  document.body.classList.add('superpose');
  dessinerQR(o.querySelector('.zone-qr-grand'));
  try { if ('wakeLock' in navigator) verrouEcran = await navigator.wakeLock.request('screen'); } catch { /* pas grave */ }
  try { if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen(); } catch { /* pas grave */ }
  o.addEventListener('click', async () => {
    o.remove();
    document.body.classList.remove('superpose');
    try { if (verrouEcran) await verrouEcran.release(); } catch {}
    verrouEcran = null;
    try { if (document.fullscreenElement) await document.exitFullscreen(); } catch {}
  });
}
function boutonRetirer(liste, i) {
  if (!etat.edition) return '';
  return `<button class="suppr" data-action="retirer" data-liste="${liste}" data-i="${i}" aria-label="Retirer">${svg(ICO.poubelle, 'currentColor', 18)}</button>`;
}
function dessinerQR(zone = $('#zone-qr')) {
  if (!zone || !window.qrcode) return;
  try {
    const q = qrcode(0, 'M');
    q.addData(zone.dataset.texte);
    q.make();
    zone.innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
    const s = zone.querySelector('svg');
    if (s) { s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'Code à présenter'); }
  } catch { zone.textContent = 'Code trop long pour être affiché en QR.'; }
}

function vueAnnulation() {
  const s = etat.scan, b = s.brouillon;
  const trouvees = cartesAnnulables(b);
  const autres = etat.cartes.filter((c) => !trouvees.includes(c) && joursAvant(new Date(c.fin)) >= -1);
  return `<div class="page">
    <div class="entete" style="justify-content:flex-start"><button class="rond" data-action="annuler" aria-label="Fermer">${svg(ICO.fermer)}</button><h1 class="titre-page">Annulation</h1></div>
    ${resumeScan(s)}
    <div class="bandeau alerte-doublon">${svg(ICO.poubelle, '#A3261E')}<span>Ce screen ressemble à une <b>annulation</b>${b.titre ? ` : « ${esc(b.titre)} »` : ''}.</span></div>
    <form class="form" id="form-annulation">
      ${trouvees.length ? `<span class="section-titre">Carte concernée</span>
        ${trouvees.slice(0, 3).map((c, i) => `<label class="choix"><input type="radio" name="carte" value="${esc(c.id)}" ${i === 0 ? 'checked' : ''}><span><b>${esc(c.titre)}</b>${esc(quandTexte(c))}${c.lieu ? ' · ' + esc(c.lieu) : ''}</span></label>`).join('')}`
        : '<p class="aide">Je n’ai pas trouvé la carte correspondante. Choisis-la dans la liste :</p>'}
      <div class="champ"><label for="a-autre">${trouvees.length ? 'Ou une autre carte' : 'Carte à annuler'}</label>
        <select id="a-autre" name="autre"><option value="">—</option>${[...trouvees.slice(3), ...autres].map((c) => `<option value="${esc(c.id)}">${esc(c.titre)} — ${esc(quandTexte(c))}</option>`).join('')}</select></div>
      <button type="submit" class="bouton noir" style="min-height:54px;background:#A3261E;border-color:#A3261E">${svg(ICO.poubelle, '#fff', 18)}Supprimer la carte annulée</button>
      <button type="button" class="bouton" data-action="pas-annulation">Ce n’est pas une annulation</button>
    </form>
  </div>`;
}
function vueRattacher() {
  const s = etat.scan, b = s.brouillon;
  const doublon = s.doublon ? etat.cartes.find((c) => c.id === s.doublon) : null;
  const candidats = [...(doublon ? [doublon] : []), ...cartesCandidates(b).filter((c) => c !== doublon)];
  const autres = etat.cartes.filter((c) => !candidats.includes(c) && (!c.parent || c === doublon) && joursAvant(new Date(c.fin)) >= -30);
  const defaut = (doublon && doublon.id) || etat.cibleScan || (candidats[0] && candidats[0].id) || '';
  const premiere = etat.cartes.find((c) => c.id === defaut);
  return `<div class="page">
    <div class="entete" style="justify-content:flex-start"><button class="rond" data-action="annuler" aria-label="Fermer">${svg(ICO.fermer)}</button><h1 class="titre-page">Nouveau scan</h1></div>
    ${resumeScan(s)}
    ${doublon ? `<div class="bandeau alerte-doublon">${svg(ICO.etincelle, '#B08A00')}<span><b>Déjà dans ton agenda :</b> « ${esc(doublon.titre)} » (${esc(quandTexte(doublon))}) a la même ${b.d.reference && normal(doublon.d.reference) === normal(b.d.reference) ? 'référence' : 'réservation'}.</span></div>` : ''}
    ${!doublon && premiere && candidats.includes(premiere) && !etat.cibleScan ? `<div class="carte" style="background:${typeDe(premiere.type).couleur}">${motif(premiere.type, 120, premiere.titre)}
      <span class="type" style="display:flex;gap:8px;align-items:center;position:relative">${svg(ICO.etincelle, '#FFE08A', 18)}Ça tombe pendant une de tes cartes</span>
      <span class="nom" style="position:relative">${esc(premiere.titre)} · ${esc(quandTexte(premiere))}</span></div>` : ''}
    <form class="form" id="form-rattacher">
      <div class="champ"><label for="r-carte">Carte concernée</label>
        <select id="r-carte" name="carte">
          ${[...candidats, ...autres].map((c) => `<option value="${esc(c.id)}" ${c.id === defaut ? 'selected' : ''}>${esc(c.titre)} — ${esc(quandTexte(c))}</option>`).join('')}
        </select></div>
      <span class="section-titre">Que faire de ce scan ?</span>
      ${doublon ? `<label class="choix"><input type="radio" name="mode" value="maj" checked><span><b>Mettre à jour la carte existante</b>Recommandé : pas de doublon dans ton agenda</span></label>
      <label class="choix"><input type="radio" name="mode" value="ignorer"><span><b>Ne rien faire</b>C’est exactement la même, on oublie ce scan</span></label>
      <label class="choix"><input type="radio" name="mode" value="enfant"><span><b>Ajouter à cette carte</b>Rangé dans « Réservations »</span></label>`
      : `<label class="choix"><input type="radio" name="mode" value="enfant" checked><span><b>Ajouter à cette carte</b>Rangé dans « Réservations », avec son propre rappel</span></label>
      <label class="choix"><input type="radio" name="mode" value="maj"><span><b>Mettre à jour une info</b>Ex. nouvel horaire, changement d’adresse</span></label>`}
      <label class="choix"><input type="radio" name="mode" value="nouvelle"><span><b>Créer une nouvelle carte</b>Événement séparé, sans lien</span></label>
      <button type="submit" class="bouton noir" style="min-height:54px">Continuer → vérifier les infos</button>
    </form>
  </div>`;
}
function resumeScan(s) {
  if (!s) return '';
  const nb = s.brouillon.incertains.length;
  const vignette = s.ics
    ? `<div class="vignette-pdf">${svg(ICO.agenda, 'currentColor', 28)}<b>.ics</b></div>`
    : s.pdf && !s.apercu
    ? `<div class="vignette-pdf">${svg(ICO.note, 'currentColor', 28)}<b>PDF</b></div>`
    : `<img src="${esc(s.apercu)}" alt="Ton screen">`;
  return `<div class="resume-scan">${vignette}
    <div class="txt">${s.rang ? `<span class="surtitre" style="font-size:11px">Screen ${esc(s.rang)}</span>` : ''}<b>${esc(s.brouillon.titre || 'Screen lu')}</b><span>${s.nbInfos} info${s.nbInfos > 1 ? 's' : ''} trouvée${s.nbInfos > 1 ? 's' : ''}${nb ? ` · ${nb} à vérifier` : ''}</span>
    ${s.code ? '<span class="ok">✓ Code détecté</span>' : ''}</div></div>`;
}

const LIBELLES_INCERTAINS = { titre: 'titre', date_debut: 'dateDebut', heure_debut: 'heureDebut', date_fin: 'dateFin', heure_fin: 'heureFin', lieu: 'lieu', adresse: 'adresse', reference: 'reference', telephone: 'telephone', qrcode: 'qrcode', notes: 'notes' };
function vueVerifier() {
  const b = etat.brouillon;
  const inc = new Set(b.incertains.map((k) => LIBELLES_INCERTAINS[k] || k));
  const champ = (cle, label, valeur, type = 'text', extra = '') => `<div class="champ${inc.has(cle) ? ' incertain' : ''}">
      <label for="f-${cle}">${label}</label><input id="f-${cle}" name="${cle}" type="${type}" value="${esc(valeur)}" ${extra}>
      ${inc.has(cle) ? '<span class="alerte">⚠ À vérifier : l’IA n’était pas sûre</span>' : ''}</div>`;
  const parents = etat.cartes.filter((c) => !c.parent && c.id !== b.id);
  const T = typeDe(b.type);
  return `<div class="page">
    <div class="entete" style="justify-content:flex-start"><button class="rond" data-action="annuler" aria-label="Fermer">${svg(ICO.fermer)}</button>
      <h1 class="titre-page">${b.id ? 'Modifier la carte' : 'Vérifier la carte'}</h1></div>
    ${b.id ? '' : resumeScan(etat.scan)}
    ${blocAvertissements(etat.avertissements)}
    <form class="form" id="form-verifier">
      <div class="champ"><span class="lab">Type d’événement</span>
        <div class="puces-wrap">${Object.entries(TYPES).map(([k, t]) => `<button type="button" class="puce puce-type${k === b.type ? ' choisie' : ''}" data-action="type" data-type="${k}" style="${k === b.type ? `background:${t.couleur};border-color:${t.couleur}` : ''}"><span class="pastille" style="background:${k === b.type ? '#fff' : t.couleur}"></span>${esc(t.nom)}</button>`).join('')}</div></div>

      <div class="bloc">
        <span class="surtitre" style="font-size:12px">Dans Google Agenda</span>
        ${champ('titre', 'Titre', b.titre, 'text', 'required')}
        <div class="deux">${champ('dateDebut', 'Date', b.dateDebut, 'date', 'required')}${champ('heureDebut', 'Heure', b.heureDebut, 'time')}</div>
        <div class="deux">${champ('dateFin', 'Date de fin', b.dateFin, 'date')}${champ('heureFin', 'Heure de fin', b.heureFin, 'time')}</div>
        <p class="aide">Sans heure, la carte couvre la journée entière. Pour un voyage, mets la date de retour en « date de fin ».</p>
        ${champ('lieu', 'Lieu', b.lieu)}
        <div class="champ"><span class="lab">Rappels</span><div class="puces-wrap">
          ${RAPPELS.map((r) => `<label class="puce"><input type="checkbox" name="rappel" value="${r.m}" ${b.rappels.includes(r.m) ? 'checked' : ''}>${esc(r.t)}</label>`).join('')}
        </div></div>
        <div class="champ"><label for="f-parent">Fait partie de</label>
          <select id="f-parent" name="parent"><option value="">— Aucune carte (carte principale) —</option>
            ${parents.map((c) => `<option value="${esc(c.id)}" ${c.id === b.parent ? 'selected' : ''}>${esc(c.titre)} — ${esc(quandTexte(c))}</option>`).join('')}
          </select></div>
      </div>

      <div class="bloc">
        <span class="surtitre" style="font-size:12px">Infos de la carte (description)</span>
        ${champ('adresse', 'Adresse', b.d.adresse)}
        <div class="deux">${champ('reference', 'Référence', b.d.reference)}${champ('telephone', 'Téléphone', b.d.telephone, 'tel')}</div>
        ${champ('qrcode', 'Code (QR ou code-barres)', b.d.qrcode)}
        <div class="champ${inc.has('notes') ? ' incertain' : ''}"><label for="f-notes">Notes</label><textarea id="f-notes" name="notes" rows="3">${esc(b.d.notes)}</textarea></div>
        <div class="champ"><label for="f-recurrence">Revient tous les…</label>
          <select id="f-recurrence" name="recurrence">${[[0, 'Ne revient pas'], [1, '1 mois'], [2, '2 mois'], [3, '3 mois'], [6, '6 mois'], [12, '1 an'], [24, '2 ans']].map(([m, t]) => `<option value="${m}" ${Number(b.d.recurrence) === m ? 'selected' : ''}>${t}</option>`).join('')}</select>
          <span class="aide">Après le rendez-vous, l’app te proposera d’en reprendre un.</span></div>
        <div class="champ"><span class="lab">Autres infos</span>
          ${Object.entries(b.d.champs).map(([k, v], i) => `<div class="ligne-champ"><input name="ck${i}" value="${esc(k)}" aria-label="Nom de l’info"><input name="cv${i}" value="${esc(v)}" aria-label="Valeur"><button type="button" class="suppr" data-action="retirer-champ" data-i="${i}" aria-label="Retirer cette info">${svg(ICO.fermer, 'currentColor', 16)}</button></div>`).join('')}
          <button type="button" class="pointille" data-action="ajouter-champ">+ Ajouter une info (porte, siège, tarif…)</button>
        </div>
      </div>

      ${b.type === 'echeance' && !b.id && !b.parent && b.rappelRdv ? `<div class="bloc" style="border:2px solid ${T.couleur}">
        <div class="bloc-titre">${svg(ICO.liste, T.couleur, 18)}Tâche pour prendre rendez-vous</div>
        <label class="coche"><input type="checkbox" name="rdvActif" ${b.rappelRdv.actif ? 'checked' : ''}><span>Ajouter une tâche « prendre rendez-vous » pour le renouvellement</span></label>
        <div class="champ"><label for="f-rdv-titre">Titre de la tâche</label><input id="f-rdv-titre" name="rdvTitre" value="${esc(b.rappelRdv.titre)}"></div>
        <div class="deux">
          <div class="champ"><label for="f-rdv-date">Jour de la tâche</label><input id="f-rdv-date" name="rdvDate" type="date" value="${esc(b.rappelRdv.date)}"></div>
          <div class="champ"><label for="f-rdv-heure">Alerte à</label><input id="f-rdv-heure" name="rdvHeure" type="time" value="${esc(b.rappelRdv.heure || '')}"></div>
        </div>
        <p class="aide">Proposé ${b.rappelRdv.delai} jours avant l’expiration${b.dateDebut ? ` (le ${esc(fmtJourLong.format(dateLocale(b.dateDebut)))})` : ''}. Une <b>tâche</b> est ajoutée à Google Tasks pour ce jour-là (elle reste à faire tant que tu ne l’as pas cochée), avec une <b>alerte à l’heure choisie</b>. Laisse l’heure vide si tu ne veux pas d’alerte. Quand tu auras le rendez-vous, scanne la confirmation depuis la carte de l’échéance.</p>
      </div>` : ''}
      <button type="submit" class="bouton noir" style="min-height:54px;background:${T.couleur};border-color:${T.couleur}">${svg(ICO.coche, '#FFE08A', 20, 2.4)}${etat.avertissements && etat.avertissements.length ? 'Enregistrer quand même' : 'Enregistrer dans l’agenda'}</button>
      ${b.id ? '' : '<button type="button" class="bouton" data-action="scanner">Rescanner</button>'}
    </form>
  </div>`;
}
// ---------- Garde-fou : vérifications avant d'enregistrer (aucun appel Gemini) ----------
const DOC_IDENTITE = /passeport|identite|permis|sejour|visa/;
function bornes(b) {
  if (!b.dateDebut) return null;
  if (!b.heureDebut) {
    const d = dateLocale(b.dateDebut), f = dateLocale(b.dateFin && b.dateFin >= b.dateDebut ? b.dateFin : b.dateDebut);
    f.setDate(f.getDate() + 1);
    return { debut: d, fin: f, journee: true };
  }
  const d = new Date(`${b.dateDebut}T${b.heureDebut}:00`);
  let f = b.heureFin ? new Date(`${b.dateFin || b.dateDebut}T${b.heureFin}:00`) : null;
  if (!f || f <= d) { f = new Date(d); f.setHours(f.getHours() + 1); }
  return { debut: d, fin: f, journee: false };
}
const heureTexte = (d) => `${d.getHours()} h${d.getMinutes() ? ' ' + pad(d.getMinutes()) : ''}`;
function verifierCarte(b) {
  const av = [];
  const bo = bornes(b);
  if (!bo) return av;
  const aujourdhui = ymd(new Date());
  const famille = new Set([b.id, b.parent, ...etat.cartes.filter((c) => b.id && c.parent === b.id).map((c) => c.id)].filter(Boolean));
  // 1. Conflit d'horaires (seulement entre événements à heure précise)
  if (!bo.journee && b.type !== 'echeance') {
    etat.cartes.filter((c) => !famille.has(c.id) && !(b.parent && c.parent === b.parent) && !c.journee && c.type !== 'echeance' && !c.d.role
      && new Date(c.debut) < bo.fin && new Date(c.fin) > bo.debut)
      .slice(0, 2).forEach((c) => av.push({ texte: `Attention, tu as déjà « ${c.titre} » à ${heureTexte(new Date(c.debut))} ce jour-là.` }));
  }
  // 2. Document d'identité qui expire avant (ou pendant) un voyage
  const docs = etat.cartes.filter((c) => c.type === 'echeance' && !c.d.fait && !c.parent && DOC_IDENTITE.test(normal(c.titre)));
  const voyages = b.type === 'voyage' ? [{ titre: b.titre, debut: bo.debut, fin: new Date(bo.fin - 1), moi: true }]
    : b.type === 'echeance' && DOC_IDENTITE.test(normal(b.titre))
      ? etat.cartes.filter((c) => c.type === 'voyage' && !c.parent && joursAvant(new Date(c.fin)) >= 0).map((c) => ({ titre: c.titre, debut: new Date(c.debut), fin: new Date(c.fin) }))
      : [];
  const documents = b.type === 'echeance' && DOC_IDENTITE.test(normal(b.titre)) ? [{ titre: b.titre, expire: bo.debut, carte: null }] : docs.map((c) => ({ titre: c.titre, expire: new Date(c.debut), carte: c }));
  voyages.forEach((v) => documents.forEach((d) => {
    if (d.expire <= v.fin && joursAvant(d.expire) >= -365) {
      const nomDoc = d.titre.replace(/\s*(expire|à refaire|à renouveler)\s*$/i, '');
      const actions = d.carte && !d.carte.d.tache && !etat.cartes.some((e) => e.parent === d.carte.id && e.d.role === 'rdv')
        ? [{ label: 'Créer la tâche « prendre rendez-vous »', action: 'gf-tache', id: d.carte.id }] : [];
      av.push({ texte: `Ton voyage « ${v.titre} » part le ${fmtJourLong.format(v.debut)}, mais « ${nomDoc} » expire le ${fmtJourLong.format(d.expire)}.`, actions });
    }
  }));
  // 3. Info importante manquante
  const t = normal(b.titre);
  if (b.type === 'voyage' && /\b(vol|flight|avion|train|eurostar|tgv|thalys|bus)\b/.test(t) && !b.d.reference) av.push({ texte: 'Aucune référence de réservation trouvée pour ce trajet.' });
  if (b.type === 'sortie' && etat.scan && !b.d.qrcode) {
    const actions = [{ label: 'Rescanner', action: 'gf-rescanner' }];
    if (!reglages().garderScreen) actions.push({ label: 'Garder le screen d’origine', action: 'gf-garder' });
    av.push({ texte: `Le code n’a pas été trouvé${reglages().garderScreen ? ' : le screen d’origine sera gardé dans Drive' : ' : veux-tu rescanner ou garder le screen d’origine'} ?`, actions });
  }
  if (['sante', 'admin', 'travail', 'repas', 'sport'].includes(b.type) && !b.lieu && !b.d.adresse && !/teams|zoom|meet|telephone|visio|en ligne/.test(normal(b.titre + ' ' + b.d.notes))) av.push({ texte: 'Pas de lieu ni d’adresse : l’itinéraire ne sera pas disponible.' });
  // 4. Date ou heure bizarre
  if (b.dateDebut < aujourdhui && !b.id) av.push({ texte: `Cette date est déjà passée (${fmtJourLong.format(dateLocale(b.dateDebut))}). Gemini s’est peut-être trompé d’année.`, actions: [{ label: `Mettre en ${dateLocale(b.dateDebut).getFullYear() + 1}`, action: 'gf-annee' }] });
  if (joursAvant(bo.debut) > 730 && b.type !== 'echeance') av.push({ texte: `C’est dans plus de 2 ans (${fmtJourLong.format(bo.debut)}). La date est-elle juste ?` });
  if (!bo.journee && bo.debut.getHours() < 6 && !['voyage', 'sortie'].includes(b.type)) av.push({ texte: `Un rendez-vous à ${heureTexte(bo.debut)} du matin ? Vérifie l’heure.`, actions: [{ label: `Passer à ${heureTexte(new Date(bo.debut.getTime() + 12 * 3600000))}`, action: 'gf-heure' }] });
  if (bo.debut.getDay() === 0 && ['sante', 'admin', 'travail'].includes(b.type)) av.push({ texte: 'C’est un dimanche : vérifie la date, ces rendez-vous ont rarement lieu le week-end.' });
  return av;
}
function blocAvertissements(av) {
  if (!av || !av.length) return '';
  return `<div class="bloc avertissements" id="avertissements" role="alert">
    <div class="bloc-titre">${svg(ICO.etincelle, 'currentColor', 18)}À vérifier avant d’enregistrer</div>
    ${av.map((a) => `<div class="avert"><span>${esc(a.texte)}</span>${(a.actions || []).length ? `<div class="puces-wrap">${a.actions.map((x) => `<button type="button" class="puce" data-action="${x.action}" ${x.id ? `data-id="${esc(x.id)}"` : ''}>${esc(x.label)}</button>`).join('')}</div>` : ''}</div>`).join('')}
    <p class="aide">Corrige si besoin, puis touche « Enregistrer quand même ».</p>
  </div>`;
}
// Recopie le formulaire dans le brouillon (avant un nouveau rendu ou l'enregistrement)
function lireFormulaire() {
  const f = $('#form-verifier');
  if (!f) return;
  const b = etat.brouillon, v = (n) => (f.elements[n] ? f.elements[n].value.trim() : '');
  b.titre = v('titre'); b.dateDebut = v('dateDebut'); b.heureDebut = v('heureDebut');
  b.dateFin = v('dateFin'); b.heureFin = v('heureFin'); b.lieu = v('lieu'); b.parent = v('parent') || null;
  b.rappels = [...f.querySelectorAll('input[name=rappel]:checked')].map((x) => Number(x.value));
  b.d.adresse = v('adresse'); b.d.reference = v('reference'); b.d.telephone = v('telephone');
  if (v('qrcode') !== b.d.qrcode) { b.d.qrcode = v('qrcode'); b.d.qrformat = ''; }
  b.d.notes = f.elements.notes.value.trim();
  b.d.recurrence = Number(v('recurrence')) || 0;
  if (b.rappelRdv && f.elements.rdvDate) {
    b.rappelRdv.actif = f.elements.rdvActif.checked;
    b.rappelRdv.titre = v('rdvTitre') || b.rappelRdv.titre;
    b.rappelRdv.date = v('rdvDate');
    b.rappelRdv.heure = v('rdvHeure');
  }
  const champs = {};
  Object.keys(b.d.champs).forEach((_, i) => { const k = v('ck' + i); if (k) champs[k] = v('cv' + i); });
  b.d.champs = champs;
}

function vueReglages() {
  const r = reglages();
  const url = location.origin;
  return `<div class="page">
    <div class="entete" style="justify-content:flex-start"><button class="rond" data-action="liste" aria-label="Retour">${svg(ICO.retour)}</button><h1 class="titre-page">Réglages</h1></div>
    <form class="form" id="form-reglages">
      <div class="bloc">
        <div class="bloc-titre">${svg(ICO.agenda, '#2456C9', 18)}Google Agenda</div>
        <div class="champ"><label for="g-id">Identifiant client (Client ID)</label><input id="g-id" name="clientId" value="${esc(r.clientId)}" placeholder="xxxx.apps.googleusercontent.com" autocomplete="off"></div>
        <p class="aide">Dans Google Cloud, l’origine autorisée à indiquer est :<br><b>${esc(url)}</b></p>
        <div class="champ"><label for="g-agenda">Agenda à utiliser</label><input id="g-agenda" name="agenda" value="${esc(r.agenda)}" placeholder="primary"></div>
        <p class="aide">« primary » = ton agenda principal. Tu peux mettre l’identifiant d’un autre agenda.</p>
        <div class="champ"><label for="g-nom">Ton prénom (pour signer les messages)</label><input id="g-nom" name="nom" value="${esc(r.nom || '')}" autocomplete="given-name"></div>
        <div class="champ"><label for="g-heure">Heure des alertes « prendre rendez-vous »</label><input id="g-heure" name="heureAlerte" type="time" value="${esc(r.heureAlerte || '09:00')}"></div>
        <label class="coche"><input type="checkbox" name="couleurs" ${r.couleurs ? 'checked' : ''}><span>Colorer les événements selon leur type</span></label>
        ${r.couleurs && !DEMO ? '<button type="button" class="pointille" data-action="recolorer">Appliquer les couleurs aux cartes existantes</button>' : ''}
        <label class="coche"><input type="checkbox" name="garderScreen" ${r.garderScreen ? 'checked' : ''}><span>Garder le screen d’origine dans Google Drive</span></label>
        <p class="aide">Le screen est rangé dans un dossier « Agenda Cartes » de ton Drive et joint à l’événement. Il faut activer l’API Google Drive dans Google Cloud, puis te reconnecter.</p>
      </div>
      <div class="bloc">
        <div class="bloc-titre">${svg(ICO.etincelle, '#5B3FC4', 18)}Lecture des screens (Gemini)</div>
        <div class="champ"><label for="g-cle">Clé API Gemini</label><input id="g-cle" name="geminiKey" type="password" value="${esc(r.geminiKey)}" autocomplete="off"></div>
        <div class="champ"><label for="g-mod">Modèle</label><input id="g-mod" name="modele" value="${esc(r.modele)}"></div>
        <p class="aide">La clé reste uniquement sur ce téléphone. « ${MODELE_DEFAUT} » est rapide et suffit pour lire les screens.</p>
      </div>
      <div class="bloc">
        <div class="bloc-titre">${svg(ICO.etoile, 'currentColor', 18)}Apparence</div>
        <div class="puces-wrap" role="radiogroup" aria-label="Thème">
          ${[['auto', 'Automatique'], ['clair', 'Clair'], ['sombre', 'Sombre']].map(([v, t]) => `<label class="puce"><input type="radio" name="theme" value="${v}" ${r.theme === v ? 'checked' : ''}>${t}</label>`).join('')}
        </div>
        <p class="aide">« Automatique » suit le réglage de ton téléphone.</p>
        <label class="coche"><input type="checkbox" name="pile" ${r.pile ? 'checked' : ''}><span>Empiler les cartes à venir (style Google Wallet)</span></label>
        <label class="coche"><input type="checkbox" name="teinte" ${r.teinte ? 'checked' : ''}><span>Teinter le fond selon la prochaine carte</span></label>
        <label class="coche"><input type="checkbox" name="compact" ${r.compact ? 'checked' : ''}><span>Mode compact (plus de cartes à l’écran)</span></label>
      </div>
      <div class="bloc">
        <div class="bloc-titre">${svg(ICO.note, 'currentColor', 18)}Sauvegarde</div>
        <p class="aide">Télécharge toutes tes cartes dans un fichier, au cas où. Chaque carte garde aussi une copie de sécurité cachée dans son événement Google Agenda.</p>
        <button type="button" class="bouton" data-action="exporter">Exporter toutes mes cartes</button>
      </div>
      ${blocInstallation(false)}
      <button type="submit" class="bouton noir" style="min-height:54px">Enregistrer les réglages</button>
      ${r.clientId ? '<button type="button" class="bouton" data-action="connecter">Connecter / reconnecter Google</button>' : ''}
    </form>
  </div>`;
}

// ---------- Feuille d'ajout manuel (bouton +) ----------
const MODELES = {
  voyage: ['Passeport / carte d’identité', 'Billets et réservations', 'Chargeur de téléphone', 'Adaptateur prise', 'Assurance voyage', 'Carte bancaire', 'Médicaments', 'Crème solaire', 'Prévenir les voisins'],
  sante: ['Carte d’identité', 'Ordonnance', 'Résultats d’examens', 'Liste des médicaments', 'Questions à poser'],
  sortie: ['Billet', 'Pièce d’identité', 'Batterie du téléphone chargée', 'Monnaie pour le vestiaire'],
  sport: ['Tenue', 'Chaussures', 'Gourde', 'Serviette', 'Cadenas'],
  travail: ['Ordinateur et chargeur', 'Documents', 'Badge', 'Points à aborder'],
  admin: ['Carte d’identité', 'Justificatif de domicile', 'Documents demandés', 'Numéro de dossier'],
  repas: ['Confirmer la réservation', 'Prévenir des allergies'],
  perso: ['Cadeau', 'Confirmer l’heure'],
  echeance: ['Prendre rendez-vous pour le renouvellement', 'Photo d’identité', 'Ancien document', 'Paiement / timbre fiscal', 'Justificatif de domicile'],
  autre: []
};
const AJOUTS = {
  note:      { t: 'Note',             s: 'Ajoutée aux notes de la carte',      ico: ICO.note,    coul: '#7A5A00', action: 'Note ajoutée' },
  astuce:    { t: 'Astuce',           s: 'Un conseil à garder sous la main',   ico: ICO.ampoule, coul: '#B08A00', action: 'Astuce ajoutée' },
  checklist: { t: 'Tâche check-list', s: 'À cocher, ex. « Passeport »',        ico: ICO.liste,   coul: '#0F7B6C', action: 'Tâche ajoutée' },
  idee:      { t: 'Idée à faire',     s: 'Une activité sans horaire précis',   ico: ICO.etoile,  coul: '#5B3FC4', action: 'Idée ajoutée' }
};
// Partir maintenant : ouvre directement Google Maps, avec ses réglages habituels
function ouvrirPartir(c) {
  if (!c) return;
  const dest = encodeURIComponent(c.d.adresse || c.lieu);
  if (!dest) { toast('Pas d’adresse sur cette carte.'); return; }
  vibrer(8);
  window.open(`https://www.google.com/maps/dir/?api=1&destination=${dest}`, '_blank', 'noopener');
}
function ajouterSuggestion(b, liste, x) {
  if (liste === 'checklist') { if (!b.d.checklist.some((c) => c.texte === x)) b.d.checklist.push({ texte: x, fait: false }); }
  else if (!b.d[liste].includes(x)) b.d[liste].push(x);
}
// Prépare la carte suivante d'un rendez-vous récurrent (dentiste dans 6 mois…)
function preparerReprise(c, mois) {
  const d = new Date(c.debut);
  const cible = new Date(d.getFullYear(), d.getMonth() + mois, d.getDate());
  const b = carteVersBrouillon(c);
  Object.assign(b, {
    id: null, parent: null, titre: c.titre, dateDebut: ymd(cible), heureDebut: '', dateFin: '', heureFin: '',
    rappels: [10080, 1440], pieces: [], incertains: ['heure_debut'], origineSuivi: c.id
  });
  b.d = { ...b.d, notes: `Date approximative : prendre rendez-vous${c.d.telephone ? ' au ' + c.d.telephone : ''}.`, idees: [], astuces: [], checklist: [], historique: [], qrcode: '', qrformat: '', reference: '', prix: null, suivi: '', suggestions: {}, recurrence: mois };
  etat.brouillon = b; etat.scan = null; etat.vue = 'verifier';
  afficher(); window.scrollTo(0, 0);
  toast('Ajuste la date si tu as déjà le rendez-vous.');
}
function brouillonVide(parent, type) {
  return {
    id: null, parent, type, titre: '', lieu: '', dateDebut: '', heureDebut: '', dateFin: '', heureFin: '', rappels: [1440], pieces: [], incertains: [],
    d: { adresse: '', reference: '', telephone: '', qrcode: '', qrformat: '', notes: '', idees: [], astuces: [], checklist: [], champs: {}, historique: [], prix: null, devise: 'EUR', recurrence: 0, suivi: '', suggestions: {}, role: '' }
  };
}
function brouillonAlerte(echeance, r) {
  const b = brouillonVide(echeance.id, 'echeance');
  const fin = heureFinParDefaut(r.date, r.heure);
  Object.assign(b, { titre: '⏰ ' + r.titre, dateDebut: r.date, heureDebut: r.heure, dateFin: fin.date, heureFin: fin.heure, rappels: [0] });
  // 15 minutes suffisent : l'événement sert juste à faire sonner l'alerte
  const d = new Date(`${r.date}T${r.heure}:00`); d.setMinutes(d.getMinutes() + 15);
  b.dateFin = ymd(d) === r.date ? '' : ymd(d); b.heureFin = hm(d);
  b.d.role = 'alerte-rdv';
  b.d.notes = `Pense à prendre rendez-vous avant le ${fmtJourLong.format(new Date(echeance.debut))}.`;
  return b;
}
function brouillonPriseRdv(echeance, r) {
  const b = brouillonVide(echeance.id, 'echeance');
  Object.assign(b, { titre: r.titre, dateDebut: r.date, heureDebut: '09:00', heureFin: '09:15', rappels: [0, 1440] });
  b.d.role = 'prise-rdv';
  b.d.notes = `Prendre rendez-vous avant le ${fmtJourLong.format(new Date(echeance.debut))}.${echeance.d.notes ? '\n' + echeance.d.notes : ''}`;
  b.d.historique = [{ date: ymd(new Date()), action: 'Créé avec l’échéance' }];
  return b;
}
// Quand le rendez-vous est obtenu, le rappel « prendre rendez-vous » ne sert plus
async function proposerRetraitRappel(idEcheance) {
  const ech = etat.cartes.find((x) => x.id === idEcheance);
  const rappel = etat.cartes.find((x) => x.parent === idEcheance && x.d.role === 'prise-rdv');
  // (l'alerte à heure fixe est retirée avec la tâche)
  if (ech && ech.d.tache && confirm(`Rendez-vous ajouté. Supprimer la tâche « ${ech.d.tache.titre} »${ech.d.tache.alerteId ? ' et son alerte' : ''}, qui ne servent plus ?`)) {
    try { await retirerTacheEtAlerte(ech.d.tache); await modifierCarte(ech.id, (b) => { b.d.tache = null; }, 'Tâche « prendre rendez-vous » supprimée'); toast('Tâche supprimée'); }
    catch (e) { toast(e.message, 6000); }
  }
  if (rappel && confirm(`Supprimer aussi le rappel « ${rappel.titre} » ?`)) {
    try { await supprimer(rappel.id); } catch (e) { toast(e.message, 6000); }
  }
}
function ouvrirFeuilleTache(e, changer) {
  const def = changer && e.d.tache ? { titre: e.d.tache.titre, date: e.d.tache.date, heure: e.d.tache.heure } : rappelRdvParDefaut({ titre: e.titre, dateDebut: ymd(new Date(e.debut)) }, 60);
  const f = $('#feuille');
  f.innerHTML = `<form id="form-tache" style="display:flex;flex-direction:column;gap:14px">
    <h2 style="font-size:20px;font-weight:800">${changer ? 'Changer la tâche' : 'Tâche pour prendre rendez-vous'}</h2>
    <div class="champ"><label for="t-titre">Titre</label><input id="t-titre" name="titre" value="${esc(def.titre)}" required></div>
    <div class="deux">
      <div class="champ"><label for="t-date">Jour</label><input id="t-date" name="date" type="date" value="${esc(def.date)}" required></div>
      <div class="champ"><label for="t-heure">Alerte à</label><input id="t-heure" name="heure" type="time" value="${esc(def.heure || '')}"></div>
    </div>
    <p class="aide">Tâche dans Google Tasks, et alerte à l’heure choisie dans Google Agenda (laisse l’heure vide pour ne pas avoir d’alerte).</p>
    <div class="boutons"><button type="button" class="bouton" data-ajout="fermer">Annuler</button><button type="submit" class="bouton noir">${changer ? 'Enregistrer' : 'Créer la tâche'}</button></div></form>`;
  f.querySelector('#form-tache').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const titre = ev.target.elements.titre.value.trim(), date = ev.target.elements.date.value, heure = ev.target.elements.heure.value;
    f.close();
    if (!titre || !date) return;
    etat.chargement = 'Mise à jour de la tâche…'; afficher();
    try {
      if (changer && e.d.tache) await retirerTacheEtAlerte(e.d.tache);
      await ajouterTachePriseRdv(etat.cartes.find((x) => x.id === e.id) || e, { titre, date, heure });
      toast('Tâche enregistrée ✓'); vibrer(10);
    } catch (err) { toast(err.message, 7000); }
    etat.chargement = null; afficher();
  });
  if (!f.open) f.showModal();
}
function exporterCartes() {
  const contenu = {
    application: 'Agenda Cartes', exporte_le: new Date().toISOString(), nombre: etat.cartes.length,
    cartes: etat.cartes.map((c) => ({ id: c.id, parent: c.parent, type: c.type, titre: c.titre, lieu: c.lieu, debut: c.debut, fin: c.fin, journee: c.journee, rappels: c.rappels, lien: c.lien, ...c.d }))
  };
  const blob = new Blob([JSON.stringify(contenu, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `agenda-cartes-sauvegarde-${ymd(new Date())}.json`;
  a.click();
  toast(`${etat.cartes.length} cartes exportées ✓`);
}
function messageReport(c) {
  const d0 = new Date(c.debut);
  const heure = `${d0.getHours()} h${d0.getMinutes() ? ' ' + pad(d0.getMinutes()) : ''}`;
  const quand = c.journee ? fmtJourLong.format(d0) : `${fmtJourLong.format(d0)} à ${heure}`;
  const nom = reglages().nom;
  return `Bonjour,\n\nJe dois malheureusement reporter mon rendez-vous du ${quand}${c.d.reference ? ` (réf. ${c.d.reference})` : ''}. Serait-il possible de me proposer une autre date ?\n\nMerci d’avance${nom ? ',\n' + nom : '.'}`;
}
function ouvrirReporter(c) {
  if (!c) return;
  const msg = messageReport(c);
  const tel = (c.d.telephone || '').replace(/[^\d+]/g, '');
  const mail = Object.values(c.d.champs || {}).find((v) => /@/.test(String(v))) || '';
  const sujet = `Report du rendez-vous du ${fmtCourt.format(new Date(c.debut))}`;
  const f = $('#feuille');
  f.innerHTML = `<div style="display:flex;flex-direction:column;gap:14px">
    <h2 style="font-size:20px;font-weight:800">Reporter « ${esc(c.titre)} »</h2>
    <div class="champ"><label for="r-msg">Message (modifiable)</label><textarea id="r-msg" rows="7">${esc(msg)}</textarea></div>
    <div class="feuille-grille">
      ${tel ? `<button class="feuille-choix" data-report="sms" data-tel="${esc(tel)}">${svg(ICO.note, typeDe(c.type).couleur, 22)}SMS<small>${esc(c.d.telephone)}</small></button>
      <a class="feuille-choix" style="text-decoration:none;color:inherit" href="tel:${esc(tel)}" data-ajout="fermer">${svg(ICO.tel, typeDe(c.type).couleur, 22)}Appeler<small>${esc(c.d.telephone)}</small></a>` : ''}
      <button class="feuille-choix" data-report="mail" data-mail="${esc(mail)}" data-sujet="${esc(sujet)}">${svg(ICO.lien, typeDe(c.type).couleur, 22)}E-mail<small>${mail ? esc(mail) : 'Choisis le destinataire'}</small></button>
      <button class="feuille-choix" data-report="copier">${svg(ICO.liste, typeDe(c.type).couleur, 22)}Copier<small>Pour WhatsApp, Messenger…</small></button>
    </div>
    <p class="aide">Quand tu as la nouvelle date, modifie la carte ou scanne la nouvelle confirmation : l’app reconnaîtra la réservation et proposera de la mettre à jour.</p>
    <button class="bouton" data-ajout="fermer">Fermer</button></div>`;
  if (!f.open) f.showModal();
}
// Échéance traitée : on note la date, on coupe ses rappels et on la range dans les archives
async function marquerFait(c) {
  if (!c) return;
  const aujourdhui = ymd(new Date());
  if (!confirm(`Marquer « ${c.titre} » comme fait aujourd’hui (${fmtJourLong.format(new Date())}) ? La carte ira dans les archives et ne t’enverra plus de rappels.`)) return;
  etat.chargement = 'Enregistrement…'; afficher();
  try {
    if (c.d.tache) { try { await retirerTacheEtAlerte(c.d.tache); } catch { /* déjà supprimée */ } }
    await modifierCarte(c.id, (b) => { b.d.fait = aujourdhui; b.d.tache = null; b.rappels = []; }, 'Renouvellement fait');
    toast('Bravo, c’est fait ✓ Rangé dans les archives.');
    vibrer([12, 60, 12]);
    confettis([typeDe(c.type).couleur, '#FFE08A', '#7FD1B9', '#F4A259']);
  } catch (e) { toast(e.message, 6000); }
  etat.chargement = null; afficher();
}
async function recolorerTout() {
  if (DEMO) { toast('Pas en mode démo.'); return; }
  const cartes = etat.cartes.filter((c) => COULEURS_GOOGLE[c.type]);
  if (!confirm(`Appliquer les couleurs à ${cartes.length} carte(s) dans Google Agenda ?`)) return;
  let n = 0;
  for (const c of cartes) {
    etat.chargement = `Couleurs : ${++n} / ${cartes.length}…`; afficher();
    try { await google_('PATCH', `${cheminAgenda()}/${encodeURIComponent(c.id)}`, { colorId: COULEURS_GOOGLE[c.type] }); }
    catch (e) { toast(e.message, 6000); break; }
  }
  etat.chargement = null; afficher(); toast('Couleurs appliquées ✓');
}
function suggestionsChecklist() {
  const c = etat.cartes.find((x) => x.id === etat.courante);
  if (!c) return '';
  const deja = new Set(c.d.checklist.map((x) => x.texte.toLowerCase()));
  const liste = (MODELES[c.type] || []).filter((t) => !deja.has(t.toLowerCase()));
  if (!liste.length) return '';
  return `<div class="champ"><span class="lab">Suggestions ${esc(typeDe(c.type).nom.toLowerCase())} (touche pour ajouter)</span>
    <div class="puces-wrap">${liste.map((t) => `<button type="button" class="puce" data-suggestion="${esc(t)}">+ ${esc(t)}</button>`).join('')}
    <button type="button" class="puce active" data-suggestion="*">Tout ajouter</button></div></div>`;
}
function ouvrirFeuille(etape = null) {
  const f = $('#feuille');
  if (!etape) {
    f.innerHTML = `<div style="display:flex;flex-direction:column;gap:14px">
      <h2 style="font-size:20px;font-weight:800">Ajouter à la carte</h2>
      <div class="feuille-grille">${Object.entries(AJOUTS).map(([k, a]) => `<button class="feuille-choix" data-ajout="${k}">${svg(a.ico, a.coul, 22)}${esc(a.t)}<small>${esc(a.s)}</small></button>`).join('')}</div>
      <button class="bouton" data-ajout="fermer">Annuler</button></div>`;
  } else {
    const a = AJOUTS[etape];
    f.innerHTML = `<form method="dialog" id="form-ajout" style="display:flex;flex-direction:column;gap:14px">
      <h2 style="font-size:20px;font-weight:800;display:flex;gap:10px;align-items:center">${svg(a.ico, a.coul, 22)}${esc(a.t)}</h2>
      <div class="champ"><label for="a-texte">${etape === 'checklist' ? 'Une tâche par ligne' : 'Texte'}</label>
        <textarea id="a-texte" name="texte" rows="4" required></textarea></div>
      ${etat.edition !== null && etape === 'checklist' ? suggestionsChecklist() : ''}
      <div class="boutons"><button type="button" class="bouton" data-ajout="fermer">Annuler</button><button type="submit" class="bouton noir" data-type="${etape}">Ajouter</button></div></form>`;
    setTimeout(() => { const t = $('#a-texte'); if (t) t.focus(); }, 50);
  }
  if (!f.open) f.showModal();
}
$('#feuille').addEventListener('click', (e) => {
  const f = $('#feuille');
  if (e.target === f) { f.close(); return; }
  const sug = e.target.closest('[data-suggestion]');
  if (sug) {
    const zone = $('#a-texte');
    const items = sug.dataset.suggestion === '*' ? [...f.querySelectorAll('[data-suggestion]')].map((b) => b.dataset.suggestion).filter((t) => t !== '*') : [sug.dataset.suggestion];
    items.forEach((t) => { if (!zone.value.split('\n').includes(t)) zone.value = (zone.value.trim() ? zone.value.trim() + '\n' : '') + t; });
    (sug.dataset.suggestion === '*' ? [...f.querySelectorAll('[data-suggestion]')] : [sug]).forEach((b) => b.remove());
    return;
  }
  const rep = e.target.closest('[data-report]');
  if (rep) {
    const msg = $('#r-msg').value;
    if (rep.dataset.report === 'sms') location.href = `sms:${rep.dataset.tel}?body=${encodeURIComponent(msg)}`;
    else if (rep.dataset.report === 'mail') location.href = `mailto:${rep.dataset.mail}?subject=${encodeURIComponent(rep.dataset.sujet)}&body=${encodeURIComponent(msg)}`;
    else { navigator.clipboard.writeText(msg).then(() => toast('Message copié ✓')).catch(() => toast('Copie impossible')); }
    f.close();
    return;
  }
  const btn = e.target.closest('[data-ajout]');
  if (!btn) return;
  if (btn.dataset.ajout === 'fermer') f.close(); else ouvrirFeuille(btn.dataset.ajout);
});
$('#feuille').addEventListener('submit', async (e) => {
  if (e.target.id !== 'form-ajout') return;
  e.preventDefault();
  const form = e.target, type = form.querySelector('[data-type]').dataset.type;
  const texte = form.elements.texte.value.trim();
  $('#feuille').close();
  if (!texte) return;
  const lignes = texte.split('\n').map((x) => x.trim()).filter(Boolean);
  await modifierCarte(etat.courante, (b) => {
    if (type === 'note') b.d.notes = b.d.notes ? `${b.d.notes}\n${texte}` : texte;
    if (type === 'astuce') b.d.astuces.push(...lignes);
    if (type === 'idee') b.d.idees.push(...lignes);
    if (type === 'checklist') b.d.checklist.push(...lignes.map((t) => ({ texte: t, fait: false })));
  }, AJOUTS[type].action);
  toast('Ajouté ✓');
});

// ---------- Actions ----------
function lancerScan(cible = null) {
  etat.cibleScan = cible;
  const input = $('#fichier');
  input.value = '';
  input.click();
}
$('#fichier').addEventListener('change', (e) => { lancerFile([...e.target.files]); });
const estIcs = (f) => f && (f.type === 'text/calendar' || /\.ics$/i.test(f.name || ''));
async function typeReel(f) {
  if (f.type && f.type !== 'application/octet-stream') return f;
  const nom = f.name || '';
  let type = /\.pdf$/i.test(nom) ? 'application/pdf' : /\.ics$/i.test(nom) ? 'text/calendar' : /\.(jpe?g)$/i.test(nom) ? 'image/jpeg' : /\.png$/i.test(nom) ? 'image/png' : /\.webp$/i.test(nom) ? 'image/webp' : '';
  if (!type) {
    const o = new Uint8Array(await f.slice(0, 12).arrayBuffer());
    const debut = String.fromCharCode(...o);
    if (debut.startsWith('%PDF')) type = 'application/pdf';
    else if (o[0] === 0x89 && debut.slice(1, 4) === 'PNG') type = 'image/png';
    else if (o[0] === 0xFF && o[1] === 0xD8) type = 'image/jpeg';
    else if (debut.startsWith('RIFF') && debut.slice(8, 12) === 'WEBP') type = 'image/webp';
    else if (debut.startsWith('GIF8')) type = 'image/gif';
    else if (debut.startsWith('BEGIN:VCAL')) type = 'text/calendar';
  }
  return type ? new File([f], nom || 'fichier', { type }) : f;
}
async function lancerFile(fichiers) {
  const liste = [];
  for (let f of fichiers) {
    if (!f) continue;
    f = await typeReel(f);
    if (estIcs(f)) {
      try { lireIcs(await f.text()).forEach((b) => liste.push({ ics: b })); }
      catch { toast('Ce fichier d’invitation est illisible.'); }
    } else if (f.type.startsWith('image/') || f.type === 'application/pdf') liste.push(f);
  }
  if (!liste.length) { toast('Aucun événement trouvé dans ce fichier.'); return; }
  etat.file = liste; etat.fileTotal = liste.length;
  suivantDansFile();
}
// Lecture d'un fichier d'invitation (.ics), sans appel à Gemini
function lireIcs(texte) {
  const lignes = texte.replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '').split(/\r?\n/);
  const evs = []; let cur = null;
  const val = (v) => v.replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1').trim();
  for (const l of lignes) {
    if (l === 'BEGIN:VEVENT') cur = {};
    else if (l === 'END:VEVENT') { if (cur) evs.push(cur); cur = null; }
    else if (cur) {
      const i = l.indexOf(':'); if (i < 0) continue;
      const [nom, ...params] = l.slice(0, i).split(';');
      cur[nom.toUpperCase()] = { v: l.slice(i + 1), p: params.join(';') };
    }
  }
  const date = (o) => {
    if (!o) return null;
    const m = o.v.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?/);
    if (!m) return null;
    if (!m[4]) return { date: `${m[1]}-${m[2]}-${m[3]}`, heure: '' };
    const d = m[7] ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5])) : new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
    return { date: ymd(d), heure: hm(d) };
  };
  return evs.map((e) => {
    const titre = e.SUMMARY ? val(e.SUMMARY.v) : 'Invitation';
    const deb = date(e.DTSTART), fin = date(e.DTEND);
    const desc = e.DESCRIPTION ? val(e.DESCRIPTION.v) : '';
    const lieu = e.LOCATION ? val(e.LOCATION.v) : '';
    const type = deviner(titre + ' ' + desc + ' ' + lieu);
    const b = brouillonVide(null, type);
    Object.assign(b, {
      titre, lieu: lieu.split(',')[0] || '', dateDebut: deb ? deb.date : '', heureDebut: deb ? deb.heure : '',
      dateFin: fin && deb && !deb.heure ? (ajouterJours(fin.date, -1) !== deb.date ? ajouterJours(fin.date, -1) : '') : (fin && fin.date !== (deb && deb.date) ? fin.date : ''),
      heureFin: fin ? fin.heure : '', rappels: [...typeDe(type).rappels], incertains: deb ? [] : ['date_debut']
    });
    b.d.adresse = lieu.includes(',') ? lieu : '';
    b.d.notes = desc.slice(0, 600);
    b.d.uid = e.UID ? val(e.UID.v) : '';
    if (e.URL) b.d.champs.Lien = val(e.URL.v);
    return b;
  });
}
function deviner(t) {
  t = normal(t);
  if (/restaurant|resto|table|brunch|diner|dejeuner/.test(t)) return 'repas';
  if (/concert|theatre|cinema|spectacle|festival|billet|expo|musee|match/.test(t)) return 'sortie';
  if (/vol|flight|train|hotel|airbnb|booking|gare|aeroport/.test(t)) return 'voyage';
  if (/medecin|dentiste|kine|docteur|hopital|clinique|sante|analyse/.test(t)) return 'sante';
  if (/reunion|meeting|teams|zoom|entretien|travail/.test(t)) return 'travail';
  if (/sport|salle|piscine|fitness|yoga|foot|tennis/.test(t)) return 'sport';
  if (/commune|administration|banque|notaire|impot|mutuelle/.test(t)) return 'admin';
  return 'autre';
}

app.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  if (Date.now() - dernierGeste < 450) { e.preventDefault(); return; }
  const a = el.dataset.action;
  if (a === 'cocher') return; // géré par "change"
  if (a === 'ouvrir') { naviguer(() => { if (etat.vue === 'liste') etat.scrollListe = window.scrollY; etat.courante = el.dataset.id; etat.vue = 'detail'; etat.edition = false; }, () => window.scrollTo(0, 0)); }
  else if (a === 'qr-plein') { const c = etat.cartes.find((x) => x.id === etat.courante); ouvrirQRPleinEcran(el.dataset.texte, el.dataset.titre || (c ? c.titre : '')); }
  else if (a === 'partir') { ouvrirPartir(etat.cartes.find((x) => x.id === (el.dataset.id || etat.courante))); }
  else if (a === 'affichage') { etat.affichage = el.dataset.mode; if (el.dataset.mode === 'mois' && !etat.jourChoisi) etat.jourChoisi = ymd(new Date()); afficher(); }
  else if (a === 'mois') { const m = etat.mois; etat.mois = new Date(m.getFullYear(), m.getMonth() + Number(el.dataset.sens), 1); afficher(); }
  else if (a === 'jour') { etat.jourChoisi = el.dataset.jour; afficher(); }
  else if (a === 'annee') { const y = el.dataset.annee; etat.anneesOuvertes = etat.anneesOuvertes.includes(y) ? etat.anneesOuvertes.filter((x) => x !== y) : [...etat.anneesOuvertes, y]; afficher(); }
  else if (a === 'recolorer') { await recolorerTout(); }
  else if (a === 'pile') { etat.pileOuverte = !etat.pileOuverte; afficher(); }
  else if (a === 'suggestion') {
    const liste = el.dataset.liste, i = Number(el.dataset.i);
    await modifierCarte(etat.courante, (b) => {
      const x = b.d.suggestions[liste][i];
      ajouterSuggestion(b, liste, x);
      b.d.suggestions[liste].splice(i, 1);
      if (!b.d.suggestions[liste].length) delete b.d.suggestions[liste];
    }, 'Suggestion ajoutée');
    vibrer(10);
  }
  else if (a === 'suggestions-toutes') {
    await modifierCarte(etat.courante, (b) => {
      Object.entries(b.d.suggestions).forEach(([liste, xs]) => xs.forEach((x) => ajouterSuggestion(b, liste, x)));
      b.d.suggestions = {};
    }, 'Suggestions ajoutées');
  }
  else if (a === 'suggestions-ignorer') { await modifierCarte(etat.courante, (b) => { b.d.suggestions = {}; }, null); }
  else if (a === 'reprendre') { preparerReprise(etat.cartes.find((x) => x.id === etat.courante), Number(el.dataset.mois)); }
  else if (a === 'reprendre-non') { await modifierCarte(etat.courante, (b) => { b.d.suivi = 'non'; }, null); }

  else if (a === 'partager') { partagerCarte(); }
  else if (a === 'fait') { await marquerFait(etat.cartes.find((x) => x.id === etat.courante)); }
  else if (a === 'defaire') {
    await modifierCarte(etat.courante, (b) => { b.d.fait = ''; b.rappels = [...typeDe('echeance').rappels]; }, 'Remise dans les échéances');
    toast('Échéance remise en cours');
  }
  else if (a.startsWith('gf-')) {
    lireFormulaire();
    const b = etat.brouillon;
    if (a === 'gf-annee') { const plus1 = (x) => (x ? ajouterJours(x, 0).replace(/^\d{4}/, (y) => String(Number(y) + 1)) : x); b.dateDebut = plus1(b.dateDebut); b.dateFin = plus1(b.dateFin); }
    else if (a === 'gf-heure') {
      const plus12 = (h) => { if (!h) return h; const [hh, mm] = h.split(':').map(Number); return `${pad((hh + 12) % 24)}:${pad(mm)}`; };
      b.heureDebut = plus12(b.heureDebut); b.heureFin = plus12(b.heureFin);
    }
    else if (a === 'gf-tache') { const e = etat.cartes.find((x) => x.id === el.dataset.id); if (e) ouvrirFeuilleTache(e, false); return; }
    else if (a === 'gf-rescanner') { lancerScan(etat.cibleScan); return; }
    else if (a === 'gf-garder') {
      stock.ecrire('reglages', { ...reglages(), garderScreen: true });
      try { if (!DEMO) await connecterGoogle(); toast('Le screen d’origine sera gardé dans Google Drive ✓'); }
      catch (err) { toast(err.message, 6000); }
    }
    etat.avertissements = verifierCarte(b);
    afficher();
  }
  else if (a === 'voir-piece') { const c = etat.cartes.find((x) => x.id === etat.courante); if (c) ouvrirPiece(c.pieces[Number(el.dataset.i)]); }
  else if (a === 'pas-annulation') { etat.scan.annulation = false; orienterScan(etat.scan.brouillon); afficher(); window.scrollTo(0, 0); }
  else if (a === 'reparer') { await modifierCarte(etat.courante, () => {}, 'Réparée depuis la copie de sécurité'); toast('Carte réparée ✓'); }
  else if (a === 'reporter') { ouvrirReporter(etat.cartes.find((x) => x.id === etat.courante)); }
  else if (a === 'exporter') { exporterCartes(); }
  else if (a === 'retourner') { const f = el.closest('.jourj-flip'); if (f) { f.classList.toggle('retournee'); vibrer(8); const r = f.classList.contains('retournee'); f.querySelector('.arriere').setAttribute('aria-hidden', String(!r)); f.querySelector('.face:not(.arriere)').setAttribute('aria-hidden', String(r)); } }
  else if (a === 'edition') { etat.edition = !etat.edition; afficher(); }
  else if (a === 'installer') { if (invitationInstall) { invitationInstall.prompt(); const r = await invitationInstall.userChoice; if (r.outcome === 'accepted') invitationInstall = null; afficher(); } }
  else if (a === 'liste') { const depuis = etat.vue; naviguer(() => { etat.vue = 'liste'; }, () => { if (depuis === 'detail') window.scrollTo(0, etat.scrollListe || 0); }); }
  else if (a === 'reglages') { etat.vue = 'reglages'; afficher(); }
  else if (a === 'filtre') { etat.filtre = el.dataset.type; afficher(); }
  else if (a === 'voirPasses') { etat.voirPasses = !etat.voirPasses; afficher(); }
  else if (a === 'scanner') { lancerScan(null); }
  else if (a === 'scanner-ici') { lancerScan(etat.courante); }
  else if (a === 'scanner-rdv') { etat.roleScan = 'rdv'; lancerScan(etat.courante); }
  else if (a === 'ajouter-rdv') {
    const e = etat.cartes.find((x) => x.id === etat.courante);
    const b = brouillonVide(e.id, 'admin');
    b.titre = 'Rendez-vous : ' + e.titre.replace(/\s*(expire|à refaire|à renouveler)\s*$/i, '');
    b.rappels = [1440, 60]; b.d.role = 'rdv'; b.incertains = ['date_debut', 'heure_debut'];
    b.d.checklist = (MODELES.echeance || []).slice(1).map((t) => ({ texte: t, fait: false }));
    etat.brouillon = b; etat.scan = null; etat.vue = 'verifier'; afficher(); window.scrollTo(0, 0);
  }
  else if (a === 'creer-prise-rdv' || a === 'changer-tache') {
    const e = etat.cartes.find((x) => x.id === etat.courante);
    ouvrirFeuilleTache(e, a === 'changer-tache');
  }
  else if (a === 'ajouter') { ouvrirFeuille(); }
  else if (a === 'actualiser') { await actualiserListe(); }
  else if (a === 'connecter') {
    try { await connecterGoogle(); etat.chargement = 'Chargement de tes cartes…'; afficher(); await charger(true); toast('Google Agenda connecté ✓'); }
    catch (err) { toast(err.message, 6000); }
    etat.chargement = null; afficher();
  }
  else if (a === 'annuler' && etat.file.length && confirm('Passer ce screen et lire le suivant ?')) { etat.brouillon = null; etat.scan = null; suivantDansFile(); }
  else if (a === 'annuler') { etat.roleScan = null; etat.file = []; etat.fileTotal = 0; etat.vue = etat.cibleScan ? 'detail' : (etat.brouillon && etat.brouillon.id ? 'detail' : 'liste'); etat.brouillon = null; etat.scan = null; etat.cibleScan = null; afficher(); }
  else if (a === 'modifier') { etat.brouillon = carteVersBrouillon(etat.cartes.find((x) => x.id === etat.courante)); etat.scan = null; etat.vue = 'verifier'; afficher(); window.scrollTo(0, 0); }
  else if (a === 'type') { lireFormulaire(); const b = etat.brouillon; if (el.dataset.type === 'echeance' && !b.rappelRdv && !b.id) { b.type = 'echeance'; b.rappelRdv = rappelRdvParDefaut(b); } const ancien = typeDe(b.type).rappels.join(); b.type = el.dataset.type; if (b.rappels.join() === ancien && !b.id) b.rappels = [...typeDe(b.type).rappels]; afficher(); }
  else if (a === 'ajouter-champ') { lireFormulaire(); let k = 'Info', n = 1; while (k in etat.brouillon.d.champs) k = 'Info ' + (++n); etat.brouillon.d.champs[k] = ''; afficher(); }
  else if (a === 'retirer-champ') { lireFormulaire(); const cles = Object.keys(etat.brouillon.d.champs); delete etat.brouillon.d.champs[cles[Number(el.dataset.i)]]; afficher(); }
  else if (a === 'retirer') {
    const liste = el.dataset.liste, i = Number(el.dataset.i);
    await modifierCarte(etat.courante, (b) => { b.d[liste].splice(i, 1); }, null);
  }
  else if (a === 'supprimer') {
    const c = etat.cartes.find((x) => x.id === etat.courante);
    const enfants = etat.cartes.filter((x) => x.parent === c.id);
    if (!confirm(`Supprimer « ${c.titre} » de ton agenda ? Cette action est définitive.`)) return;
    const avecEnfants = enfants.length && confirm(`Supprimer aussi les ${enfants.length} réservation(s) liée(s) ?`);
    etat.chargement = 'Suppression…'; afficher();
    try {
      if (avecEnfants) for (const x of enfants) await supprimer(x.id);
      if (c.d.tache) { try { await retirerTacheEtAlerte(c.d.tache); } catch { /* la tâche a peut-être déjà été supprimée */ } }
      await supprimer(c.id);
      etat.vue = c.parent ? 'detail' : 'liste'; etat.courante = c.parent; toast('Carte supprimée');
    } catch (err) { toast(err.message, 6000); }
    etat.chargement = null; afficher();
  }
});
app.addEventListener('input', (e) => {
  if (e.target.id !== 'recherche') return;
  etat.recherche = e.target.value;
  const pos = e.target.selectionStart;
  afficher();
  const champ = $('#recherche');
  if (champ) { champ.focus(); try { champ.setSelectionRange(pos, pos); } catch {} }
});
app.addEventListener('change', (e) => {
  const el = e.target;
  if (['pile', 'teinte', 'compact'].includes(el.name) && el.closest('#form-reglages')) {
    stock.ecrire('reglages', { ...reglages(), [el.name]: el.checked });
    appliquerTheme();
    return;
  }
  if (el.name === 'theme') {
    stock.ecrire('reglages', { ...reglages(), theme: el.value });
    appliquerTheme();
    toast('Thème : ' + el.parentElement.textContent.trim());
    return;
  }
  if (el.dataset.action === 'cocher') {
    const i = Number(el.dataset.i);
    vibrer(10);
    const c = etat.cartes.find((x) => x.id === etat.courante);
    if (c && el.checked && c.d.checklist.length > 1 && c.d.checklist.every((x, k) => k === i || x.fait)) {
      setTimeout(() => confettis([typeDe(c.type).couleur, '#FFE08A', '#F4A259', '#7FD1B9']), 120);
    }
    modifierCarte(etat.courante, (b) => { b.d.checklist[i].fait = el.checked; }, null);
  }
});
app.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target;
  if (f.id === 'form-reglages') {
    const r = reglages();
    ['clientId', 'agenda', 'geminiKey', 'modele'].forEach((k) => { r[k] = f.elements[k].value.trim(); });
    if (!r.agenda) r.agenda = 'primary';
    if (!r.modele) r.modele = MODELE_DEFAUT;
    r.theme = (f.querySelector('input[name=theme]:checked') || {}).value || 'auto';
    r.couleurs = f.elements.couleurs.checked;
    r.heureAlerte = f.elements.heureAlerte.value || '09:00';
    r.nom = f.elements.nom.value.trim();
    r.pile = f.elements.pile.checked;
    r.teinte = f.elements.teinte.checked;
    r.compact = f.elements.compact.checked;
    const avantDrive = r.garderScreen;
    r.garderScreen = f.elements.garderScreen.checked;
    if (r.garderScreen && !avantDrive) etat.besoinConnexion = true;
    stock.ecrire('reglages', r);
    appliquerTheme();
    toast('Réglages enregistrés ✓');
    etat.vue = 'liste'; afficher();
  }
  else if (f.id === 'form-annulation') {
    const id = f.elements.autre.value || (f.querySelector('input[name=carte]:checked') || {}).value;
    const c = etat.cartes.find((x) => x.id === id);
    if (!c) { toast('Choisis la carte à supprimer.'); return; }
    if (!confirm(`Supprimer « ${c.titre} » (${quandTexte(c)}) de ton agenda ?`)) return;
    etat.chargement = 'Suppression…'; afficher();
    try {
      for (const x of etat.cartes.filter((e) => e.parent === c.id)) await supprimer(x.id);
      if (c.d.tache) { try { await retirerTacheEtAlerte(c.d.tache); } catch {} }
      await supprimer(c.id);
      toast('Carte annulée et supprimée ✓'); vibrer([12, 60, 12]);
    } catch (err) { toast(err.message, 6000); }
    etat.chargement = null; etat.scan = null;
    if (etat.file.length) { afficher(); suivantDansFile(); return; }
    etat.vue = 'liste'; etat.cibleScan = null; etat.fileTotal = 0; afficher();
  }
  else if (f.id === 'form-rattacher') {
    const carte = etat.cartes.find((c) => c.id === f.elements.carte.value);
    const mode = f.elements.mode.value;
    const scan = etat.scan.brouillon;
    if (mode === 'ignorer') {
      etat.scan = null; toast('Scan ignoré : la carte existe déjà.');
      if (etat.file.length) { suivantDansFile(); return; }
      etat.courante = carte.id; etat.vue = 'detail'; etat.cibleScan = null; etat.fileTotal = 0; afficher(); return;
    }
    if (mode === 'nouvelle' || !carte) { etat.brouillon = scan; }
    else if (mode === 'enfant') {
      scan.parent = carte.id;
      if (etat.roleScan) { scan.d.role = etat.roleScan; if (scan.type === 'echeance') scan.type = 'admin'; delete scan.rappelRdv; }
      etat.brouillon = scan;
    }
    else {
      // Mise à jour : on garde la carte et on remplace par les infos nouvelles trouvées
      const b = carteVersBrouillon(carte);
      ['titre', 'lieu', 'dateDebut', 'heureDebut', 'dateFin', 'heureFin'].forEach((k) => { if (scan[k] && k !== 'titre') b[k] = scan[k]; });
      ['adresse', 'reference', 'telephone', 'qrcode', 'qrformat', 'uid'].forEach((k) => { if (scan.d[k]) b.d[k] = scan.d[k]; });
      if (scan.titre && trouverDoublon(scan) === carte) b.titre = b.titre || scan.titre;
      if (scan.d.notes && !b.d.notes.includes(scan.d.notes)) b.d.notes = b.d.notes ? `${b.d.notes}\n${scan.d.notes}` : scan.d.notes;
      Object.assign(b.d.champs, scan.d.champs);
      b.incertains = scan.incertains;
      b.nouvellePiece = scan.nouvellePiece;
      b.majParScan = true;
      etat.brouillon = b;
    }
    etat.vue = 'verifier'; afficher(); window.scrollTo(0, 0);
  }
  else if (f.id === 'form-verifier') {
    lireFormulaire();
    const b = etat.brouillon;
    if (!b.titre || !b.dateDebut) { toast('Il faut au moins un titre et une date.'); return; }
    if (!b.avertissementsVus) {
      const av = verifierCarte(b);
      b.avertissementsVus = true;
      if (av.length) {
        etat.avertissements = av; vibrer([10, 40, 10]); afficher();
        const z = $('#avertissements'); if (z) z.scrollIntoView({ block: 'center', behavior: mouvementReduit() ? 'auto' : 'smooth' });
        return;
      }
    }
    etat.avertissements = null;
    trace(b, b.id ? (b.majParScan ? 'Mis à jour par scan' : 'Modifiée') : (etat.scan ? 'Créée par scan' : 'Créée'));
    etat.chargement = 'Enregistrement dans Google Agenda…'; afficher();
    try {
      const c = await sauver(b);
      if (!b.id) etat.nouvelle = c.parent || c.id;
      if (b.origineSuivi) await modifierCarte(b.origineSuivi, (o) => { o.d.suivi = c.id; }, 'Rendez-vous suivant créé');
      if (b.type === 'echeance' && !b.id && !b.parent && b.rappelRdv && b.rappelRdv.actif && b.rappelRdv.date) {
        try { await ajouterTachePriseRdv(c, b.rappelRdv); toast('Échéance et tâche « prendre rendez-vous » créées ✓'); }
        catch (err) { toast('La tâche n’a pas pu être créée : ' + err.message, 7000); }
      }
      if (b.d.role === 'rdv' && b.parent) await proposerRetraitRappel(b.parent);
      etat.courante = c.id; etat.vue = 'detail'; etat.brouillon = null; etat.scan = null;
      toast('Enregistré dans ton agenda ✓');
      vibrer([12, 60, 12]);
      if (etat.file.length) {
        // Les screens suivants se rattachent par défaut à la carte principale qu'on vient de créer
        if (!etat.cibleScan) etat.cibleScan = c.parent || c.id;
        etat.chargement = null; afficher(); suivantDansFile(); return;
      }
      etat.cibleScan = null; etat.fileTotal = 0; etat.roleScan = null;
    } catch (err) { toast(err.message, 7000); }
    etat.chargement = null; afficher(); window.scrollTo(0, 0);
  }
});
window.addEventListener('popstate', () => { if (etat.vue !== 'liste') { etat.vue = 'liste'; afficher(); } });

// ---------- Données de démonstration (adresse ?demo) ----------
function donneesDemo() {
  const j = (n) => ajouterJours(ymd(new Date()), n);
  const ev = (o) => versCarte({ ...construireEvenement({ rappels: [1440, 60], dateFin: '', heureFin: '', lieu: '', parent: null, ...o, d: { adresse: '', reference: '', telephone: '', qrcode: '', qrformat: '', notes: '', idees: [], astuces: [], checklist: [], champs: {}, historique: [{ date: j(-2), action: 'Créée par scan' }], ...o.d } }), id: o.id, htmlLink: 'https://calendar.google.com' });
  return [
    ev({ id: 'd1', type: 'sante', titre: 'Dentiste', dateDebut: j(4), heureDebut: '14:30', heureFin: '15:00', lieu: 'Cabinet dentaire', d: { adresse: '[Rue et numéro], [Ville]', notes: 'Apporter la carte d’identité.' } }),
    ev({ id: 'd2', type: 'sortie', titre: 'Soirée jazz', dateDebut: j(22), heureDebut: '20:00', heureFin: '23:00', lieu: '[Nom de la salle]', d: { qrcode: 'TICKET-2027-AB12CD', champs: { Portes: '19:00', Bloc: 'B' }, suggestions: { checklist: ['Billet sur le téléphone', 'Bouchons d’oreilles'], idees: ['Bar à cocktails avant le concert'], astuces: ['Les portes ouvrent 1 h avant : viens tôt pour une bonne place'] } } }),
    ev({ id: 'd3', type: 'voyage', titre: 'Vacances', dateDebut: j(40), dateFin: j(47), heureDebut: '', rappels: [10080, 1440], d: { idees: ['Coucher de soleil au point de vue'], astuces: ['Acheter la carte de transport à l’aéroport'], checklist: [{ texte: 'Passeport', fait: true }, { texte: 'Adaptateur prise', fait: false }, { texte: 'Crème solaire', fait: false }] } }),
    ev({ id: 'd4', type: 'voyage', parent: 'd3', titre: 'Vol aller', dateDebut: j(40), heureDebut: '07:40', heureFin: '10:05', d: { qrcode: 'M1DUPONT/PIERRE EABC123', reference: 'ABC123' } }),
    ev({ id: 'd6', type: 'sortie', titre: 'Cinéma', dateDebut: j(0), heureDebut: '21:00', heureFin: '23:15', lieu: '[Nom du cinéma]', d: { adresse: '[Adresse du cinéma]', qrcode: 'CINE-SALLE4-RANG-F12', champs: { Salle: '4', Siège: 'F12' } } }),
    ev({ id: 'd7', type: 'sante', titre: 'Kiné', dateDebut: j(-400), heureDebut: '09:00', lieu: '[Cabinet]' }),
    ev({ id: 'd8', type: 'echeance', titre: 'Carte d’identité expire', dateDebut: j(40), heureDebut: '', rappels: [40320, 10080], d: { notes: 'Renouvellement à la commune, sur rendez-vous.', tache: { id: 'tache-demo-1', titre: 'Prendre rendez-vous : Carte d’identité', date: j(-3), heure: '11:00' } } }),
    ev({ id: 'd9', type: 'sante', titre: 'Dentiste (contrôle)', dateDebut: j(-12), heureDebut: '10:00', lieu: 'Cabinet dentaire', d: { recurrence: 6, telephone: '[Téléphone du cabinet]' } }),
    ev({ id: 'd5', type: 'repas', titre: 'Resto entre amis', dateDebut: j(-6), heureDebut: '19:30', lieu: '[Restaurant]' })
  ].sort((a, z) => a.debut.localeCompare(z.debut));
}

// ---------- Effets : transitions, gestes, vibrations, confettis… ----------
const nomTransition = (id) => 'c-' + String(id).replace(/[^a-zA-Z0-9_-]/g, '');
const mouvementReduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function naviguer(changer, apres) {
  const faire = () => { changer(); afficher(); if (apres) apres(); };
  if (document.startViewTransition && !mouvementReduit()) document.startViewTransition(faire);
  else faire();
}
function vibrer(motifVibration) { try { if (navigator.vibrate) navigator.vibrate(motifVibration); } catch {} }

// Chargement : roue classique, ou carte qui se remplit pendant la lecture d'un screen
function champPartiel(brut, cle) {
  const m = brut.match(new RegExp('"' + cle + '"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)'));
  if (!m) return null;
  try { return JSON.parse('"' + m[1].replace(/\\$/, '') + '"'); } catch { return m[1]; }
}
function majChargement() {
  const ch = $('#chargement');
  if (etat.lecture) {
    const l = etat.lecture, T = TYPES[l.type] ? typeDe(l.type) : null;
    const ligne = (v, largeur, cls = '') => v ? `<span class="${cls}">${esc(v)}</span>` : `<i class="trait" style="width:${largeur}"></i>`;
    const date = l.date_debut ? (() => { try { return fmtJourLong.format(dateLocale(l.date_debut)); } catch { return l.date_debut; } })() : '';
    ch.innerHTML = `<div class="chargement-boite">
      ${l.rang ? `<span class="surtitre">${esc(l.rang)}</span>` : ''}
      <div class="carte-live" style="background:${T ? T.couleur : '#8E877D'}">
        ${l.titre ? motif(l.type || 'autre', 150, l.titre) : ''}
        <span class="haut"><span class="ico">${svg(T ? T.icone : ICO.etincelle, '#fff', 22)}</span>
          <span style="display:flex;flex-direction:column;gap:6px;min-width:0;flex:1">${ligne(T ? T.nom : '', '40%', 'type')}${ligne(l.titre, '75%', 'nom')}</span></span>
        ${ligne(date + (l.heure_debut ? ' · ' + l.heure_debut : ''), '60%', 'quand')}
        ${ligne(l.lieu, '50%', 'ou')}
      </div>
      <span>Gemini lit ton screen…</span></div>`;
    ch.hidden = false;
  } else if (etat.chargement) {
    ch.innerHTML = `<div class="chargement-boite"><div class="rouage"></div><span>${esc(etat.chargement)}</span></div>`;
    ch.hidden = false;
  } else { ch.hidden = true; ch.innerHTML = ''; }
}

// Fond légèrement teinté par la couleur de la prochaine carte
function appliquerTeinte() {
  const racine = document.documentElement;
  const prochaine = etat.vue === 'liste' && reglages().teinte
    ? etat.cartes.filter((c) => !c.parent && joursAvant(new Date(c.fin)) >= 0 && c.type !== 'echeance').sort((a, z) => a.debut.localeCompare(z.debut))[0]
    : null;
  if (prochaine) racine.style.setProperty('--fond', `color-mix(in srgb, ${typeDe(prochaine.type).couleur} 9%, var(--fond-base))`);
  else racine.style.removeProperty('--fond');
}

// Mise à jour de la liste (bouton ou geste « tirer pour actualiser »)
async function actualiserListe() {
  etat.chargementListe = true; afficher();
  const ind = $('#tirer'); if (ind) ind.classList.add('tourne');
  await charger(true);
  etat.chargementListe = false;
  if (ind) ind.classList.remove('tourne');
  afficher();
}
let tirage = null;
function majTirage(d) {
  const ind = $('#tirer'); if (!ind) return;
  ind.style.transform = `translate(-50%, ${Math.min(d, 110) - 60}px) rotate(${d * 3}deg)`;
  ind.style.opacity = d > 10 ? Math.min(1, d / 90) : 0;
  ind.classList.toggle('pret', d > 90);
}
window.addEventListener('touchstart', (e) => {
  if (etat.vue !== 'liste' || window.scrollY > 0 || etat.chargement || etat.lecture || $('#feuille').open) return;
  tirage = { y: e.touches[0].clientY, x: e.touches[0].clientX, d: 0 };
}, { passive: true });
window.addEventListener('touchmove', (e) => {
  if (!tirage) return;
  const d = e.touches[0].clientY - tirage.y, dx = Math.abs(e.touches[0].clientX - tirage.x);
  if (d < 0 || dx > d) { tirage = null; majTirage(0); return; }
  tirage.d = d * 0.6; majTirage(tirage.d);
}, { passive: true });
window.addEventListener('touchend', async () => {
  if (!tirage) return;
  const d = tirage.d; tirage = null;
  if (d > 90) { vibrer(10); majTirage(80); await actualiserListe(); }
  majTirage(0);
});

// Glisser une carte : à droite = itinéraire, à gauche = partager
let geste = null, dernierGeste = 0;
const SEUIL_GESTE = 90;
app.addEventListener('pointerdown', (e) => {
  if (etat.vue !== 'liste' || (e.pointerType === 'mouse' && e.button !== 0)) return;
  const carte = e.target.closest('.carte[data-id]');
  if (!carte) return;
  geste = { carte, id: carte.dataset.id, x: e.clientX, y: e.clientY, dx: 0, actif: false, signal: false };
});
app.addEventListener('pointermove', (e) => {
  if (!geste) return;
  const dx = e.clientX - geste.x, dy = e.clientY - geste.y;
  if (!geste.actif) {
    if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { geste = null; return; }
    if (Math.abs(dx) < 14) return;
    geste.actif = true; geste.carte.classList.add('glisse');
    try { geste.carte.setPointerCapture(e.pointerId); } catch {}
  }
  geste.dx = dx;
  const passe = Math.abs(dx) > SEUIL_GESTE;
  if (passe && !geste.signal) vibrer(8);
  geste.signal = passe;
  geste.carte.style.transform = `translateX(${dx * 0.7}px) rotate(${dx / 70}deg)`;
  geste.carte.dataset.geste = dx > 0 ? 'droite' : 'gauche';
  geste.carte.classList.toggle('geste-pret', passe);
});
function finGeste() {
  if (!geste) return;
  const g = geste; geste = null;
  if (!g.actif) return;
  dernierGeste = Date.now();
  g.carte.classList.remove('glisse', 'geste-pret');
  g.carte.style.transform = '';
  delete g.carte.dataset.geste;
  const c = etat.cartes.find((x) => x.id === g.id);
  if (!c || Math.abs(g.dx) <= SEUIL_GESTE) return;
  if (g.dx > 0) { if (c.lieu || c.d.adresse) ouvrirPartir(c); else toast('Pas d’adresse sur cette carte.'); }
  else partagerCarte(c);
}
app.addEventListener('pointerup', finGeste);
app.addEventListener('pointercancel', () => { if (geste) { geste.dx = 0; finGeste(); } });

// Confettis aux couleurs de la carte
function confettis(couleurs) {
  if (mouvementReduit()) return;
  const cv = document.createElement('canvas');
  cv.className = 'confettis';
  const W = cv.width = innerWidth * devicePixelRatio, H = cv.height = innerHeight * devicePixelRatio;
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  const k = devicePixelRatio;
  const ps = Array.from({ length: 110 }, () => ({
    x: W / 2 + (Math.random() - 0.5) * 60 * k, y: H * 0.45,
    vx: (Math.random() - 0.5) * 16 * k, vy: (-Math.random() * 16 - 6) * k,
    t: (5 + Math.random() * 6) * k, r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
    c: couleurs[Math.floor(Math.random() * couleurs.length)]
  }));
  const debut = performance.now();
  (function image(t) {
    const age = t - debut;
    ctx.clearRect(0, 0, W, H);
    ps.forEach((p) => {
      p.vy += 0.45 * k; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.globalAlpha = Math.max(0, 1 - age / 1600); ctx.fillStyle = p.c;
      ctx.fillRect(-p.t / 2, -p.t / 4, p.t, p.t / 2); ctx.restore();
    });
    if (age < 1600) requestAnimationFrame(image); else cv.remove();
  })(debut);
}

// Image de la carte pour le partage : un vrai billet avec toutes les infos
async function imageDeCarte(c, options = {}) {
  const avecCode = !!options.avecCode && !!c.d.qrcode;
  const T = typeDe(c.type), W = 1080, H = 1350;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  try { await document.fonts.load('800 60px "Plus Jakarta Sans"'); await document.fonts.load('600 30px "Plus Jakarta Sans"'); } catch {}
  const police = (poids, taille) => `${poids} ${taille}px "Plus Jakarta Sans", system-ui, sans-serif`;
  const arrondi = (x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
  const lignesDe = (texte, largeur, max) => {
    const mots = String(texte).split(/\s+/); const res = []; let cour = '';
    mots.forEach((m) => { const essai = cour ? cour + ' ' + m : m; if (ctx.measureText(essai).width > largeur && cour) { res.push(cour); cour = m; } else cour = essai; });
    if (cour) res.push(cour);
    if (res.length > max) { res.length = max; res[max - 1] = res[max - 1].replace(/\s*\S*$/, '') + '…'; }
    return res;
  };
  // Fond et carte
  ctx.fillStyle = '#F4F1EC'; ctx.fillRect(0, 0, W, H);
  const X = 56, Y = 56, CW = W - 112, CH = H - 150, P = 64;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.2)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 24;
  arrondi(X, Y, CW, CH, 60); ctx.fillStyle = T.couleur; ctx.fill(); ctx.restore();
  ctx.save(); arrondi(X, Y, CW, CH, 60); ctx.clip();
  try {
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(motif(c.type, 420, c.titre).replace('class="motif" ', ''));
    await img.decode();
    ctx.drawImage(img, X + CW - 500, Y - 70, 546, 420);
  } catch {}
  ctx.restore();
  ctx.textBaseline = 'top'; ctx.fillStyle = '#fff';
  let y = Y + 62;
  // Type + « dans X jours »
  ctx.font = police(800, 30); ctx.globalAlpha = 0.9; ctx.fillText(T.nom.toUpperCase(), X + P, y); ctx.globalAlpha = 1;
  const n = joursAvant(new Date(c.debut));
  if (n >= 0) {
    const t = texteDans(n); ctx.font = police(800, 30);
    const w = ctx.measureText(t).width + 44;
    arrondi(X + CW - P - w, y - 12, w, 56, 20); ctx.fillStyle = '#FFE08A'; ctx.fill();
    ctx.fillStyle = '#3D2E00'; ctx.fillText(t, X + CW - P - w + 22, y + 1); ctx.fillStyle = '#fff';
  }
  y += 62;
  // Titre
  ctx.font = police(800, 84);
  lignesDe(c.titre, CW - 2 * P, 2).forEach((l) => { ctx.fillText(l, X + P, y); y += 96; });
  y += 16;
  // Date en grand + heure
  const deb = new Date(c.debut), fin = new Date(c.fin);
  const plusieursJours = ymd(deb) !== ymd(fin);
  ctx.font = police(800, 150); ctx.fillText(String(deb.getDate()), X + P, y - 10);
  const lJour = ctx.measureText(String(deb.getDate())).width;
  ctx.font = police(800, 42);
  ctx.fillText(new Intl.DateTimeFormat('fr-BE', { weekday: 'long' }).format(deb), X + P + lJour + 30, y + 14);
  ctx.globalAlpha = 0.92; ctx.font = police(600, 38);
  ctx.fillText(new Intl.DateTimeFormat('fr-BE', { month: 'long', year: 'numeric' }).format(deb), X + P + lJour + 30, y + 66); ctx.globalAlpha = 1;
  ctx.font = police(800, 46); ctx.textAlign = 'right';
  const horaire = plusieursJours ? `→ ${fmtCourt.format(fin)}` : c.journee ? 'Journée' : `${hm(deb)} – ${hm(fin)}`;
  ctx.fillText(horaire, X + CW - P, y + 40); ctx.textAlign = 'left';
  y += 170;
  // Séparation façon ticket
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 4; ctx.setLineDash([16, 14]);
  ctx.beginPath(); ctx.moveTo(X + 40, y); ctx.lineTo(X + CW - 40, y); ctx.stroke(); ctx.restore();
  ctx.fillStyle = '#F4F1EC';
  ctx.beginPath(); ctx.arc(X, y, 26, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(X + CW, y, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  y += 44;
  // Infos en grille
  const infos = [];
  if (c.lieu) infos.push(['Lieu', c.lieu, true]);
  if (c.d.adresse) infos.push(['Adresse', c.d.adresse, true]);
  if (c.d.reference) infos.push(['Référence', c.d.reference]);
  if (c.d.telephone) infos.push(['Téléphone', c.d.telephone]);
  Object.entries(c.d.champs || {}).forEach(([k, v]) => { if (!/@/.test(String(v))) infos.push([k, String(v)]); });
  if (c.rappels.length) infos.push(['Rappels', c.rappels.slice().sort((a, z) => z - a).map(nomRappel).join(', ')]);
  const colW = (CW - 2 * P - 40) / 2;
  let col = 0;
  const basInfos = Y + CH - (avecCode ? 330 : 190);
  for (const [k, v, large] of infos) {
    if (large && col === 1) { col = 0; y += 104; }
    const x = X + P + (large ? 0 : col * (colW + 40)), w = large ? CW - 2 * P : colW;
    ctx.font = police(800, 24); ctx.globalAlpha = 0.8; ctx.fillText(k.toUpperCase(), x, y); ctx.globalAlpha = 1;
    ctx.font = police(700, 36);
    const ls = lignesDe(v, w, large ? 2 : 1);
    ls.forEach((l, i) => ctx.fillText(l, x, y + 34 + i * 42));
    const h = 34 + ls.length * 42 + 26;
    if (large) { y += h; col = 0; } else if (col === 0) { col = 1; } else { col = 0; y += h; }
    if (y > basInfos - 120) break;
  }
  if (col === 1) y += 104;
  // Notes
  if (c.d.notes && y < basInfos - 90) {
    ctx.font = police(600, 32);
    const ls = lignesDe(c.d.notes.replace(/\n+/g, ' · '), CW - 2 * P - 56, Math.max(1, Math.min(3, Math.floor((basInfos - y - 40) / 42))));
    const hBloc = 36 + ls.length * 42;
    arrondi(X + P, y, CW - 2 * P, hBloc, 26); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fill();
    ctx.fillStyle = '#fff'; ls.forEach((l, i) => ctx.fillText(l, X + P + 28, y + 20 + i * 42));
    y += hBloc + 24;
  }
  // Code à présenter (seulement si demandé)
  if (avecCode && window.qrcode) {
    const taille = 250, qx = X + P, qy = Y + CH - taille - 64;
    arrondi(qx, qy, taille, taille, 26); ctx.fillStyle = '#fff'; ctx.fill();
    try {
      const q = qrcode(0, 'M'); q.addData(c.d.qrcode); q.make();
      const nb = q.getModuleCount(), cell = (taille - 36) / nb;
      ctx.fillStyle = '#1B1B1F';
      for (let r = 0; r < nb; r++) for (let k = 0; k < nb; k++) if (q.isDark(r, k)) ctx.fillRect(qx + 18 + k * cell, qy + 18 + r * cell, Math.ceil(cell), Math.ceil(cell));
    } catch {}
    ctx.fillStyle = '#fff'; ctx.font = police(800, 34); ctx.fillText('Code à présenter', qx + taille + 40, qy + 70);
    ctx.font = police(600, 28); ctx.globalAlpha = 0.9;
    lignesDe(c.d.qrcode, CW - 2 * P - taille - 40, 2).forEach((l, i) => ctx.fillText(l, qx + taille + 40, qy + 120 + i * 36));
    ctx.globalAlpha = 1;
  } else if (c.lieu || c.d.adresse) {
    // Petit rappel d'itinéraire en bas de carte
    ctx.font = police(700, 30); ctx.globalAlpha = 0.9;
    ctx.fillText('📍 Itinéraire : ' + (c.d.adresse || c.lieu), X + P, Y + CH - 96, CW - 2 * P); ctx.globalAlpha = 1;
  }
  // Pied
  ctx.fillStyle = '#5E5A54'; ctx.font = police(700, 28); ctx.fillText('Agenda Cartes', X + 8, H - 70);
  ctx.textAlign = 'right'; ctx.font = police(600, 26);
  ctx.fillText(`Partagé le ${fmtCourt.format(new Date())}`, W - X - 8, H - 70); ctx.textAlign = 'left';
  return new Promise((ok) => cv.toBlob(ok, 'image/png'));
}

setInterval(() => {
  if (etat.vue === 'liste' && !etat.chargement && !etat.lecture && !geste && !tirage && !$('#feuille').open && document.visibilityState === 'visible'
    && !(document.activeElement && document.activeElement.id === 'recherche')) afficher();
}, 60000);

// ---------- Installation sur l'écran d'accueil ----------
let invitationInstall = null;
const estInstallee = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); invitationInstall = e; afficher(); });
window.addEventListener('appinstalled', () => { invitationInstall = null; toast('App installée sur ton écran d’accueil ✓'); afficher(); });
function blocInstallation(compact) {
  if (estInstallee()) return compact ? '' : `<div class="bloc"><div class="bloc-titre">${svg(ICO.coche, '#0F7B6C', 18)}L’app est installée</div></div>`;
  if (invitationInstall) {
    return `<div class="bandeau">${svg(ICO.plus, 'currentColor')}<span>Installe l’app sur ton écran d’accueil pour l’ouvrir comme une vraie app.</span><button class="puce active" data-action="installer">Installer</button></div>`;
  }
  if (compact) return '';
  return `<div class="bloc"><div class="bloc-titre">${svg(ICO.plus, 'currentColor', 18)}Installer l’app</div>
    <p class="aide">Dans Chrome, touche le menu <b>⋮</b> en haut à droite, puis <b>Ajouter à l’écran d’accueil</b> ou <b>Installer l’application</b>.</p></div>`;
}

// ---------- Démarrage ----------
async function demarrer() {
  if ('serviceWorker' in navigator) {
    // Quand une nouvelle version est installée, on recharge une seule fois tout seul
    const avaitUnSw = !!navigator.serviceWorker.controller;
    let recharge = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (avaitUnSw && !recharge) { recharge = true; location.reload(); } });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => r.update()).catch(() => {});
  }
  afficher();
  // Image reçue via le menu "Partager"
  if (new URLSearchParams(location.search).has('partage')) {
    history.replaceState(null, '', location.pathname);
    try {
      const c = await caches.open('partage');
      const fichiers = [];
      for (let i = 0; i < 20; i++) {
        const cle = new URL('./image-partagee-' + i, location.href).href;
        const r = await c.match(cle);
        if (!r) break;
        const blob = await r.blob();
        fichiers.push(new File([blob], 'partage-' + i, { type: r.headers.get('content-type') || blob.type }));
        await c.delete(cle);
      }
      if (fichiers.length) lancerFile(fichiers);
    } catch { toast('Impossible de lire l’image partagée.'); }
  }
  etat.chargementListe = true; afficher();
  await charger(false);
  etat.chargementListe = false;
  afficher();
}
window.addEventListener('load', demarrer);
