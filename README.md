<p align="center">
  <img src="./public/logo_2.png" alt="AnimeWeb" width="700">
</p>

Aplicación web estática para explorar anime: emisiones actuales, temporadas,
búsqueda y ranking histórico. Construida con Next.js 16 y la API GraphQL de
[AniList](https://anilist.co), y publicada en GitHub Pages.

## Características

- **Inicio**: carrusel horizontal continuo con las 48 portadas de anime en emisión mejor puntuadas.
- **Anime en Emisión**: grilla paginada del catálogo en emisión.
- **Temporadas**: selector de temporada y año (año vigente − 4 … año vigente + 1).
- **Búsqueda**: filtrado con debounce mientras escribes.
- **Top Anime**: los 10 mejores valorados de todos los tiempos, en un carrusel infinito de tarjetas.
- **Detalle**: modal con sinopsis, datos y tráiler.
- **Traducción**: sinopsis al español bajo demanda (MyMemory API).

## Stack

Next.js 16 (App Router, `output: 'export'`) · React 19 · TypeScript ·
Tailwind CSS 4 · Heroicons · AniList GraphQL.

## Empezar

```bash
npm ci
npm run dev
```

La app se sirve en **http://localhost:3000/anime-web-next/** porque
`next.config.ts` define `basePath: '/anime-web-next'` también en desarrollo.

| Script | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo. |
| `npm run build` | Build estático en `out/`. |
| `npm run lint` | ESLint. |
| `npm run deploy` | Build + publicación en la rama `gh-pages`. |

## Documentación

Toda la documentación vive en [`docs/`](./docs/README.md):

- [Arquitectura](./docs/arquitectura.md)
- [Integración con AniList](./docs/api-anilist.md)
- [Desarrollo](./docs/desarrollo.md)
- [Despliegue](./docs/despliegue.md)
- [Incidentes](./docs/incidentes.md)

## Despliegue

Cada Pull Request mergeado a `main` dispara el workflow de GitHub Actions que
publica `out/` en la rama `gh-pages`. También se puede publicar a mano con
`npm run deploy`.

Sitio: `https://damiancosmelli.github.io/anime-web-next/`

## Datos

Datos proporcionados por [AniList](https://anilist.co). Traducciones por
[MyMemory](https://mymemory.translated.net).

## Licencia

MIT © 2026 AnimeWeb
