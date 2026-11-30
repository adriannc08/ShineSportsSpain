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

const escapeHtmlForSvg = (value) =>
  String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const CLUB_FILES = {
  // Fútbol (Liga EA Sports) — escudos oficiales locales
  'fc-barcelona': 'assets/logos/football/fc-barcelona.png',
  'real-madrid': 'assets/logos/football/real-madrid.png',
  'atletico-madrid': 'assets/logos/football/atletico-madrid.png',
  'real-sociedad': 'assets/logos/football/real-sociedad.png',
  'villarreal': 'assets/logos/football/villarreal.png',
  'real-betis': 'assets/logos/football/real-betis.png',
  'osasuna': 'assets/logos/football/osasuna.png',
  'athletic-club': 'assets/logos/football/athletic-club.png',
  'mallorca': 'assets/logos/football/mallorca.png',
  'girona': 'assets/logos/football/girona.png',
  'rayo-vallecano': 'assets/logos/football/rayo-vallecano.png',
  'sevilla': 'assets/logos/football/sevilla.png',
  'celta-vigo': 'assets/logos/football/celta-vigo.png',
  'valencia': 'assets/logos/football/valencia.png',
  'getafe': 'assets/logos/football/getafe.png',
  'almeria': 'assets/logos/football/almeria.png',
  'cadiz': 'assets/logos/football/cadiz.png',
  'valladolid': 'assets/logos/football/valladolid.png',
  'espanyol': 'assets/logos/football/espanyol.png',
  'elche': 'assets/logos/football/elche.png',
  'alaves': 'assets/logos/football/alaves.png',
  'las-palmas': 'assets/logos/football/las-palmas.png',
  'granada': 'assets/logos/football/granada.png',

  // Baloncesto (Liga ACB) — escudos oficiales locales
  'baskonia': 'assets/logos/basketball/baskonia.png',
  'baxi-manresa': 'assets/logos/basketball/baxi-manresa.png',
  'basquet-girona': 'assets/logos/basketball/basquet-girona.png',
  'casademont-zaragoza': 'assets/logos/basketball/casademont-zaragoza.png',
  'gran-canaria': 'assets/logos/basketball/gran-canaria.png',
  'joventut-badalona': 'assets/logos/basketball/joventut-badalona.png',
  'lenovo-tenerife': 'assets/logos/basketball/lenovo-tenerife.png',
  'monbus-obradoiro': 'assets/logos/basketball/monbus-obradoiro.png',
  'morabanc-andorra': 'assets/logos/basketball/morabanc-andorra.png',
  'real-betis-baloncesto': 'assets/logos/basketball/real-betis-baloncesto.png',
  'rio-breogan': 'assets/logos/basketball/rio-breogan.png',
  'surne-bilbao-basket': 'assets/logos/basketball/surne-bilbao-basket.png',
  'ucam-murcia': 'assets/logos/basketball/ucam-murcia.png',
  'unicaja': 'assets/logos/basketball/unicaja.png',
  'valencia-basket': 'assets/logos/basketball/valencia-basket.png',
  'coviran-granada': 'assets/logos/basketball/coviran-granada.png',
  'fuenlabrada': 'assets/logos/basketball/fuenlabrada.png',
  'zunder-palencia': 'assets/logos/basketball/zunder-palencia.png',

  // Balonmano (Liga ASOBAL) — escudos oficiales locales
  'fraikin-bm-granollers': 'assets/logos/handball/fraikin-bm-granollers.svg',
  'bidasoa-irun': 'assets/logos/handball/bidasoa-irun.svg',
  'bm-benidorm': 'assets/logos/handball/bm-benidorm.png',
  'logrono-la-rioja': 'assets/logos/handball/logrono-la-rioja.svg',
  'ademar-leon': 'assets/logos/handball/ademar-leon.svg',
  'bm-cuenca': 'assets/logos/handball/bm-cuenca.svg',
  'helvetia-anaitasuna': 'assets/logos/handball/helvetia-anaitasuna.svg',
  'bada-huesca': 'assets/logos/handball/bada-huesca.png',
  'frigorificos-morrazo': 'assets/logos/handball/frigorificos-morrazo.svg',
  'angel-ximenez-puente-genil': 'assets/logos/handball/angel-ximenez-puente-genil.svg',
  'bathco-torrelavega': 'assets/logos/handball/bathco-torrelavega.svg',
  'nava': 'assets/logos/handball/nava.svg',
  'atletico-valladolid': 'assets/logos/handball/atletico-valladolid.svg',
  'cangas': 'assets/logos/handball/cangas.svg',
  'sinfin': 'assets/logos/handball/sinfin.png',
  'guadalajara': 'assets/logos/handball/guadalajara.png',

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

const resolveTeamLogo = (name) => {
  const key = normalize(name);
  const alias = F1_ALIASES[key];
  const canonical = alias ?? key;

  const entry = CLUB_LOGOS.get(canonical);
  if (entry) return { src: entry.src, kind: entry.kind, bg: DARK_LOGOS.has(canonical) ? 'dark' : entry.bg };

  let base = Object.keys(CLUB_FILES).find((candidate) => canonical === candidate || canonical.startsWith(`${candidate}-`));
  if (!base) {
    const part = canonical.split('-').find((p) => CLUB_FILES[p]);
    if (part) base = part;
  }
  if (base) {
    const entry = CLUB_LOGOS.get(base);
    return { src: entry.src, kind: entry.kind, bg: DARK_LOGOS.has(base) ? 'dark' : entry.bg };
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
  const fallback = teamBadgeFallbackSvg(initialsValue, teamHue(name));

  if (resolved) {
    const src = typeof resolved === 'string' ? resolved : resolved.src;
    const attrs = typeof resolved === 'string'
      ? ` class="${size} team-logo" title="${title}"`
      : ` class="${size} team-logo has-team-logo" data-logo-bg="${escapeHtml(resolved.bg)}" data-logo-kind="${escapeHtml(resolved.kind)}" title="${title}"`;
    return `
      <span${attrs}>
        <img src="${escapeHtml(src)}" alt="" loading="lazy" referrerpolicy="no-referrer"
             onerror="this.parentElement.innerHTML='<span class=\\'team-logo-fallback\\' style=\\'background:${escapeHtml(`hsl(${teamHue(name)},62%,42%)`)};color:#fff;border:1px solid rgba(255,255,255,0.2);display:flex;align-items:center;justify-center;width:100%;height:100%;font-family:monospace;font-size:10px;font-weight:700\\'>${initialsValue}</span>'">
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
    const attrs = ` class="team-badge has-team-logo${sizeClass}" data-logo-bg="${escapeHtml(logo.bg)}" data-logo-kind="${escapeHtml(logo.kind)}" title="${title}"`;
    return `
      <span${attrs}>
        <img src="${escapeHtml(logo.src)}" alt="" loading="lazy" referrerpolicy="no-referrer"
             onerror="this.parentElement.innerHTML='<span class=\\'team-badge-fallback\\' style=\\'background:${bgColor};color:#fff;border:1px solid rgba(255,255,255,0.2);display:flex;align-items:center;justify-content:center;width:100%;height:100%;font-family:monospace;font-size:8px;font-weight:700\\'>${initialsValue}</span>'">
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
