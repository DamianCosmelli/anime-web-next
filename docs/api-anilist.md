# Integración con AniList

Toda la aplicación obtiene datos de **AniList GraphQL**
(`https://graphql.anilist.co`) a través de un único módulo:
`src/services/anilistService.ts`. La URL vive en `src/config/api.ts`.

```ts
export const ANILIST_URL = 'https://graphql.anilist.co';
```

> **Histórico:** hasta septiembre de 2026 la app usaba la API REST de Jikan
> (`api.jikan.moe/v4`). Jikan dejó de responder de forma fiable y fue retirado del
> proyecto. Ver [incidentes.md](./incidentes.md).

## Petición

AniList solo expone GraphQL por `POST`:

```ts
fetch(ANILIST_URL, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  body: JSON.stringify({ query: MEDIA_QUERY, variables }),
});
```

- Si `response.ok` es `false` → `Error fetching data (<status>)`.
- Si la respuesta trae `errors` → `Error fetching data (<mensaje GraphQL>)`.
- Si no, se lee `json.data.Page`.

## Query

`MEDIA_QUERY` pide una página de `media` con los campos que consume la UI:

```graphql
query ($page: Int, $perPage: Int, $season: MediaSeason, $seasonYear: Int,
       $format: MediaFormat, $status: MediaStatus, $sort: [MediaSort], $search: String) {
  Page(page: $page, perPage: $perPage) {
    pageInfo { total currentPage lastPage hasNextPage perPage }
    media(
      season: $season
      seasonYear: $seasonYear
      format: $format
      status: $status
      sort: $sort
      search: $search
      type: ANIME
      isAdult: false
    ) {
      id
      idMal
      title { romaji english native }
      coverImage { large medium }
      trailer { id site thumbnail }
      episodes
      duration
      format
      source
      status
      season
      seasonYear
      startDate { year month day }
      averageScore
      rankings { rank type allTime }
      description
    }
  }
}
```

**Regla importante:** solo se envían las variables con valor. AniList interpreta
un `null` explícito como filtro activo y devuelve listas vacías; por eso
`queryMedia` construye el objeto `variables` condicionalmente.

## Consultas públicas

| Función | Filtros | Orden | Uso |
| --- | --- | --- | --- |
| `animeTv(page, perPage)` | `format: TV`, `status: RELEASING` | `SCORE_DESC` | Página de inicio (mosaico) |
| `animeSeason(season, year, page)` | `season` (enum), `seasonYear`, `format: TV` | `POPULARITY_DESC` | Página de temporadas |
| `animeSearch(name, page)` | `search` | `SEARCH_MATCH` | Búsqueda con texto |
| `animeAll(page)` | — | `POPULARITY_DESC` | Catálogo sin texto |
| `animeTop(page)` | — | `SCORE_DESC` | Top histórico |

`animeSeason` convierte el nombre de temporada a enum
(`winter|spring|summer|fall` → `WINTER|SPRING|SUMMER|FALL`); si el valor no es
válido, no se envía el filtro.

`animeSearch` sin texto delega en `animeAll`.

## Mapeo AniList → `Anime`

`mapMedia` normaliza la respuesta al modelo de `src/types/anime.ts`:

| Campo `Anime` | Origen AniList | Nota |
| --- | --- | --- |
| `mal_id` | `idMal ?? id` | `idMal` puede ser `null`. |
| `url` | `idMal` / `id` | MyAnimeList si hay `idMal`, si no AniList. |
| `images.jpg.image_url` / `small_image_url` | `coverImage.large ?? medium` | ~230×326 px. |
| `images.jpg.large_image_url` | `coverImage.extraLarge ?? large` | ~460×651 px, el máximo de AniList. |
| `image_color` | `coverImage.color` | Color dominante; se usa como fondo mientras carga. |
| `trailer.*` | `trailer.id`, `trailer.site`, `trailer.thumbnail` | `embed_url` solo si es YouTube. |
| `title` | `title.romaji ?? title.english` | |
| `title_english` / `title_japanese` | `title.english` / `title.native` | |
| `episodes` | `episodes` | `0` si es `null`. |
| `duration` | `duration` | Se formatea como `"N min"`. |
| `type` | `format` | `TV_SHORT`→TV, `MOVIE`→Movie, etc. |
| `status` | `status` | `RELEASING`→"Currently Airing", `FINISHED`→"Finished Airing", `NOT_YET_RELEASED`→"Not yet aired". |
| `airing` | `status === 'RELEASING'` | |
| `aired.string` | `startDate` | `YYYY-MM-DD` o vacío. |
| `score` | `averageScore / 10` | AniList usa 0–100. |
| `rank` | `rankings` | Poco fiable en consultas de `Page`; ver abajo. |
| `synopsis` | `description` | Se eliminan etiquetas HTML y `<br>`. |
| `season` | `season` | En minúsculas (`winter`…). |
| `year` | `seasonYear ?? startDate.year` | |

Campos que AniList no aporta (`rating`, `demographics`, `source`, `broadcast`)
se rellenan con valores neutros; la UI no los usa de forma crítica.

### `rank` y el Top

El campo `rankings` solo es consistente en consultas de un único `Media`, no en
`Page.media`. Para que el Top muestre puestos reales, `animeTop` los deriva de la
posición dentro del orden `SCORE_DESC`:

```ts
const offset = (page - 1) * ANILIST_PER_PAGE;
data.map((anime, index) => ({ ...anime, rank: offset + index + 1 }));
```

`ANILIST_PER_PAGE` es 24. La página `/top/` recorta a los primeros 10 y los
muestra en un carrusel infinito.

## Paginación

- `perPage` por defecto es 24 (`ANILIST_PER_PAGE`); se puede subir hasta
  `ANILIST_MAX_PER_PAGE` (50) pasándolo como segundo argumento. `queryMedia`
  recorta cualquier valor fuera de rango.
- `has_next_page = pageInfo.hasNextPage && media.length >= perPage`: una página
  corta es el único final fiable, porque `pageInfo.total` está topado en 5000 y
  varía entre búsquedas.
- `last_visible_page` se devuelve como `null` mientras haya página siguiente
  (total desconocido); la UI muestra entonces "Página N" en vez de "N / M".
- `items.total` es informativo: `pageInfo.total ?? media.length`.

### Home: dos páginas y exclusión de títulos

La home pide `animeTv(1, 50)` y `animeTv(2, 50)` en paralelo (los 100 mejores por
score), excluye los títulos de larga duración con `isExcludedTitle`
(`src/utils/titleFilters.ts`) y recorta a 48 carteles, que el carrusel agrupa de
3 en 3 (16 bloques).

Las portadas se pintan con `large_image_url` = `coverImage.extraLarge` (460×651).
Ninguna celda del carrusel supera ese ancho, así que el navegador nunca escala una
portada hacia arriba; usar `coverImage.large` (230×326) produciría el efecto
pixelado que tenía la primera versión del mosaico.

La lista de exclusiones es por subcadena, sin distinguir mayúsculas ni acentos,
sobre `title`, `title_english` y `title_japanese`:

```
one piece · conan · chibi maruko · doraemon · crayon shin-chan · shin-chan ·
sazae-san · pocket monsters · pokemon
```

Son franquicias con cientos o miles de episodios que acumulan votos históricos y
distorsionan un ranking pensado para anime de temporada. Añadir o quitar un título
es editar `EXCLUDED_TITLE_PATTERNS`.

## Límites y buenas prácticas

- **Límite de tasa:** AniList devuelve HTTP 429 al excederse. Cada página hace una
  sola consulta, así que el riesgo es bajo, pero no conviene añadir sondeos en
  bucle ni prefetch agresivo.
- **Peso de la query:** `description` y `rankings` son los campos más caros. Si se
  necesita aligerar, se pueden separar en una query de detalle.
- **Sin caché:** cada navegación vuelve a consultar. Si se añade caché, hacerlo en
  el cliente (memoria o `sessionStorage`) para no romper el modelo estático.
- **`isAdult: false`** está siempre activo.

## Probar la API a mano

```bash
curl -s https://graphql.anilist.co \
  -H 'Content-Type: application/json' \
  -d '{"query":"{ Page(page:1, perPage:3) { media(type: ANIME, sort: SCORE_DESC) { id title { romaji } averageScore } } }"}'
```

Desde el navegador, la pestaña Network del DevTools muestra la petición
`graphql.anilist.co` de cada página; el cuerpo de respuesta es la forma exacta que
consume `mapMedia`.
