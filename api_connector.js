/**
 * api_connector.js
 * ---------------------------------------------------------------------------
 * Capa de acceso a datos de IberiaStats.
 *
 *  1. Catálogo de deportes, ligas y temporadas.
 *  2. Datos locales de respaldo (cargados desde data/*.js).
 *  3. SportsDataService: intenta el backend(/api/stats) y cae al dataset
 *     local ante cualquier error. Cachea en memoria y localStorage.
 *
 * El frontend NUNCA maneja API keys. server.js es el único que conoce las
 * credenciales de Football-Data.org y las APIs externas opcionales.
 * ---------------------------------------------------------------------------
 */

import { FOOTBALL_DATA } from './data/football.js';
import { BASKETBALL_DATA } from './data/basketball.js';
import { HANDBALL_DATA } from './data/handball.js';
import { decorateStandings } from './data/helpers.js';
import { ALL_SEASONS, SEASONS_BY_SPORT } from './data/seasons.js';

/* ========================================================================== */
/* 1. Catálogo                                                                */
/* ========================================================================== */

export { SEASONS_BY_SPORT };
export const SEASONS = ALL_SEASONS;

let availableSeasonsBySport = SEASONS_BY_SPORT;

export const setAvailableSeasons = (seasonsBySport) => {
  if (!seasonsBySport || typeof seasonsBySport !== 'object') return;
  availableSeasonsBySport = seasonsBySport;
};

export const getSeasonsForSport = (sport) => [...(availableSeasonsBySport[sport] ?? [])];
export const isValidSeason = (sport, season) => getSeasonsForSport(sport).includes(season);

export const SPORTS = Object.freeze({
  futbol: {
    id: 'futbol',
    icon: '⚽',
    label: 'Fútbol',
    league: 'Liga EA Sports',
    country: 'España',
    description:
      'Primera División del fútbol español. Clasificación, resultados, goleadores y rendimiento de los 20 equipos.',
    provider: 'Football-Data.org',
    competition: 'PD',
    modules: ['Clasificación', 'Resultados', 'Goleadores', 'Estadísticas de equipos'],
    leaderLabel: 'Goleadores',
    pointsLabel: 'Puntos',
    accent: '#22c55e',
    accent2: '#84cc16',
    theme: 'theme-futbol'
  },
  baloncesto: {
    id: 'baloncesto',
    icon: '🏀',
    label: 'Baloncesto',
    league: 'Liga ACB',
    country: 'España',
    description:
      'Liga Endesa ACB. Fase regular, anotadores, valoración, rebotes, asistencias y resultados por jornada.',
    provider: 'ACB / datos locales',
    competition: 'ACB',
    modules: ['Clasificación', 'Jornadas', 'Anotadores', 'Valoración · Rebotes · Asistencias'],
    leaderLabel: 'Anotadores',
    pointsLabel: 'Victorias',
    accent: '#f97316',
    accent2: '#f59e0b',
    theme: 'theme-baloncesto'
  },
  balonmano: {
    id: 'balonmano',
    icon: '🤾',
    label: 'Balonmano',
    league: 'Liga ASOBAL',
    country: 'España',
    description:
      'Liga ASOBAL de balonmano. Clasificación, jornadas, máximos goleadores y paradas de los porteros.',
    provider: 'ASOBAL / datos locales',
    competition: 'ASOBAL',
    modules: ['Clasificación', 'Jornadas', 'Goleadores', 'Paradas de porteros'],
    leaderLabel: 'Goleadores',
    pointsLabel: 'Puntos',
    accent: '#38bdf8',
    accent2: '#818cf8',
    theme: 'theme-balonmano'
  },
  f1: {
    id: 'f1',
    icon: '🏎️',
    label: 'Fórmula 1',
    league: 'Fórmula 1',
    country: 'Internacional',
    description:
      'Campeonato Mundial de Fórmula 1. Pilotos, escuderías, clasificaciones, resultados de cada Gran Premio y comparador de pilotos.',
    provider: 'Jolpica F1 API',
    competition: 'F1',
    modules: ['Campeonato de pilotos', 'Carreras', 'Comparador', 'Estados de carrera'],
    leaderLabel: 'Pilotos',
    pointsLabel: 'Puntos',
    accent: '#ef4444',
    accent2: '#f59e0b',
    theme: 'theme-f1',
    views: ['overview', 'standings', 'results', 'comparator']
  }
});

export const VIEWS = Object.freeze({
  overview: { id: 'overview', label: 'Resumen', shortLabel: 'Resumen', icon: 'grid' },
  standings: { id: 'standings', label: 'Clasificación', shortLabel: 'Tabla', icon: 'table' },
  results: { id: 'results', label: 'Resultados', shortLabel: 'Jornadas', icon: 'calendar' },
  leaders: { id: 'leaders', label: 'Estadísticas', shortLabel: 'Stats', icon: 'chart' },
  comparator: { id: 'comparator', label: 'Comparador', shortLabel: 'Duelo', icon: 'users' }
});

/* ========================================================================== */
/* 2. Datos locales                                                           */
/* ========================================================================== */

export const LOCAL_DB = Object.freeze({
  'futbol:2022-2023': FOOTBALL_DATA['2022-2023'],
  'futbol:2023-2024': FOOTBALL_DATA['2023-2024'],
  'baloncesto:2022-2023': BASKETBALL_DATA['2022-2023'],
  'baloncesto:2023-2024': BASKETBALL_DATA['2023-2024'],
  'balonmano:2022-2023': HANDBALL_DATA['2022-2023'],
  'balonmano:2023-2024': HANDBALL_DATA['2023-2024']
});

/* ========================================================================== */
/* 3. Utilidades                                                              */
/* ========================================================================== */

const CACHE_PREFIX = 'iberia-stats:cache:v3:';
const MEMORY_TTL = 1000 * 60 * 60 * 6;

const clone = (value) => {
  if (typeof structuredClone === 'function') return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
};

const toNumber = (value, fallback = 0) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};

const normalizeForm = (form) => {
  if (Array.isArray(form)) {
    return form
      .map((item) => {
        const code = String(item).toUpperCase();
        if (code.startsWith('W') || code === 'V') return 'W';
        if (code.startsWith('D') || code === 'E') return 'D';
        if (code.startsWith('L') || code === 'P') return 'L';
        return null;
      })
      .filter(Boolean)
      .slice(-5);
  }

  if (typeof form === 'string') {
    return normalizeForm(form.split(''));
  }

  return [];
};

const normalizeStandings = (rows) => {
  if (!Array.isArray(rows) || !rows.length) return [];

  return decorateStandings(
    rows.map((row, index) => {
      const position = toNumber(row.pos ?? row.position ?? index + 1, index + 1);
      const goalsFor = toNumber(row.goalsFor ?? row.pointsFor ?? row.goals_for);
      const goalsAgainst = toNumber(row.goalsAgainst ?? row.pointsAgainst ?? row.goals_against);

      return {
        pos: position,
        position,
        team: row.team ?? row.teamName ?? row.name ?? `Equipo ${index + 1}`,
        short: row.short ?? row.tla ?? '',
        played: toNumber(row.played ?? row.playedGames ?? row.games),
        won: toNumber(row.won ?? row.wins),
        drawn: toNumber(row.drawn ?? row.draws),
        lost: toNumber(row.lost ?? row.losses),
        goalsFor,
        goalsAgainst,
        pointsFor: toNumber(row.pointsFor ?? goalsFor),
        pointsAgainst: toNumber(row.pointsAgainst ?? goalsAgainst),
        points: toNumber(row.points),
        diff: row.diff != null ? toNumber(row.diff) : goalsFor - goalsAgainst,
        winPct: row.winPct != null ? toNumber(row.winPct) : undefined,
        streak: row.streak,
        logo: row.logo ?? row.crest ?? '',
        color: row.color ?? row.primaryColorHex ?? '',
        form: normalizeForm(row.form)
      };
    })
  );
};

const normalizeResults = (rows) => {
  if (!Array.isArray(rows)) return [];

  return rows.map((row) => ({
    id: row.id ?? row.matchId ?? null,
    round: toNumber(row.round ?? row.matchday ?? row.jornada),
    date: row.date ?? row.utcDate ?? row.kickoff ?? '',
    home: row.home ?? row.homeTeam?.name ?? row.homeTeam ?? 'Local',
    away: row.away ?? row.awayTeam?.name ?? row.awayTeam ?? 'Visitante',
    homeScore: toNumber(row.homeScore ?? row.score?.fullTime?.home ?? row.home_goals),
    awayScore: toNumber(row.awayScore ?? row.score?.fullTime?.away ?? row.away_goals),
    stage: row.stage ?? null,
    phase: row.phase ?? null
  }));
};

const normalizeScorers = (rows, sport) => {
  if (!Array.isArray(rows)) return [];

  return rows.map((row) => {
    const matches = toNumber(row.matches ?? row.playedMatches ?? row.games);
    const goals = toNumber(row.goals ?? row.avg ?? row.points ?? row.value);
    return {
      player: row.player ?? row.name ?? 'Jugador',
      team: row.team ?? row.teamName ?? 'Equipo',
      goals,
      assists: toNumber(row.assists),
      penalties: toNumber(row.penalties),
      matches,
      avg: row.avg != null ? toNumber(row.avg) : matches ? Number((goals / matches).toFixed(1)) : goals,
      total: toNumber(row.total)
    };
  });
};

const normalizeLeaders = (leaders) => {
  if (!leaders || typeof leaders !== 'object') return {};

  return Object.fromEntries(
    Object.entries(leaders).map(([key, rows]) => [
      key,
      Array.isArray(rows)
        ? rows.map((row) => ({
            player: row.player ?? row.name ?? 'Jugador',
            team: row.team ?? row.teamName ?? 'Equipo',
            games: toNumber(row.games ?? row.matches ?? row.playedMatches),
            avg: toNumber(row.avg ?? row.value),
            total: toNumber(row.total)
          }))
        : []
    ])
  );
};

const normalizeGoalkeepers = (rows) => {
  if (!Array.isArray(rows)) return [];

  return rows.map((row) => ({
    player: row.player ?? row.name ?? 'Portero',
    team: row.team ?? row.teamName ?? 'Equipo',
    saves: toNumber(row.saves ?? row.paradas),
    matches: toNumber(row.matches ?? row.games),
    savePct: toNumber(row.savePct ?? row.percentage)
  }));
};

/* ========================================================================== */
/* 4. Fórmula 1                                                               */
/* ========================================================================== */

export const F1_STATUS_CODES = Object.freeze({
  FIN: { code: 'FIN', label: 'FIN', name: 'Finalizado', className: 'f1-status-fin' },
  DNF: { code: 'DNF', label: 'DNF', name: 'No terminó', className: 'f1-status-dnf' },
  DNS: { code: 'DNS', label: 'DNS', name: 'No tomó la salida', className: 'f1-status-dns' },
  DQ: { code: 'DQ', label: 'DQ', name: 'Descalificado', className: 'f1-status-dq' },
  NC: { code: 'NC', label: 'NC', name: 'No clasificado', className: 'f1-status-nc' }
});

export const F1_STATUS_LEGEND = Object.freeze([
  { code: 'FIN', label: 'FIN', description: 'Clasificado y finalizó la carrera.' },
  { code: 'DNF', label: 'DNF', description: 'Abandono; incluye el motivo técnico cuando existe.' },
  { code: 'DNS', label: 'DNS', description: 'No tomó la salida.' },
  { code: 'DQ', label: 'DQ', description: 'Descalificado de la carrera.' },
  { code: 'NC', label: 'NC', description: 'No clasificado al no completar el mínimo exigido.' },
  { code: 'RET', label: 'RET / +1 Lap', description: 'Retirado o vuelta perdida; se normaliza como DNF o FIN.' }
]);

const F1_BASE = 'https://api.jolpi.ca/ergast/f1';
const OPENF1_BASE = 'https://api.openf1.org/v1';
const F1_LOCAL_URL = new URL('./data/f1_historica.json', import.meta.url).href;
const F1_PAGE_SIZE = 100;

const f1DriverName = (driver) =>
  [driver?.givenName, driver?.familyName].filter(Boolean).join(' ') || 'Piloto';

const f1DriverCode = (driver) => {
  const code = String(driver?.code ?? '').trim().toUpperCase();
  if (code) return code;
  const family = String(driver?.familyName ?? '').replace(/[^a-zA-Z]/g, '');
  const given = String(driver?.givenName ?? '').replace(/[^a-zA-Z]/g, '');
  return (family.slice(0, 3) || given.slice(0, 3) || 'DRV').toUpperCase();
};

const f1StatusFrom = (status, positionText) => {
  const raw = String(status ?? '').trim();
  const low = raw.toLowerCase();
  const ptext = String(positionText ?? '').trim().toUpperCase();

  if (ptext === 'D' || ptext === 'E' || low.includes('disqualified') || low.includes('excluded')) {
    return 'DQ';
  }
  if (ptext === 'W' || low.includes('did not start') || low.includes('withdrawn')) {
    return 'DNS';
  }
  if (low.includes('did not qualify') || low.includes('failed to qualify') || low.includes('dnq')) {
    return 'NC';
  }
  if (ptext === 'N' || low.includes('not classified')) {
    return 'NC';
  }
  if (ptext === 'R' || ptext === 'F') {
    return 'DNF';
  }
  if (ptext && /^\d+$/.test(ptext)) {
    return 'FIN';
  }
  if (/\+?\d+\s*lap/i.test(raw) || low.includes('finished') || low.includes('classified')) {
    return 'FIN';
  }
  return 'DNF';
};

const fetchF1Json = async (url, timeoutMs = 9000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
      cache: 'no-store'
    });
    if (!response.ok) throw new Error(`API HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
};

const fetchF1Results = async (season) => {
  const first = await fetchF1Json(`${F1_BASE}/${encodeURIComponent(season)}/results.json?limit=${F1_PAGE_SIZE}&offset=0`);
  const total = toNumber(first?.MRData?.total);
  const pages = [first];
  let offset = F1_PAGE_SIZE;

  while (offset < total && pages.length < 60) {
    pages.push(await fetchF1Json(`${F1_BASE}/${encodeURIComponent(season)}/results.json?limit=${F1_PAGE_SIZE}&offset=${offset}`));
    offset += F1_PAGE_SIZE;
  }

  const byRound = new Map();
  pages.forEach((page) => {
    (page?.MRData?.RaceTable?.Races ?? []).forEach((race) => {
      const round = toNumber(race.round);
      if (!byRound.has(round)) {
        byRound.set(round, { ...race, Results: [] });
      }
      byRound.get(round).Results.push(...(race.Results ?? []));
    });
  });

  return [...byRound.values()].sort((a, b) => toNumber(a.round) - toNumber(b.round));
};

const fetchF1Standings = async (season, kind) => {
  try {
    const payload = await fetchF1Json(`${F1_BASE}/${encodeURIComponent(season)}/${kind}.json?limit=100`);
    const list = payload?.MRData?.StandingsTable?.StandingsLists?.[0];
    if (!list) return [];
    return kind === 'driverstandings' ? list.DriverStandings ?? [] : list.ConstructorStandings ?? [];
  } catch {
    return [];
  }
};

const fetchOpenF1Sessions = async (season) => {
  if (toNumber(season) < 2023) return new Map();
  try {
    const sessions = await fetchF1Json(`${OPENF1_BASE}/sessions?year=${encodeURIComponent(season)}&session_name=Race`, 4500);
    const map = new Map();
    (Array.isArray(sessions) ? sessions : []).forEach((session) => {
      const date = String(session.date_start ?? '').slice(0, 10);
      if (!date) return;
      map.set(date, {
        sessionKey: session.session_key,
        meetingKey: session.meeting_key,
        circuit: session.circuit_short_name ?? null,
        country: session.country_name ?? null
      });
    });
    return map;
  } catch {
    return new Map();
  }
};

const normalizeF1ResultRow = (row) => {
  const driver = row.Driver ?? {};
  const team = row.Constructor ?? {};
  const statusCode = f1StatusFrom(row.status, row.positionText);
  const fastest = row.FastestLap ?? {};
  const time = row.Time?.time ?? null;
  const millis = toNumber(row.Time?.millis);

  return {
    position: toNumber(row.position),
    positionText: String(row.positionText ?? row.position ?? ''),
    code: f1DriverCode(driver),
    driverId: driver.driverId ?? '',
    firstName: driver.givenName ?? '',
    lastName: driver.familyName ?? '',
    name: f1DriverName(driver),
    teamId: team.constructorId ?? '',
    team: team.name ?? '',
    teamNationality: team.nationality ?? '',
    driverNationality: driver.nationality ?? '',
    grid: toNumber(row.grid),
    laps: toNumber(row.laps),
    statusCode,
    status: String(row.status ?? ''),
    points: toNumber(row.points),
    time,
    millis,
    fastestLapRank: toNumber(fastest.rank),
    fastestLapTime: fastest.Time?.time ?? null,
    fastestLapLap: toNumber(fastest.lap),
    fastestLapSpeed: fastest.AverageSpeed?.speed ?? null
  };
};

const normalizeF1Race = (rawRace, season, openF1 = new Map()) => {
  const round = toNumber(rawRace.round);
  const results = (rawRace.Results ?? []).map(normalizeF1ResultRow);
  const fastestResult = results.find((row) => row.fastestLapRank === 1);
  const winner = results.find((row) => row.statusCode === 'FIN' && row.position === 1)
    ?? results.find((row) => row.position === 1)
    ?? null;
  const date = String(rawRace.date ?? '');
  const session = openF1.get(date) ?? null;

  return {
    id: `${season}-${round}`,
    round,
    name: rawRace.raceName ?? `Ronda ${round}`,
    officialName: rawRace.raceName ?? '',
    circuitId: rawRace.Circuit?.circuitId ?? '',
    circuit: rawRace.Circuit?.circuitName ?? '',
    locality: rawRace.Circuit?.Location?.locality ?? '',
    country: rawRace.Circuit?.Location?.country ?? '',
    date,
    time: rawRace.time ?? '',
    url: rawRace.url ?? '',
    roundText: String(rawRace.round ?? ''),
    winner: winner?.name ?? null,
    winningTeam: winner?.team ?? null,
    laps: Math.max(0, ...results.map((row) => row.laps)),
    fastestLap: fastestResult
      ? {
          driverId: fastestResult.driverId,
          code: fastestResult.code,
          name: fastestResult.name,
          team: fastestResult.team,
          lap: fastestResult.fastestLapLap,
          time: fastestResult.fastestLapTime,
          avgSpeed: fastestResult.fastestLapSpeed
        }
      : null,
    openF1: session,
    results
  };
};

const aggregateF1Stats = (races) => {
  const drivers = new Map();
  const teams = new Map();

  const driverEntry = (row) => {
    if (!drivers.has(row.driverId)) {
      drivers.set(row.driverId, {
        driverId: row.driverId,
        code: row.code,
        name: row.name,
        firstName: row.firstName,
        lastName: row.lastName,
        nationality: row.driverNationality,
        teams: [],
        teamIds: [],
        starts: 0,
        finishes: 0,
        dnfs: 0,
        dns: 0,
        dq: 0,
        nc: 0,
        wins: 0,
        podiums: 0,
        poles: 0,
        fastestLaps: 0,
        pointsCalc: 0,
        positionsSum: 0,
        positionsCount: 0,
        gridSum: 0,
        gridCount: 0,
        bestFinish: null
      });
    }
    return drivers.get(row.driverId);
  };

  const teamEntry = (row) => {
    const key = row.teamId || row.team;
    if (!teams.has(key)) {
      teams.set(key, {
        teamId: row.teamId,
        team: row.team,
        nationality: row.teamNationality,
        starts: 0,
        finishes: 0,
        dnfs: 0,
        dns: 0,
        dq: 0,
        nc: 0,
        wins: 0,
        podiums: 0,
        poles: 0,
        fastestLaps: 0,
        pointsCalc: 0
      });
    }
    return teams.get(key);
  };

  races.forEach((race) => {
    race.results.forEach((row) => {
      const driver = driverEntry(row);
      const team = teamEntry(row);

      if (row.team && !driver.teams.includes(row.team)) driver.teams.push(row.team);
      if (row.teamId && !driver.teamIds.includes(row.teamId)) driver.teamIds.push(row.teamId);

      if (row.statusCode !== 'DNS') {
        driver.starts += 1;
        team.starts += 1;
      }

      if (row.statusCode === 'FIN') {
        driver.finishes += 1;
        team.finishes += 1;
        if (row.position > 0) {
          driver.positionsSum += row.position;
          driver.positionsCount += 1;
          driver.bestFinish = driver.bestFinish == null ? row.position : Math.min(driver.bestFinish, row.position);
        }
        if (row.position === 1) {
          driver.wins += 1;
          team.wins += 1;
        }
        if (row.position > 0 && row.position <= 3) {
          driver.podiums += 1;
          team.podiums += 1;
        }
      } else if (row.statusCode === 'DNF') {
        driver.dnfs += 1;
        team.dnfs += 1;
      } else if (row.statusCode === 'DNS') {
        driver.dns += 1;
        team.dns += 1;
      } else if (row.statusCode === 'DQ') {
        driver.dq += 1;
        team.dq += 1;
      } else if (row.statusCode === 'NC') {
        driver.nc += 1;
        team.nc += 1;
      }

      if (row.grid > 0) {
        driver.gridSum += row.grid;
        driver.gridCount += 1;
        if (row.grid === 1) {
          driver.poles += 1;
          team.poles += 1;
        }
      }

      if (row.fastestLapRank === 1) {
        driver.fastestLaps += 1;
        team.fastestLaps += 1;
      }

      driver.pointsCalc += row.points;
      team.pointsCalc += row.points;
    });
  });

  return { drivers, teams };
};

const sortF1Drivers = (drivers) => {
  drivers.sort((a, b) =>
    (b.points - a.points) ||
    (b.wins - a.wins) ||
    ((a.position || 999) - (b.position || 999)) ||
    a.name.localeCompare(b.name)
  );
  drivers.forEach((driver, index) => {
    if (!driver.position) driver.position = index + 1;
    driver.pos = driver.position;
    driver.positionText = String(driver.position);
  });
  return drivers;
};

const sortF1Constructors = (constructors) => {
  constructors.sort((a, b) =>
    (b.points - a.points) ||
    (b.wins - a.wins) ||
    ((a.position || 999) - (b.position || 999)) ||
    a.team.localeCompare(b.team)
  );
  constructors.forEach((constructor, index) => {
    if (!constructor.position) constructor.position = index + 1;
    constructor.pos = constructor.position;
    constructor.positionText = String(constructor.position);
  });
  return constructors;
};

const buildF1Drivers = (standings, races) => {
  const { drivers: stats } = aggregateF1Stats(races);
  const drivers = standings.map((row) => {
    const driver = row.Driver ?? {};
    const teams = (row.Constructors ?? []).map((team) => team.name).filter(Boolean);
    const teamIds = (row.Constructors ?? []).map((team) => team.constructorId).filter(Boolean);
    const computed = stats.get(driver.driverId) ?? {};
    return {
      position: toNumber(row.position),
      pos: toNumber(row.position),
      positionText: String(row.positionText ?? row.position ?? ''),
      driverId: driver.driverId ?? '',
      code: f1DriverCode(driver),
      name: f1DriverName(driver),
      firstName: driver.givenName ?? '',
      lastName: driver.familyName ?? '',
      nationality: driver.nationality ?? '',
      team: teams.at(-1) ?? computed.teams?.at(-1) ?? '',
      teamId: teamIds.at(-1) ?? computed.teamIds?.at(-1) ?? '',
      teams: teams.length ? teams : computed.teams ?? [],
      teamIds: teamIds.length ? teamIds : computed.teamIds ?? [],
      points: toNumber(row.points),
      wins: toNumber(row.wins, computed.wins ?? 0),
      podiums: computed.podiums ?? 0,
      poles: computed.poles ?? 0,
      fastestLaps: computed.fastestLaps ?? 0,
      starts: computed.starts ?? 0,
      finishes: computed.finishes ?? 0,
      dnfs: computed.dnfs ?? 0,
      dns: computed.dns ?? 0,
      dq: computed.dq ?? 0,
      nc: computed.nc ?? 0,
      avgGrid: computed.gridCount ? Number((computed.gridSum / computed.gridCount).toFixed(2)) : null,
      avgFinish: computed.positionsCount ? Number((computed.positionsSum / computed.positionsCount).toFixed(2)) : null,
      bestFinish: computed.bestFinish ?? null
    };
  });

  const known = new Set(drivers.map((driver) => driver.driverId));
  stats.forEach((computed, driverId) => {
    if (known.has(driverId)) return;
    drivers.push({
      position: 0,
      pos: 0,
      positionText: '—',
      driverId,
      code: computed.code,
      name: computed.name,
      firstName: computed.firstName,
      lastName: computed.lastName,
      nationality: computed.nationality,
      team: computed.teams.at(-1) ?? '',
      teamId: computed.teamIds.at(-1) ?? '',
      teams: computed.teams,
      teamIds: computed.teamIds,
      points: Number(computed.pointsCalc.toFixed(1)),
      wins: computed.wins,
      podiums: computed.podiums,
      poles: computed.poles,
      fastestLaps: computed.fastestLaps,
      starts: computed.starts,
      finishes: computed.finishes,
      dnfs: computed.dnfs,
      dns: computed.dns,
      dq: computed.dq,
      nc: computed.nc,
      avgGrid: computed.gridCount ? Number((computed.gridSum / computed.gridCount).toFixed(2)) : null,
      avgFinish: computed.positionsCount ? Number((computed.positionsSum / computed.positionsCount).toFixed(2)) : null,
      bestFinish: computed.bestFinish
    });
  });

  return sortF1Drivers(drivers);
};

const buildF1Constructors = (standings, races) => {
  const { teams: stats } = aggregateF1Stats(races);
  const constructors = standings.map((row) => {
    const team = row.Constructor ?? {};
    const computed = stats.get(team.constructorId) ?? {};
    return {
      position: toNumber(row.position),
      pos: toNumber(row.position),
      positionText: String(row.positionText ?? row.position ?? ''),
      teamId: team.constructorId ?? '',
      team: team.name ?? computed.team ?? '',
      nationality: team.nationality ?? computed.nationality ?? '',
      points: toNumber(row.points),
      wins: toNumber(row.wins, computed.wins ?? 0),
      podiums: computed.podiums ?? 0,
      poles: computed.poles ?? 0,
      fastestLaps: computed.fastestLaps ?? 0,
      starts: computed.starts ?? 0,
      finishes: computed.finishes ?? 0,
      dnfs: computed.dnfs ?? 0,
      dns: computed.dns ?? 0,
      dq: computed.dq ?? 0,
      nc: computed.nc ?? 0
    };
  });

  const known = new Set(constructors.map((constructor) => constructor.teamId));
  stats.forEach((computed, key) => {
    if (known.has(key)) return;
    constructors.push({
      position: 0,
      pos: 0,
      positionText: '—',
      teamId: computed.teamId,
      team: computed.team,
      nationality: computed.nationality,
      points: Number(computed.pointsCalc.toFixed(1)),
      wins: computed.wins,
      podiums: computed.podiums,
      poles: computed.poles,
      fastestLaps: computed.fastestLaps,
      starts: computed.starts,
      finishes: computed.finishes,
      dnfs: computed.dnfs,
      dns: computed.dns,
      dq: computed.dq,
      nc: computed.nc
    });
  });

  return sortF1Constructors(constructors);
};

const normalizeF1Remote = (season, results, driverStandings, constructorStandings, openF1) => {
  const races = results.map((race) => normalizeF1Race(race, season, openF1));
  const drivers = buildF1Drivers(driverStandings, races);
  const constructors = buildF1Constructors(constructorStandings, races);
  const latestRace = races.at(-1) ?? null;
  const champion = drivers[0] ?? null;
  const championTeam = constructors[0] ?? null;

  return {
    season,
    meta: {
      season,
      raceCount: races.length,
      roundCount: races.length,
      driverCount: drivers.length,
      teamCount: constructors.length,
      champion: champion?.name ?? null,
      championTeam: champion?.team ?? null,
      championPoints: champion?.points ?? 0,
      championWins: champion?.wins ?? 0,
      constructorChampion: championTeam?.team ?? null,
      latestRound: latestRace?.round ?? 0,
      latestRace: latestRace?.name ?? null,
      latestDate: latestRace?.date ?? null,
      fastestLaps: races.filter((race) => race.fastestLap).length,
      openF1Sessions: races.filter((race) => race.openF1?.sessionKey).length
    },
    races,
    drivers,
    standings: drivers,
    constructors
  };
};

const normalizeLocalF1 = (local, season, source = 'local', fallbackReason = null) => {
  if (!local) throw new Error('No hay datos locales de F1 para esta temporada');
  const dataset = clone(local);
  const meta = {
    ...(dataset.meta ?? {}),
    sport: 'f1',
    sportLabel: SPORTS.f1.label,
    league: SPORTS.f1.league,
    season,
    description: SPORTS.f1.description,
    provider: SPORTS.f1.provider,
    source,
    fallbackReason
  };
  const drivers = dataset.drivers ?? dataset.standings ?? [];
  return {
    ...dataset,
    season,
    meta,
    races: dataset.races ?? [],
    drivers,
    standings: drivers,
    constructors: dataset.constructors ?? []
  };
};

/* ========================================================================== */
/* 5. Servicio de datos                                                       */
/* ========================================================================== */

export class SportsDataService {
  constructor(options = {}) {
    this.config = {
      statsEndpoint: '/api/stats',
      remoteEnabled: true,
      timeoutMs: 5000,
      cacheTtlMs: MEMORY_TTL,
      ...options
    };
    this.memoryCache = new Map();
    this.f1LocalPromise = null;
    this.lastResolution = null;
  }

  configure(options = {}) {
    this.config = { ...this.config, ...options };
    this.memoryCache.clear();
  }

  getSports() {
    return Object.values(SPORTS);
  }

  getSeasons() {
    return [...new Set(Object.values(availableSeasonsBySport).flat())].sort().reverse();
  }

  getSeasonsForSport(sport) {
    return getSeasonsForSport(sport);
  }

  hasLocalDataset(sport, season) {
    if (sport === 'f1') return isValidSeason(sport, season);
    return Boolean(LOCAL_DB[`${sport}:${season}`]);
  }

  getLocalDataset(sport, season) {
    if (sport === 'f1') return null;
    const local = LOCAL_DB[`${sport}:${season}`];
    return local ? clone(local) : null;
  }

  /**
   * Punto de entrada único para la UI.
   * Devuelve siempre un dataset válido o lanza un error controlado.
   */
  async getDataset(sport, season, options = {}) {
    if (!SPORTS[sport] || !isValidSeason(sport, season)) {
      throw new Error(`Combinación no disponible: ${sport} / ${season}`);
    }

    if (sport === 'f1') {
      return this.getF1Dataset(season, options);
    }

    const key = `${sport}:${season}`;
    const local = LOCAL_DB[key] ?? null;

    const forceRefresh = Boolean(options.forceRefresh);

    if (!forceRefresh) {
      const memory = this.memoryCache.get(key);
      if (memory && Date.now() - memory.savedAt < this.config.cacheTtlMs) {
        this.lastResolution = memory.resolution;
        return clone(memory.data);
      }

      const stored = this.readCache(key);
      if (stored) {
        this.memoryCache.set(key, {
          data: stored.data,
          savedAt: stored.savedAt,
          resolution: stored.data.meta
        });
        this.lastResolution = stored.data.meta;
        return clone(stored.data);
      }
    }

    let dataset = null;
    let fallbackReason = null;
    let remoteAttempted = false;

    if (this.config.remoteEnabled) {
      remoteAttempted = true;
      try {
        const remote = await this.fetchRemote(sport, season);
        dataset = this.normalizeDataset(remote, local, sport, season);
        if (dataset.meta.source === 'local') {
          fallbackReason = dataset.meta.fallbackReason || 'Proveedor externo sin configurar';
        }
      } catch (error) {
        fallbackReason = error.message || 'Error de conexión con la API';
      }
    } else {
      fallbackReason = 'Modo local activado en la configuración';
    }

    if (!dataset) {
      if (!local) {
        throw new Error(
          fallbackReason
            ? `No se pudo cargar el archivo histórico: ${fallbackReason}`
            : 'No hay datos disponibles para esta temporada'
        );
      }

      dataset = this.normalizeDataset(clone(local), local, sport, season);
      dataset.meta.source = 'local';
      dataset.meta.provider = local.meta.provider;
      dataset.meta.fallbackReason = fallbackReason
        ? `Respaldo local (${fallbackReason})`
        : 'Respaldo local';
    }

    dataset.meta.fetchedAt = new Date().toISOString();
    dataset.meta.cacheTtlMs = this.config.cacheTtlMs;

    const resolution = {
      source: dataset.meta.source,
      provider: dataset.meta.provider,
      fallbackReason: dataset.meta.fallbackReason ?? null,
      fetchedAt: dataset.meta.fetchedAt
    };

    this.lastResolution = resolution;
    this.memoryCache.set(key, {
      data: clone(dataset),
      savedAt: Date.now(),
      resolution
    });
    this.writeCache(key, dataset, resolution);

    return dataset;
  }

  async loadF1LocalSeason(season) {
    if (!this.f1LocalPromise) {
      this.f1LocalPromise = fetch(F1_LOCAL_URL, {
        headers: { Accept: 'application/json' }
      }).then((response) => {
        if (!response.ok) throw new Error(`Respaldo F1 HTTP ${response.status}`);
        return response.json();
      }).catch((error) => {
        this.f1LocalPromise = null;
        throw new Error(`No se pudo cargar data/f1_historica.json: ${error.message}`);
      });
    }

    const payload = await this.f1LocalPromise;
    const dataset = payload?.seasons?.[String(season)];
    if (!dataset) throw new Error(`Sin respaldo local para F1 ${season}`);
    return dataset;
  }

  async fetchF1Remote(season) {
    const [results, driverStandings, constructorStandings, openF1] = await Promise.all([
      fetchF1Results(season),
      fetchF1Standings(season, 'driverstandings'),
      fetchF1Standings(season, 'constructorstandings'),
      fetchOpenF1Sessions(season)
    ]);

    if (!results.length) {
      throw new Error('Jolpica no devolvió carreras para esta temporada');
    }

    return normalizeF1Remote(season, results, driverStandings, constructorStandings, openF1);
  }

  async getF1Dataset(season, options = {}) {
    const key = `f1:${season}`;
    const forceRefresh = Boolean(options.forceRefresh);

    if (!forceRefresh) {
      const memory = this.memoryCache.get(key);
      if (memory && Date.now() - memory.savedAt < this.config.cacheTtlMs) {
        this.lastResolution = memory.resolution;
        return clone(memory.data);
      }

      const stored = this.readCache(key);
      if (stored) {
        this.memoryCache.set(key, {
          data: stored.data,
          savedAt: stored.savedAt,
          resolution: stored.data.meta
        });
        this.lastResolution = stored.data.meta;
        return clone(stored.data);
      }
    }

    let dataset = null;
    let fallbackReason = null;
    let remoteAttempted = false;

    if (this.config.remoteEnabled) {
      remoteAttempted = true;
      try {
        dataset = await this.fetchF1Remote(season);
        dataset.meta.source = 'api';
        dataset.meta.provider = 'Jolpica F1 API · OpenF1';
      } catch (error) {
        fallbackReason = error.message || 'Error de conexión con la API de F1';
      }
    } else {
      fallbackReason = 'Modo local activado en la configuración';
    }

    if (!dataset) {
      let local = null;
      let localError = null;

      try {
        local = await this.loadF1LocalSeason(season);
      } catch (error) {
        localError = error;
      }

      if (!local) {
        throw new Error(
          fallbackReason
            ? `No se pudo cargar F1 ${season}: ${fallbackReason}${localError ? ` · ${localError.message}` : ''}`
            : 'No hay datos disponibles para esta temporada de F1'
        );
      }

      dataset = normalizeLocalF1(local, season, 'local', fallbackReason);
      dataset.meta.provider = 'Jolpica F1 API · respaldo local';
    }

    if (remoteAttempted && fallbackReason && !dataset.meta.fallbackReason) {
      dataset.meta.fallbackReason = fallbackReason;
    }

    dataset.meta.fetchedAt = new Date().toISOString();
    dataset.meta.cacheTtlMs = this.config.cacheTtlMs;

    const resolution = {
      source: dataset.meta.source,
      provider: dataset.meta.provider,
      fallbackReason: dataset.meta.fallbackReason ?? null,
      fetchedAt: dataset.meta.fetchedAt
    };

    this.lastResolution = resolution;
    this.memoryCache.set(key, {
      data: clone(dataset),
      savedAt: Date.now(),
      resolution
    });
    this.writeCache(key, dataset, resolution);

    return dataset;
  }

  /**
   * Consulta el backend normalizado. El backend es el que habla con
   * Football-Data.org / APIs externas y devuelve siempre nuestro contrato.
   */
  async fetchRemote(sport, season) {
    if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
      throw new Error('Sin backend: la app se está abriendo mediante file://');
    }

    const base = String(this.config.statsEndpoint).replace(/\/+$/, '');
    const url = `${base}/${encodeURIComponent(sport)}/${encodeURIComponent(season)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.config.timeoutMs);

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
        cache: 'no-store'
      });

      if (!response.ok) {
        throw new Error(`API HTTP ${response.status}`);
      }

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('La API no devolvió JSON');
      }

      const payload = await response.json();
      if (!payload || !Array.isArray(payload.standings) || !payload.standings.length) {
        throw new Error('Respuesta de API sin clasificación válida');
      }

      return payload;
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * Normaliza y completa la respuesta remota con los extras locales
   * (por ejemplo, estadísticas de equipo de fútbol que Football-Data no da).
   */
  normalizeDataset(payload, local, sport, season) {
    const localData = local ?? {};
    const meta = {
      ...(localData.meta ?? {}),
      ...(payload.meta || {}),
      sport,
      sportLabel: SPORTS[sport].label,
      league: SPORTS[sport].league,
      season
    };

    if (!meta.source) {
      meta.source = payload.meta?.source === 'local' ? 'local' : 'api';
    }

    const remoteStandings = normalizeStandings(payload.standings ?? []);
    const standings = remoteStandings.length
      ? remoteStandings
      : normalizeStandings(localData.standings ?? []);

    const results = normalizeResults(payload.results ?? localData.results ?? []);
    const remoteScorers = normalizeScorers(payload.scorers ?? [], sport);
    const scorers = remoteScorers.length
      ? remoteScorers
      : normalizeScorers(localData.scorers ?? [], sport);

    const leaders = normalizeLeaders(payload.leaders ?? localData.leaders ?? {});
    const remoteGoalkeepers = normalizeGoalkeepers(payload.goalkeepers ?? []);
    const goalkeepers = remoteGoalkeepers.length
      ? remoteGoalkeepers
      : normalizeGoalkeepers(localData.goalkeepers ?? []);

    const remoteTeamStats = Array.isArray(payload.teamStats) && payload.teamStats.length
      ? payload.teamStats
      : null;

    return {
      ...localData,
      ...payload,
      meta,
      standings,
      results,
      scorers,
      leaders,
      goalkeepers,
      teamStats: remoteTeamStats || localData.teamStats || []
    };
  }

  readCache(key) {
    const storage = this.getStorage();
    if (!storage) return null;

    try {
      const raw = storage.getItem(CACHE_PREFIX + key);
      if (!raw) return null;

      const parsed = JSON.parse(raw);
      if (!parsed?.savedAt || !parsed?.data) {
        storage.removeItem(CACHE_PREFIX + key);
        return null;
      }

      if (Date.now() - parsed.savedAt > this.config.cacheTtlMs) {
        storage.removeItem(CACHE_PREFIX + key);
        return null;
      }

      return parsed;
    } catch {
      return null;
    }
  }

  writeCache(key, data, resolution) {
    const storage = this.getStorage();
    if (!storage) return;

    try {
      const serialized = JSON.stringify({ savedAt: Date.now(), resolution, data });
      if (serialized.length > 1_500_000) return;
      storage.setItem(CACHE_PREFIX + key, serialized);
    } catch {
      /* Cuota llena o almacenamiento bloqueado: la app sigue funcionando. */
    }
  }

  clearCache() {
    this.memoryCache.clear();
    const storage = this.getStorage();
    if (!storage) return;

    try {
      Object.keys(storage)
        .filter((key) => key.startsWith(CACHE_PREFIX))
        .forEach((key) => storage.removeItem(key));
    } catch {
      /* Noop */
    }
  }

  getStorage() {
    try {
      return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
    } catch {
      return null;
    }
  }
}

export const sportsDataService = new SportsDataService();
export default sportsDataService;
