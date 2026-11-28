# Documentación de AnimeWeb

AnimeWeb es una aplicación web estática para explorar anime: emisiones actuales,
temporadas, búsqueda y ranking histórico. Consume la API GraphQL de
[AniList](https://anilist.co) directamente desde el navegador y se publica en
GitHub Pages.

## Índice

| Documento | Contenido |
| --- | --- |
| [arquitectura.md](./arquitectura.md) | Stack, estructura de carpetas, flujo de datos, rutas y componentes. |
| [api-anilist.md](./api-anilist.md) | Integración con AniList: query, variables, mapeo de datos y paginación. |
| [desarrollo.md](./desarrollo.md) | Entorno local, scripts, convenciones y cómo extender la app. |
| [despliegue.md](./despliegue.md) | Build estático, `basePath`, GitHub Pages y verificación post-deploy. |
| [incidentes.md](./incidentes.md) | Incidentes conocidos y su causa raíz (incluye la caída del apartado TOP). |

## Resumen técnico

- **Framework:** Next.js 16 (App Router) con `output: 'export'` (sitio 100% estático).
- **UI:** React 19 + Tailwind CSS 4 + Heroicons.
- **Formularios:** `react-hook-form` + `zod`.
- **Datos:** AniList GraphQL (`https://graphql.anilist.co`), consultado en el cliente.
- **Traducción:** MyMemory API (bajo demanda, desde el modal de detalle).
- **Publicación:** GitHub Actions → rama `gh-pages` → `https://damiancosmelli.github.io/anime-web-next/`.

## Rutas públicas

| Ruta | Página | Fuente de datos |
| --- | --- | --- |
| `/` | Inicio: carrusel con 48 portadas de Anime en Emisión | `animeTv()` × 2 páginas |
| `/en-emision/` | Anime en Emisión (grilla paginada) | `animeTv()` |
| `/temporada/` | Anime por temporada del año en curso | `animeSeason()` |
| `/search/` | Búsqueda y catálogo | `animeSearch()` / `animeAll()` |
| `/top/` | Top 10 histórico en carrusel infinito | `animeTop()` |

Todas las rutas cuelgan de `/anime-web-next/` en producción por el `basePath`
configurado. Ver [despliegue.md](./despliegue.md).
