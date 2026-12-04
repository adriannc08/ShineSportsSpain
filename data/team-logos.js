/**
 * data/team-logos.js
 * ---------------------------------------------------------------------------
 * Módulo centralizado de escudos y logotipos de IberiaStats.
 *
 * Características:
 *  1. Resolución determinista y tolerante a variaciones de nombre
 *     (mayúsculas/minúsculas, acentos, patrocinadores, "CF", "SAD", "BC", etc.).
 *  2. Fuentes en orden de prioridad:
 *     a. Ruta local en el repositorio (assets/logos/<deporte>/<slug>.*).
 *     b. URL externa pública (Wikimedia / logos oficiales) cuando el dato lo incluye.
 *     c. Fallback automático garantizado: insignia SVG generada con iniciales y
 *        color distintivo del club/escudería. Nunca hay imágenes rotas.
 *  3. Integración en clasificación, resultados, detalle de carrera/partido,
 *     modal y comparador de Fórmula 1.
 */

const normalize = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const initials = (name) => {
  const ignored = new Set([
    'fc', 'real', 'club', 'cb', 'bm', 'de', 'del', 'la', 'el', 'los', 'las',
    'baloncesto', 'basket', 'balonmano', 'bàsquet', 'sad', 'union', 'unión', 'cd', 'ud'
  ]);
  const text = String(name ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9\s]/g, ' ');
  const words = text.split(/\s+/).filter((w) => !ignored.has(w.toLowerCase()));
  const source = words.length ? words : text.split(/\s+/).filter(Boolean);
  return source.slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'EQ';
};

const teamHue = (name) => {
  let hash = 0;
  const text = String(name ?? '');
  for (let index = 0; index < text.length; index += 1) {
    hash = text.charCodeAt(index) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % 360;
};

const F1 = 'f1';
const CLUB = 'club';

/**
 * Genera una insignia SVG con iniciales y color basado en el nombre.
 * Se usa como fallback garantizado cuando no existe archivo de logo.
 */
const teamBadgeFallbackSvg = (initialsValue, hue) => {
  const sat = 62;
  const light = 42;
  const sat2 = 68;
  const light2 = 28;
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 64 64" role="img" aria-label="Equipo ${escapeHtmlForSvg(initialsValue)}">
  <defs>
    <linearGradient id="grad-${hue}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="hsl(${hue},${sat}%,${light}%)" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="hsl(${(hue + 32) % 360},${sat2}%,${light2}%)" stop-opacity="0.92"/>
    </linearGradient>
  </defs>
  <rect width="64" height="64" rx="12" fill="url(#grad-${hue})"/>
  <text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle"
        font-family="'JetBrains Mono', monospace, monospace" font-size="14" font-weight="800"
        fill="#ffffff" letter-spacing="-0.02em">${escapeHtmlForSvg(initialsValue)}</text>
</svg>
`.trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const escapeHtml = (value) =>
  String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const escapeHtmlForSvg = (value) =>
  String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const CLUB_FILES = {
  // Fútbol (Liga EA Sports) — escudos oficiales locales
  'fc-barcelona': 'assets/logos/football/fc-barcelona.png',
  'real-madrid': 'assets/logos/football/real-madrid.png',
  'atletico-madrid': 'assets/logos/football/atletico-madrid.png',
  'atletico-de-madrid': 'assets/logos/football/atletico-madrid.png',
  'real-sociedad': 'assets/logos/football/real-sociedad.png',
  'villarreal': 'assets/logos/football/villarreal.png',
  'villarreal-cf': 'assets/logos/football/villarreal.png',
  'real-betis': 'assets/logos/football/real-betis.png',
  'osasuna': 'assets/logos/football/osasuna.png',
  'ca-osasuna': 'assets/logos/football/osasuna.png',
  'athletic-club': 'assets/logos/football/athletic-club.png',
  'mallorca': 'assets/logos/football/mallorca.png',
  'rcd-mallorca': 'assets/logos/football/mallorca.png',
  'girona': 'assets/logos/football/girona.png',
  'girona-fc': 'assets/logos/football/girona.png',
  'rayo-vallecano': 'assets/logos/football/rayo-vallecano.png',
  'sevilla': 'assets/logos/football/sevilla.png',
  'sevilla-fc': 'assets/logos/football/sevilla.png',
  'celta-vigo': 'assets/logos/football/celta-vigo.png',
  'celta-de-vigo': 'assets/logos/football/celta-vigo.png',
  'valencia': 'assets/logos/football/valencia.png',
  'valencia-cf': 'assets/logos/football/valencia.png',
  'getafe': 'assets/logos/football/getafe.png',
  'getafe-cf': 'assets/logos/football/getafe.png',
  'almeria': 'assets/logos/football/almeria.png',
  'ud-almeria': 'assets/logos/football/almeria.png',
  'cadiz': 'assets/logos/football/cadiz.png',
  'cadiz-cf': 'assets/logos/football/cadiz.png',
  'valladolid': 'assets/logos/football/valladolid.png',
  'real-valladolid': 'assets/logos/football/valladolid.png',
  'espanyol': 'assets/logos/football/espanyol.png',
  'rcd-espanyol': 'assets/logos/football/espanyol.png',
  'elche': 'assets/logos/football/elche.png',
  'elche-cf': 'assets/logos/football/elche.png',
  'alaves': 'assets/logos/football/alaves.png',
  'deportivo-alaves': 'assets/logos/football/alaves.png',
  'las-palmas': 'assets/logos/football/las-palmas.png',
  'ud-las-palmas': 'assets/logos/football/las-palmas.png',
  'granada': 'assets/logos/football/granada.png',
  'granada-cf': 'assets/logos/football/granada.png',
  'leganes': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/CD_Legan%C3%A9s_logo.svg/330px-CD_Legan%C3%A9s_logo.svg.png',
  'cd-leganes': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/CD_Legan%C3%A9s_logo.svg/330px-CD_Legan%C3%A9s_logo.svg.png',
  'levante': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/65/Levante_UD_logo.svg/330px-Levante_UD_logo.svg.png',
  'levante-ud': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/65/Levante_UD_logo.svg/330px-Levante_UD_logo.svg.png',
  'real-oviedo': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/66/Real_Oviedo_logo.svg/330px-Real_Oviedo_logo.svg.png',

  // Baloncesto (Liga ACB) — escudos oficiales locales
  'baskonia': 'assets/logos/basketball/baskonia.png',
  'baxi-manresa': 'assets/logos/basketball/baxi-manresa.png',
  'basquet-girona': 'assets/logos/basketball/basquet-girona.png',
  'casademont-zaragoza': 'assets/logos/basketball/casademont-zaragoza.png',
  'gran-canaria': 'assets/logos/basketball/gran-canaria.png',
  'dreamland-gran-canaria': 'assets/logos/basketball/gran-canaria.png',
  'joventut-badalona': 'assets/logos/basketball/joventut-badalona.png',
  'asisa-joventut': 'assets/logos/basketball/joventut-badalona.png',
  'barça': 'assets/logos/football/fc-barcelona.png',
  'barca': 'assets/logos/football/fc-barcelona.png',
  'barça-handball': 'assets/logos/football/fc-barcelona.png',
  'fc-barcelona-basketball': 'assets/logos/football/fc-barcelona.png',
  'lenovo-tenerife': 'assets/logos/basketball/lenovo-tenerife.png',
  'la-laguna-tenerife': 'assets/logos/basketball/lenovo-tenerife.png',
  'monbus-obradoiro': 'assets/logos/basketball/monbus-obradoiro.png',
  'morabanc-andorra': 'assets/logos/basketball/morabanc-andorra.png',
  'real-betis-baloncesto': 'assets/logos/basketball/real-betis-baloncesto.png',
  'coosur-real-betis': 'assets/logos/basketball/real-betis-baloncesto.png',
  'rio-breogan': 'assets/logos/basketball/rio-breogan.png',
  'surne-bilbao-basket': 'assets/logos/basketball/surne-bilbao-basket.png',
  'surne-bilbao': 'assets/logos/basketball/surne-bilbao-basket.png',
  'ucam-murcia': 'assets/logos/basketball/ucam-murcia.png',
  'unicaja': 'assets/logos/basketball/unicaja.png',
  'valencia-basket': 'assets/logos/basketball/valencia-basket.png',
  'coviran-granada': 'assets/logos/basketball/coviran-granada.png',
  'fuenlabrada': 'assets/logos/basketball/fuenlabrada.png',
  'zunder-palencia': 'assets/logos/basketball/zunder-palencia.png',
  'leyma-coruna': 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Leyma_Coru%C3%B1a_basketball_logo.svg/330px-Leyma_Coru%C3%B1a_basketball_logo.svg.png',
  'hiopos-lleda': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Hiopos_Lleida_logo.svg/330px-Hiopos_Lleida_logo.svg.png',
  'recoletas-salud-san-pablo-burgos': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/San_Pablo_Burgos_logo.svg/330px-San_Pablo_Burgos_logo.svg.png',

  // Balonmano (Liga ASOBAL) — escudos oficiales locales
  'fraikin-bm-granollers': 'assets/logos/handball/fraikin-bm-granollers.svg',
  'bm-granollers': 'assets/logos/handball/fraikin-bm-granollers.svg',
  'bidasoa-irun': 'assets/logos/handball/bidasoa-irun.svg',
  'bm-benidorm': 'assets/logos/handball/bm-benidorm.png',
  'logrono-la-rioja': 'assets/logos/handball/logrono-la-rioja.svg',
  'bm-logrono': 'assets/logos/handball/logrono-la-rioja.svg',
  'ademar-leon': 'assets/logos/handball/ademar-leon.svg',
  'bm-cuenca': 'assets/logos/handball/bm-cuenca.svg',
  'helvetia-anaitasuna': 'assets/logos/handball/helvetia-anaitasuna.svg',
  'bada-huesca': 'assets/logos/handball/bada-huesca.png',
  'frigorificos-morrazo': 'assets/logos/handball/frigorificos-morrazo.svg',
  'angel-ximenez-puente-genil': 'assets/logos/handball/angel-ximenez-puente-genil.svg',
  'bathco-torrelavega': 'assets/logos/handball/bathco-torrelavega.svg',
  'torrelavega': 'assets/logos/handball/bathco-torrelavega.svg',
  'nava': 'assets/logos/handball/nava.svg',
  'atletico-valladolid': 'assets/logos/handball/atletico-valladolid.svg',
  'cangas': 'assets/logos/handball/cangas.svg',
  'sinfin': 'assets/logos/handball/sinfin.png',
  'guadalajara': 'assets/logos/handball/guadalajara.png',
  'barça-handball': 'assets/logos/football/fc-barcelona.png',
  'bm-caserio-de-ciudad-real': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/00/BM_Ciudad_Real_logo.svg/330px-BM_Ciudad_Real_logo.svg.png',
  'eon-horneo-alicante': 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Ademar_Le%C3%B3n_logo.svg/330px-Ademar_Le%C3%B3n_logo.svg.png',
  'liberbank-cuenca': 'assets/logos/handball/bm-cuenca.svg',
  'villa-de-aranda': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/66/BM_Villa_de_Aranda_logo.svg/330px-BM_Villa_de_Aranda_logo.svg.png',

  // Fórmula 1 — escuderías actuales y históricas (logos locales prioritarios)
  'mclaren': 'assets/logos/f1/mclaren.webp',
  'mercedes': 'assets/logos/f1/mercedes.png',
  'ferrari': 'assets/logos/f1/ferrari.png',
  'red-bull': 'assets/logos/f1/red-bull.png',
  'williams': 'assets/logos/f1/williams.webp',
  'aston-martin': 'assets/logos/f1/aston-martin.png',
  'alpine-f1-team': 'assets/logos/f1/alpine.png',
  'haas-f1-team': 'assets/logos/f1/haas.png',
  'sauber': 'assets/logos/f1/kick-sauber.webp',
  'rb-f1-team': 'assets/logos/f1/racing-bulls.png',
  'renault': 'assets/logos/f1/renault.png',
  'lotus': 'assets/logos/f1/lotus.png',
  'brabham': 'assets/logos/f1/brabham.png',
  'tyrrell': 'assets/logos/f1/tyrrell.png',
  'jordan': 'assets/logos/f1/jordan.png',
  'alfa-romeo': 'assets/logos/f1/alfa-romeo.png'
};

const F1_EXTERNAL = {
  'alphatauri': 'https://thumb.wikimedia.org/wikipedia/en/thumb/0/09/Scuderia_Alpha-Tauri.svg/330px-Scuderia_Alpha-Tauri.svg.png',
  'brawn': 'https://upload.wikimedia.org/wikipedia/commons/e/e0/Mini_Free_Logo_BrawnGP.png',
  'bmw-sauber': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/BMW_Sauber_Logo.svg/330px-BMW_Sauber_Logo.svg.png',
  'caterham': 'https://upload.wikimedia.org/wikipedia/commons/0/04/Caterham_F1_Team_2014_logo.png',
  'coloni': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/Enzo_coloni_racing_logo.svg/330px-Enzo_coloni_racing_logo.svg.png',
  'cooper': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/87/Cooper_logo_on_the_1959_Cooper_T51_F1_car_%2814478901417%29.jpg/330px-Cooper_logo_on_the_1959_Cooper_T51_F1_car_%2814478901417%29.jpg',
  'hesketh': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0b/Hesketh_team_logo_from_1977.jpg/330px-Hesketh_team_logo_from_1977.jpg',
  'ligier': 'https://upload.wikimedia.org/wikipedia/commons/9/91/Mini_Free_Logo_Ligier.png',
  'marussia': 'https://upload.wikimedia.org/wikipedia/commons/7/7c/Mini_Free_Logo_Marussia.png',
  'minardi': 'https://upload.wikimedia.org/wikipedia/en/f/fe/Minardi_logo.png',
  'osella': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/Osella.svg/330px-Osella.svg.png',
  'pacific': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c1/Logo_Pacific_Grand_Prix.svg/330px-Logo_Pacific_Grand_Prix.svg.png',
  'prost': 'https://upload.wikimedia.org/wikipedia/commons/4/4c/Mini_Free_Logo_Prost.png',
  'simtek': 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Mini_Free_Logo_Simtek.png',
  'stewart': 'https://upload.wikimedia.org/wikipedia/commons/1/15/Mini_Free_Logo_Stewart.png',
  'super-aguri': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e3/Super_Aguri_logo.svg/330px-Super_Aguri_logo.svg.png',
  'vanwall': 'https://thumb.wikimedia.org/wikipedia/en/thumb/f/fe/VanwallRacingTeamLogo.png/330px-VanwallRacingTeamLogo.png',
  'virgin': 'https://upload.wikimedia.org/wikipedia/en/8/8d/Virgin_Racing_logo.png',
  'zackspeed': 'https://upload.wikimedia.org/wikipedia/en/e/ed/Zakspeed_logo.png',
  'porsche': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/Ecurie_Maarsbergen_logo_%28badge%29.jpg/330px-Ecurie_Maarsbergen_logo_%28badge%29.jpg',
  'brm': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Owen_Organisation_BRM_logo_on_the_nose_of_the_1961_BRM_P56_%2814478729318%29.jpg/330px-Owen_Organisation_BRM_logo_on_the_nose_of_the_1961_BRM_P56_%2814478729318%29.jpg',
  'honda': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Logo_Honda_F1.svg/330px-Logo_Honda_F1.svg.png'
};

const F1_ALIASES = {
  'red-bull-racing': 'red-bull',
  'toro-rosso': 'racing-bulls',
  alphatauri: 'racing-bulls',
  'alpha-tauri': 'racing-bulls',
  'rb-f1-team': 'racing-bulls',
  'racing-point': 'racing-bulls',
  'force-india': 'racing-bulls',
  spyker: 'racing-bulls',
  'spyker-mf1': 'racing-bulls',
  mf1: 'racing-bulls',
  'team-lotus': 'lotus',
  'lotus-f1': 'lotus',
  'kick-sauber': 'sauber',
  'alfa-romeo-racing': 'alfa-romeo',
  'williams-f1': 'williams',
  'mercedes-f1': 'mercedes',
  'ferrari-f1': 'ferrari',
  'redbull': 'red-bull',
  'red-bull-racing-team': 'red-bull'
};

const CLUB_LOGOS = new Map(Object.entries(CLUB_FILES).map(([key, src]) => [key, { src, kind: CLUB, bg: 'light' }]));
Object.entries(F1_EXTERNAL).forEach(([key, src]) => {
  CLUB_LOGOS.set(key, { src, kind: F1, bg: 'light' });
});

const DARK_LOGOS = new Set(['mclaren', 'williams']);

/**
 * Colores oficiales de fondo por equipo/escudería.
 * Si no hay color definido, se usa transparente (null).
 */
const TEAM_LOGO_BG_COLORS = {
  // Fútbol (Liga EA Sports)
  'fc-barcelona': '#a50044',
  'real-madrid': '#ffffff',
  'atletico-madrid': '#ee3034',
  'real-sociedad': '#0055a4',
  'villarreal': '#ffd423',
  'real-betis': '#007142',
  'osasuna': '#e60012',
  'athletic-club': '#d00000',
  'mallorca': '#0066cc',
  'girona': '#e11b24',
  'rayo-vallecano': '#ef6c00',
  'sevilla': '#e70614',
  'celta-vigo': '#1c5bb8',
  'valencia': '#e70614',
  'getafe': '#1e4e8a',
  'almeria': '#004225',
  'cadiz': '#0fb37d',
  'valladolid': '#800000',
  'espanyol': '#0033a0',
  'elche': '#0072ce',
  'alaves': '#004b9d',
  'las-palmas': '#0066cc',
  'granada': '#e60012',
  'atletico-de-madrid': '#ee3034',
  'villarreal-cf': '#ffd423',
  'ca-osasuna': '#e60012',
  'rcd-mallorca': '#0066cc',
  'girona-fc': '#e11b24',
  'sevilla-fc': '#e70614',
  'celta-de-vigo': '#1c5bb8',
  'valencia-cf': '#e70614',
  'getafe-cf': '#1e4e8a',
  'ud-almeria': '#004225',
  'cadiz-cf': '#0fb37d',
  'real-valladolid': '#800000',
  'rcd-espanyol': '#0033a0',
  'elche-cf': '#0072ce',
  'deportivo-alaves': '#004b9d',
  'ud-las-palmas': '#0066cc',
  'granada-cf': '#e60012',
  'cd-leganes': '#c60c31',
  'levante-ud': '#fc7431',
  'real-oviedo': '#0033a0',

  // Baloncesto (Liga ACB)
  'baskonia': '#0077c2',
  'baxi-manresa': '#fec800',
  'basquet-girona': '#e11b24',
  'casademont-zaragoza': '#fec800',
  'gran-canaria': '#0077c2',
  'joventut-badalona': '#007d4c',
  'lenovo-tenerife': '#0077c2',
  'monbus-obradoiro': '#fec800',
  'morabanc-andorra': '#ffffff',
  'real-betis-baloncesto': '#007142',
  'rio-breogan': '#e11b24',
  'surne-bilbao-basket': '#ffd400',
  'ucam-murcia': '#e70614',
  'unicaja': '#ef6c00',
  'valencia-basket': '#e70614',
  'coviran-granada': '#e60012',
  'fuenlabrada': '#0077c2',
  'zunder-palencia': '#ffd400',
  'dreamland-gran-canaria': '#0077c2',
  'asisa-joventut': '#007d4c',
  'barça': '#a50044',
  'barca': '#a50044',
  'fc-barcelona-basketball': '#a50044',
  'la-laguna-tenerife': '#e9cd5f',
  'coosur-real-betis': '#007142',
  'surne-bilbao': '#ffd400',
  'leyma-coruna': '#1e4e8a',
  'hiopos-lleda': '#e11b24',
  'recoletas-salud-san-pablo-burgos': '#e60012',

  // Balonmano (Liga ASOBAL)
  'fraikin-bm-granollers': '#e60012',
  'bidasoa-irun': '#000000',
  'bm-benidorm': '#e60012',
  'logrono-la-rioja': '#e60012',
  'ademar-leon': '#e60012',
  'bm-cuenca': '#e60012',
  'helvetia-anaitasuna': '#ffffff',
  'bada-huesca': '#e60012',
  'frigorificos-morrazo': '#e60012',
  'angel-ximenez-puente-genil': '#e60012',
  'bathco-torrelavega': '#e60012',
  'nava': '#e60012',
  'atletico-valladolid': '#e60012',
  'cangas': '#e60012',
  'sinfin': '#e60012',
  'guadalajara': '#e60012',
  'barça-handball': '#a50044',
  'bm-granollers': '#e60012',
  'bm-logrono': '#e60012',
  'torrelavega': '#e60012',
  'bm-caserio-de-ciudad-real': '#e60012',
  'eon-horneo-alicante': '#e60012',
  'liberbank-cuenca': '#e60012',
  'villa-de-aranda': '#e60012',

  // Fórmula 1
  'mclaren': '#ff8700',
  'mercedes': '#00d2be',
  'ferrari': '#f00000',
  'red-bull': '#0600ef',
  'williams': '#005aff',
  'aston-martin': '#006f62',
  'alpine-f1-team': '#0090ff',
  'haas-f1-team': '#ffffff',
  'sauber': '#008000',
  'rb-f1-team': '#0600ef',
  'renault': '#fff000',
  'lotus': '#007000',
  'brabham': '#ff0000',
  'tyrrell': '#008000',
  'jordan': '#ff0000',
  'alfa-romeo': '#8c0000',
  'alphatauri': '#0600ef',
  'brawn': '#ffffff',
  'bmw-sauber': '#008000',
  'caterham': '#008000',
  'coloni': '#ff0000',
  'cooper': '#008000',
  'hesketh': '#ff0000',
  'ligier': '#008000',
  'marussia': '#ff0000',
  'minardi': '#008000',
  'osella': '#ff0000',
  'pacific': '#008000',
  'prost': '#ff0000',
  'simtek': '#ff0000',
  'stewart': '#008000',
  'super-aguri': '#008000',
  'vanwall': '#ff0000',
  'virgin': '#008000',
  'zackspeed': '#ff0000',
  'porsche': '#008000',
  'brm': '#008000',
  'honda': '#ff0000'
};

const STOP_WORDS = new Set([
  'fc', 'cf', 'sad', 'cd', 'ud', 'b', 'real', 'club', 'de', 'del', 'la', 'el', 'los', 'las',
  'baloncesto', 'basket', 'balonmano', 'bàsquet', 'union', 'unión', 'atletico', 'athletic',
  'bm', 'cb', 'rcd', 'sd', 'deportivo', 'sociedad', 'betis', 'villarreal', 'valencia',
  'granada', 'almeria', 'cadiz', 'valladolid', 'espanyol', 'elche', 'alaves', 'palmas',
  'asisa', 'dreamland', 'coosur', 'coviran', 'recoletas', 'salud', 'san', 'pablo', 'burgos',
  'barça', 'barca', 'fraikin', 'bathco', 'eon', 'horneo', 'liberbank', 'caserio', 'ciudad',
  'villa', 'aranda', 'alicante', 'nava', 'cangas', 'sinfin', 'guadalajara', 'benidorm',
  'granollers', 'bidasoa', 'irun', 'logrono', 'rioja', 'cuenca', 'anaitasuna', 'huesca',
  'morrazo', 'ximenez', 'puente', 'genil', 'ademar', 'leon', 'ademar-leon'
]);

const coreTokens = (name) => {
  const text = String(name ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ');
  return text.split(/\s+/)
    .filter((w) => w.length > 0 && !STOP_WORDS.has(w));
};

const resolveTeamLogo = (name) => {
  const key = normalize(name);
  const alias = F1_ALIASES[key];
  const canonical = alias ?? key;

  const entry = CLUB_LOGOS.get(canonical);
  if (entry) {
    return {
      src: entry.src,
      kind: entry.kind,
      bg: DARK_LOGOS.has(canonical) ? 'dark' : entry.bg,
      bgColor: TEAM_LOGO_BG_COLORS[canonical] ?? null
    };
  }

  // Intento 1: startsWith con claves existentes
  let base = Object.keys(CLUB_FILES).find((candidate) => canonical === candidate || canonical.startsWith(`${candidate}-`));
  if (!base) {
    // Intento 2: buscar por parte separada por '-'
    const part = canonical.split('-').find((p) => CLUB_FILES[p]);
    if (part) base = part;
  }
  if (!base) {
    // Intento 3: eliminar palabras vacías y buscar el núcleo restante
    const cores = coreTokens(name);
    for (const core of cores) {
      if (CLUB_FILES[core]) {
        base = core;
        break;
      }
      const found = Object.keys(CLUB_FILES).find((candidate) => candidate.includes(core) || core.includes(candidate));
      if (found) { base = found; break; }
    }
  }
  if (base) {
    const entry = CLUB_LOGOS.get(base);
    return {
      src: entry.src,
      kind: entry.kind,
      bg: DARK_LOGOS.has(base) ? 'dark' : entry.bg,
      bgColor: TEAM_LOGO_BG_COLORS[base] ?? null
    };
  }
  return null;
};

/**
 * Devuelve el markup de logo para un equipo/escudería.
 * Siempre devuelve algo visible: imagen real o insignia SVG de fallback.
 */
const teamLogoMarkup = (name, logo, size = 'team-logo-xl') => {
  const resolved = logo || resolveTeamLogo(name);
  const initialsValue = escapeHtml(initials(name));
  const title = escapeHtml(name);

  if (resolved) {
    const src = typeof resolved === 'string' ? resolved : resolved.src;
    const logoBg = resolved.bgColor ?? 'transparent';
    const attrs = typeof resolved === 'string'
      ? ` class="${size} team-logo" title="${title}"`
      : ` class="${size} team-logo has-team-logo" data-logo-bg="${escapeHtml(resolved.bg)}" data-logo-kind="${escapeHtml(resolved.kind)}" title="${title}" style="--team-bg-color:${logoBg};background:${logoBg}"`;
    return `
      <span${attrs}>
        <img src="${escapeHtml(src)}" alt="" loading="lazy" referrerpolicy="no-referrer"
             onerror="this.style.display='none';this.nextElementSibling.style.display='inline'">
        <span class="team-logo-fallback" style="display:none">${initialsValue}</span>
      </span>
    `;
  }
  return `
    <span class="team-badge team-logo-fallback-badge" style="--badge-hue:${teamHue(name)};background:${`hsl(${teamHue(name)},62%,42%)`};border-color:rgba(255,255,255,0.18);color:#fff" title="${title}">
      ${initialsValue}
    </span>
  `;
};

/**
 * Badge compacto (clasificación, resultados, comparador).
 * Siempre muestra insignia SVG de fallback si no hay logo real.
 */
const teamBadge = (name, size = '') => {
  const logo = resolveTeamLogo(name);
  const initialsValue = escapeHtml(initials(name));
  const title = escapeHtml(name);
  const sizeClass = size ? ` ${size}` : '';
  const hue = teamHue(name);
  const bgColor = `hsl(${hue},62%,42%)`;

  if (logo) {
    const logoBg = logo.bgColor ?? 'transparent';
    const attrs = ` class="team-badge has-team-logo${sizeClass}" data-logo-bg="${escapeHtml(logo.bg)}" data-logo-kind="${escapeHtml(logo.kind)}" title="${title}" style="--team-bg-color:${logoBg};background:${logoBg}"`;
    return `
      <span${attrs}>
        <img src="${escapeHtml(logo.src)}" alt="" loading="lazy" referrerpolicy="no-referrer"
             onerror="this.style.display='none';this.nextElementSibling.style.display='inline'">
        <span class="team-badge-initials" style="display:none">${initialsValue}</span>
      </span>
    `;
  }
  return `
    <span class="team-badge${sizeClass}" style="--badge-hue:${hue};background:${bgColor};border-color:rgba(255,255,255,0.13);color:#fff" title="${title}">
      ${initialsValue}
    </span>
  `;
};

export { resolveTeamLogo, teamLogoMarkup, teamBadge, initials, teamHue, teamBadgeFallbackSvg };
export const TEAM_LOGO_COUNT = Object.keys(CLUB_FILES).length + Object.keys(F1_EXTERNAL).length;
