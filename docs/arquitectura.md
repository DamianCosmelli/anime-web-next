# Arquitectura

## Visión general

AnimeWeb es una SPA estática: Next.js genera HTML/JS en el build y toda la
obtención de datos ocurre en el navegador contra AniList. No hay servidor propio,
ni rutas de API, ni base de datos, ni autenticación.

```
Navegador
  └─ Página (Client Component, src/app/**/page.tsx)
       └─ Servicio (src/services/anilistService.ts)
            └─ POST https://graphql.anilist.co
                 └─ mapeo AniList → Anime
                      └─ Componentes de presentación
```

Consecuencias de este modelo:

- El sitio se puede alojar en cualquier CDN o hosting estático (aquí, GitHub Pages).
- La latencia y los límites de AniList afectan directamente al usuario final.
- No se puede ocultar la API ni cachear en servidor: cada visita hace sus propias
  consultas.
- Cualquier funcionalidad de servidor (SSR de datos, secretos, proxy) requeriría
  cambiar el modelo de despliegue.

## Stack

| Área | Tecnología | Versión |
| --- | --- | --- |
| Framework | Next.js (App Router) | 16.1.6 |
| UI | React / React DOM | 19.2.3 |
| Estilos | Tailwind CSS | 4 |
| Iconos | `@heroicons/react` | 2.2 |
| Spinner | `react-spinners` | 0.17 |
| Lenguaje | TypeScript | 5 |
| Publicación | `gh-pages` + GitHub Actions | — |

## Estructura de carpetas

```
src/
├─ app/                          # Rutas del App Router (todas Client Components)
│  ├─ layout.tsx                 # Layout raíz: <html lang="es"> + MainLayout
│  ├─ globals.css                # Tailwind 4, tema oscuro y scrollbars
│  ├─ page.tsx                   # /            → Carrusel de Anime en Emisión
│  ├─ en-emision/page.tsx        # /en-emision/ → Grilla paginada de Anime en Emisión
│  ├─ temporada/page.tsx         # /temporada/  → Anime por temporada
│  ├─ search/page.tsx            # /search/     → Búsqueda y catálogo
│  └─ top/page.tsx               # /top/        → Top 10 en carrusel infinito
├─ components/
│  ├─ Anime/
│  │  ├─ AnimeGrid.tsx           # Grilla responsive de tarjetas
│  │  ├─ AnimeCarousel.tsx       # Carrusel horizontal de portadas de la home
│  │  ├─ AnimePosterTile.tsx     # Portada del carrusel + modal de detalle
│  │  ├─ AnimeInfoModalAndCard.tsx # Tarjeta + modal de detalle
│  │  ├─ AnimeInfoExt.tsx        # Contenido del detalle y traducción de sinopsis
│  │  ├─ AnimeTopCarousel.tsx    # Carrusel infinito del Top 10
│  │  ├─ AnimeTopCard.tsx        # Tarjeta del Top: puesto, portada, título, score y año
│  │  └─ Titulos/
│  │     ├─ AnimeTituloCard.tsx  # Portada + título + score
│  │     └─ AnimeSelectSeason.tsx # Selector de temporada y año (botones + tira)
│  ├─ common/
│  │  ├─ ErrorMessage.tsx        # Estado de error con enlace al inicio
│  │  ├─ LoadingPuff.tsx         # Spinner (se autooculta a los 500 ms)
│  │  ├─ Modal.tsx               # Modal por portal a document.body
│  │  ├─ Pagination.tsx          # Controles de página
│  │  └─ TitlePage.tsx           # Título reutilizable (sin uso actual)
│  └─ Layout/MainLayout.tsx      # Navbar, menú móvil y footer
├─ config/api.ts                 # URL de AniList
├─ services/
│  ├─ anilistService.ts          # Única fuente de datos (AniList)
│  └─ translationService.ts      # Traducción de sinopsis (MyMemory)
├─ types/
│  ├─ anime.ts                   # Modelo `Anime` normalizado
│  └─ animeResponse.ts           # `AnimeResponse` + `Pagination`
└─ utils/
   ├─ seasonConverts.ts          # Temporadas y nombres en español
   └─ titleFilters.ts            # Exclusión de títulos de larga duración
```

## Modelo de datos

`src/types/anime.ts` define `Anime`, un modelo **normalizado al estilo Jikan**
(`mal_id`, `images.jpg.*`, `title_english`, `score`, `rank`, `season`, `year`…).
Los componentes solo conocen este modelo; el mapeo desde AniList vive en
`src/services/anilistService.ts` (ver [api-anilist.md](./api-anilist.md)).

`src/types/animeResponse.ts` define la envoltura `AnimeResponse`:

```ts
interface AnimeResponse {
  data: Anime[];
  pagination: Pagination;
}
```

`Pagination.last_visible_page` puede ser `null`: significa "total desconocido"
(AniList topa `total` en 5000 y lo varía entre páginas, así que el final solo se
conoce en la última). La UI no muestra totales: el chip del paginador dice
siempre `Página <N>`.

## Flujo de una página

Todas las páginas siguen el mismo patrón:

1. Estado local: `data`, `loading`, `error` y, si aplica, `currentPage`.
2. `useEffect` que llama al servicio correspondiente.
3. Render condicional:
   - `loading` → `<LoadingPuff />`
   - `error` → `<ErrorMessage error={error} />`
   - lista vacía → aviso explícito ("No hay resultados…")
   - caso normal → grilla o carrusel + paginación

`PaginationComp` muestra siempre `Página <N>` y deshabilita la flecha siguiente
cuando `has_next_page` es falso (y la anterior en la página 1).

El `useEffect` de búsqueda usa un flag `cancelled` para descartar respuestas
obsoletas cuando el usuario escribe rápido.

### Home: carrusel de portadas

La home (`/`) no usa `AnimeGrid` ni paginación: renderiza un **carrusel
horizontal** con los 48 anime en emisión mejor puntuados (dos páginas de AniList).
La grilla paginada equivalente vive en `/en-emision/`.

- `animeTv(1, 50)` y `animeTv(2, 50)` se piden en paralelo, se concatenan, se
  excluyen los títulos de larga duración (`isExcludedTitle`) y se recortan a 48.
- `AnimeCarousel` agrupa los carteles de 3 en 3. Cada bloque es una grilla de
  2×2 con una portada a altura completa (`row-span-2`) y dos apiladas al lado.
- Alturas: 230 px (móvil), 340 px (`sm`), 420 px (`lg`); el ancho del bloque se
  ajusta para que la portada grande quede en proporción ~3:4 y las pequeñas
  ~3:2.
- El desplazamiento es horizontal nativo (`overflow-x-auto` + `snap-x
  snap-mandatory`), con flechas en `md+` que se ocultan en los extremos. La barra
  de scroll se oculta con la utilidad `.no-scrollbar` de `globals.css`.
- `AnimePosterTile` es un `<button>` que llena su celda y abre el mismo `Modal` +
  `AnimeInfoExt` que el resto de secciones.
- El título y el score aparecen al hacer hover/focus; en móvil quedan visibles.
- Ninguna celda supera los 460 px de ancho, el máximo de `coverImage.extraLarge`,
  así que las portadas nunca se escalan hacia arriba (ver
  [api-anilist.md](./api-anilist.md)).

### Top: carrusel infinito

La ruta `/top/` recorta `animeTop()` a los **10** primeros y los pinta con
`AnimeTopCarousel`, sin tabla ni botón "Ver Más": el detalle se abre haciendo
click en la tarjeta.

- **Tarjeta (`AnimeTopCard`):** 180 px de ancho, con el puesto centrado encima
  (amarillo/plata/bronce para 1–3) y debajo la portada, el título a dos líneas,
  `★ score` y año. La portada usa `aspect-[460/651]`, la proporción exacta de
  `coverImage.extraLarge`, así que no se recorta ni se agranda (escala 0,39×).
- **Resaltado de la posición actual:** en cada `scroll` se calcula el nodo más
  cercano al centro del viewport
  (`round((scrollLeft + clientWidth / 2 − 90) / 196)`) y esa tarjeta recibe
  `scale 1.2`, anillo esmeralda y sombra (`transition` de 300 ms). Al cargar, el
  puesto 1 queda centrado y resaltado; al desplazar, el resaltado salta a la
  tarjeta que queda al centro. El scroller usa `py-10` para que el escalado no se
  recorte en vertical.
- **Carrusel (`AnimeTopCarousel`):** renderiza **3 copias** de la lista (30
  nodos). `useLayoutEffect` centra la tarjeta del puesto 1 de la copia central
  antes del primer pintado.
- **Bucle:** el paso es `180 + 16 = 196 px` y `copyWidth = 10 × 196`. Cuando el
  desplazamiento se detiene (140 ms sin eventos `scroll`), si salió de
  `[0,5·copyWidth, 1,5·copyWidth]` se salta una copia completa. El contenido es
  idéntico, así que el salto es invisible y nunca se llega a un extremo.
- **Flechas:** en `md+`, cada clic avanza **un puesto** (196 px) con
  `behavior: 'smooth'`; si el salto dejaría la copia central, compensan una copia
  antes de animar. La barra de scroll se oculta con `.no-scrollbar`.
- **Snap por puesto:** `snap-x snap-mandatory` en el scroller y `snap-center` en
  cada tarjeta. Cualquier gesto (rueda, arrastre táctil) termina alineado con una
  tarjeta centrada, así que el carrusel siempre se recorre posición por posición.
  El recentrado no pelea con el snap porque se hace por asignación programática
  (que el navegador no vuelve a ajustar) y `copyWidth` es múltiplo del paso.

### Temporadas: selector de temporada y año

La ruta `/temporada/` pide `animeSeason(season, seasonYear, page)` y deja elegir
temporada y año desde `AnimeSelectSeason`, sin botón "Buscar".

- **Rango de años:** año vigente − 4 … año vigente + 1 (`CURRENT_YEAR - 4 + i`,
  seis años). AniList acepta cualquier `seasonYear: Int`, así que no hace falta
  tocar el servicio; para un año sin datos la página muestra el aviso de "sin
  resultados".
- **Temporada:** cuatro píldoras (Invierno, Primavera, Verano, Otoño) con
  `aria-pressed`; la activa va en esmeralda y el resto en `gray-800`.
- **Año:** paso `‹ 2026 ›` en la misma fila que las temporadas, con el estilo de
  `PaginationComp` (flechas `bg-gray-800` y chip con el año en esmeralda). Arranca
  en el año vigente y avanza de uno en uno dentro del rango; en los extremos la
  flecha correspondiente queda deshabilitada.
- **Aplicación inmediata:** cada clic actualiza `{ season, seasonYear }` y vuelve
  a la página 1. El encabezado, el selector y el título derivado
  (`Anime de la Temporada <temporada> del <año>`) siguen visibles; solo el área de
  resultados alterna spinner, error, aviso vacío o grilla + paginación.

## Manejo de errores

- Los servicios lanzan `Error` con el mensaje devuelto por la API
  (`Error fetching data (<status>)`).
- `ErrorMessage` muestra `message ?? error ?? "Disculpa, se produjo un error"`.
- `LoadingPuff` se oculta automáticamente a los 500 ms aunque la petición siga en
  curso. Es un comportamiento deliberado (evita un spinner infinito), pero implica
  que ante un fallo lento la página queda vacía hasta que llega el error. Ver
  [incidentes.md](./incidentes.md).

## Estilos

- Tailwind CSS 4 vía `@import "tailwindcss"` en `globals.css`.
- Tema oscuro fijo (fondo `gray-950`) con acentos esmeralda/cian y scrollbars
  personalizadas.
- Layout responsive: grilla de 2 a 6 columnas y menú móvil en `MainLayout`.

## Decisiones y limitaciones conocidas

- **Solo Client Components para datos:** no hay `generateStaticParams` ni fetch en
  servidor; el HTML exportado contiene el cascarón y los datos llegan después.
- **`basePath` fijo:** `/anime-web-next` está codificado en `next.config.ts` y
  replicado en `MainLayout.tsx` (`BASE_PATH`) para las imágenes de `next/image`.
- **`NEXT_PUBLIC_BASE_PATH` no se usa:** existe en `.env.local` / `.env.production`
  pero ningún módulo lo lee. El `basePath` real es el de `next.config.ts`.
- **`react-hook-form` / `zod` sin uso:** siguen en `package.json` desde el selector
  anterior; ningún módulo los importa (el selector de temporada usa botones fijos).
- **Sin tests automatizados:** no hay runner configurado; la verificación es
  `npm run lint` + `npm run build` + prueba manual del sitio exportado.
