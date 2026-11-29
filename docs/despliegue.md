# Despliegue

## Modelo de publicación

El sitio se exporta como HTML/JS estático y se publica en **GitHub Pages**:

- URL: `https://damiancosmelli.github.io/anime-web-next/`
- Rama de publicación: `gh-pages`
- Directorio generado: `out/`

## Configuración del build

`next.config.ts`:

```ts
const nextConfig: NextConfig = {
  output: 'export',            // sitio estático, sin servidor Node
  basePath: '/anime-web-next', // prefijo obligatorio en GitHub Pages de proyecto
  trailingSlash: true,         // /top/ en vez de /top
  images: { unoptimized: true } // sin optimizador de imágenes en export
};
```

Consecuencias:

- Todas las rutas llevan el prefijo `/anime-web-next/`.
- `trailingSlash: true` hace que cada ruta sea una carpeta con `index.html`.
- No hay `next/image` optimizado; las portadas se sirven desde el CDN de AniList.
- No existe `next start` para este build.

## Automático (GitHub Actions)

`.github/workflows/deploy.yml` se dispara cuando un Pull Request **mergeado** cierra
contra `main`:

1. `actions/checkout`
2. Node 20 con caché de npm
3. `npm ci`
4. `npm run build`
5. `peaceiris/actions-gh-pages` publica `./out` en `gh-pages`

Permisos: `contents: write` (token del propio workflow).

## Manual

```bash
npm run deploy
```

Ejecuta `predeploy` (`npm run build`) y sube `out/` con el paquete `gh-pages` a la
rama `gh-pages`.

Requisitos previos del repositorio:

1. Nombre del repo: `anime-web-next` (el `basePath` depende de ello).
2. Pages habilitado con origen en la rama `gh-pages`.

## Variables de entorno

| Variable | Dónde | Estado |
| --- | --- | --- |
| `NEXT_PUBLIC_BASE_PATH` | `.env.production` / `.env.local` | **Sin uso**: ningún módulo la lee. |
| `NEXT_PUBLIC_API_BASE_URL` | `.env.local` (opcional) | **Sin uso**: la URL de AniList está fija en `src/config/api.ts`. |

El `basePath` efectivo es el de `next.config.ts` y está replicado como constante
`BASE_PATH` en `MainLayout.tsx` para las rutas de `next/image` (el logo). Si el
repositorio se renombra, hay que cambiar **ambos** sitios.

## Verificación post-deploy

Checklist mínima tras cada publicación:

1. `https://damiancosmelli.github.io/anime-web-next/` carga la lista de emisión.
2. Navegar a Temporadas, Buscar y Top: cada una muestra datos (no error).
3. Abrir DevTools → Network y comprobar que las peticiones van a
   `graphql.anilist.co` y responden 200.
4. Abrir el modal de un anime y traducir la sinopsis.
5. Confirmar que los assets cargan bajo `/anime-web-next/_next/...`.

## Diagnóstico rápido en producción

| Síntoma | Causa probable |
| --- | --- |
| Página en blanco y luego nada | Petición lenta/colgada: `LoadingPuff` se oculta a los 500 ms y no hay error todavía. Ver [incidentes.md](./incidentes.md). |
| "Failed to fetch" | La API de datos no responde o bloquea CORS. |
| "Error fetching data (429)" | Límite de tasa de AniList. |
| 404 en assets | `basePath` desalineado con el nombre del repositorio. |
| 404 al recargar una ruta | Falta `trailingSlash` o el 404.html no está publicado. |
| 404 de `__next.*.__PAGE__.txt` en consola | Payloads de prefetch RSC del export estático. No afectan la navegación ni el render; se ignoran. |

La pestaña Console del navegador es la fuente de verdad: muestra el recurso exacto
que falló y el mensaje del `fetch`.
