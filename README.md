# IberiaStats

Dashboard estático de estadísticas deportivas para fútbol (Liga EA Sports), baloncesto (Liga ACB), balonmano (Liga ASOBAL) y Fórmula 1.

La aplicación es una SPA sin build: HTML, Tailwind CDN, CSS propio y módulos ES6. Funciona en GitHub Pages y mantiene un respaldo local para que ninguna consulta quede vacía si una API falla.

## Estructura

```text
.
├── index.html                 # Formulario, dashboard, modal y contenedores
├── app.js                     # Enrutado, vistas, modal y comparador
├── api_connector.js           # Catálogo, APIs, caché y fallback
├── styles.css                 # Identidad visual, estados F1 y comparador
├── server.js                  # Servidor opcional para APIs y archivos
├── data/
│   ├── seasons.js             # Temporadas disponibles por deporte
│   ├── f1_historica.json      # Respaldo F1 1950–2025
│   ├── football.js
│   ├── basketball.js
│   └── handball.js
├── IberiaStats-logo.png
└── README.md
```

Los archivos `app.js`, `api_connector.js` y `styles.css` están en la raíz para conservar las rutas actuales del proyecto y su compatibilidad con GitHub Pages. No se duplican en `js/` ni `css/`.

## Ejecución local

```bash
npm install
npm start
```

Abrir `http://localhost:3000`.

También se puede servir la carpeta con cualquier servidor estático. Hace falta HTTP(S), no `file://`, porque la app usa módulos ES y `fetch`.

## Fórmula 1

### Temporadas y navegación

- Temporadas disponibles: **1950–2025**, agrupadas por décadas en el selector.
- El dashboard conserva el botón **Cambiar consulta** para volver al formulario.
- Vistas F1: **Resumen**, **Clasificación**, **Resultados** y **Comparador**.

### Fuentes gratuitas

1. **Jolpica F1 API** · `https://api.jolpi.ca/ergast/f1/`
   - Calendario, resultados por carrera, clasificación de pilotos y constructores.
   - La app pagina automáticamente los resultados de 100 en 100.
2. **OpenF1 API** · `https://api.openf1.org/v1/`
   - Enriquecimiento opcional de sesiones desde 2023.
   - Si OpenF1 falla o no responde, la app continúa solo con Jolpica.
3. **Respaldo local** · `data/f1_historica.json`
   - Se usa si Jolpica falla, tarda, alcanza un límite o el modo local está activo.
   - Incluye 76 temporadas, 1.149 carreras y 25.873 filas de resultados.

### Caché

- Prefijo: `iberia-stats:cache:v3:`.
- Memoria y `localStorage`, TTL de 6 horas.
- Solo se guardan datasets de menos de 1,5 MB; si la cuota está llena, la app sigue funcionando.
- El JSON histórico completo no se guarda en caché: se carga una vez y se reutiliza en memoria durante la sesión.

### Estados normalizados

| Código | Significado | Tratamiento |
| --- | --- | --- |
| `FIN` / `1`, `2`, `3`... | Finalizó y quedó clasificado | Se conserva la posición |
| `DNF` | Did Not Finish | Abandono; se muestra el motivo si existe |
| `DNS` | Did Not Start | No tomó la salida |
| `DQ` | Disqualified | Descalificado |
| `NC` | Not Classified | No completó el mínimo para clasificar |
| `RET` / `+1 Lap` | Retirado / vuelta perdida | Se normaliza como `DNF` o `FIN`, conservando el estado original |

Los estados se muestran con insignias y una leyenda en las vistas de F1.

### Carreras y modal

Cada tarjeta de carrera muestra:

- Ronda, Gran Premio, circuito, país y fecha.
- Podio y clasificación completa.
- Parrilla de salida, vueltas, tiempo/diferencia, puntos y estado.
- Vuelta rápida cuando la fuente la conserva.

Al hacer clic se abre el modal con la ficha completa. Se cierra con el botón de cerrar, `ESC` o clic en el fondo.

### Comparador

Permite elegir dos pilotos distintos de la temporada:

- Escudería(s), puntos y posición final.
- Victorias, podios, poles y vueltas rápidas.
- Salidas, carreras finalizadas y abandonos/incidencias (`DNF`, `DNS`, `DQ`, `NC`).
- Media de posición de llegada y mejor resultado.
- Barras comparativas y selección automática de un segundo piloto válido si se repite el mismo.

## Datos locales

Cada temporada de F1 en `data/f1_historica.json` sigue este contrato resumido:

```json
{
  "meta": { "season": 2025, "raceCount": 24, "driverCount": 21 },
  "races": [
    {
      "id": "2025-1",
      "round": 1,
      "name": "Australian Grand Prix",
      "circuit": "Albert Park Grand Prix Circuit",
      "country": "Australia",
      "date": "2025-03-16",
      "winner": "Lando Norris",
      "fastestLap": { "code": "NOR", "name": "Lando Norris", "time": "1:22.167" },
      "results": [
        {
          "position": 1,
          "code": "NOR",
          "driverId": "norris",
          "name": "Lando Norris",
          "team": "McLaren",
          "grid": 1,
          "laps": 57,
          "statusCode": "FIN",
          "status": "Finished",
          "points": 25,
          "time": "1:42:06.304"
        }
      ]
    }
  ],
  "drivers": [],
  "constructors": []
}
```

Los pilotos incluyen puntos, victorias, podios, poles, vueltas rápidas, salidas, finalizaciones, DNF, DNS, DQ, NC, media de parrilla, media de llegada y mejor resultado.

## GitHub Pages

1. Subir el repositorio a GitHub.
2. Settings → Pages → Source: `Deploy from a branch`.
3. Elegir la rama principal y la carpeta `/ (root)`.
4. Publicar. No hay paso de build.

`index.html` usa rutas relativas, hash routing (`#/liga/f1/2025/results`) y `fetch` a APIs con CORS. Si una API no está disponible desde el navegador, entra el JSON local.

## Logos de equipos y escuderías

Todos los equipos de fútbol (Liga EA Sports), baloncesto (Liga ACB) y balonmano (Liga ASOBAL), así como las escuderías de Fórmula 1 de todas las temporadas disponibles, muestran su escudo o logotipo en clasificación, resultados, detalle de carrera/partido, modal y comparador de pilotos.

### Archivos

- `data/team-logos.js` — módulo centralizado que resuelve el logo de cualquier equipo/escudería de forma determinista y tolerante a variaciones de nombre (acentos, mayúsculas, patrocinadores, sufijos tipo "CF", "SAD", "BC", etc.).
- `data/team_logos_map.json` — mapeo estructurado por deporte, temporada y equipo/escudería con la ruta de referencia de cada logo y las iniciales de fallback.
- `assets/logos/<deporte>/<slug>.(png|svg|webp)` — archivos de logo locales para máxima velocidad y compatibilidad con GitHub Pages.

### Orden de resolución

1. **Ruta local** en el repositorio (`assets/logos/...`).
2. **URL externa pública** (Wikimedia / logos oficiales) cuando corresponde.
3. **Fallback automático**: insignia SVG generada con las iniciales del club/escudería y un color distintivo derivado de su nombre. Si una imagen externa falla (`onerror`), se sustituye inmediatamente por la insignia, por lo que no hay imágenes rotas.

### Añadir o sustituir un escudo

1. Coloca el archivo en `assets/logos/<deporte>/<nombre-en-minusculas-sin-acentos>.(png|svg|webp)`.
2. Añade la entrada en `data/team-logos.js` (`CLUB_FILES` para clubes, `F1_EXTERNAL` para escuderías históricas o URL externas).
3. Actualiza `data/team_logos_map.json` si deseas documentar el mapeo por temporada.
4. Recarga la página; el sistema lo detecta automáticamente.

## API opcional

`server.js` expone los archivos estáticos, `/api/config` y el endpoint de detalle de partidos. F1 se resuelve desde el navegador con Jolpica/OpenF1 y el fallback local; no requiere claves ni configuración adicional.
