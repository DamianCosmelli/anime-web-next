# Desarrollo

## Requisitos

- Node.js 20 o superior (el CI usa Node 20).
- npm (hay `package-lock.json`; usar `npm ci` en CI).

## Puesta en marcha

```bash
npm ci          # o npm install
npm run dev     # http://localhost:3000/anime-web-next/
```

> **Atención:** `next.config.ts` define `basePath: '/anime-web-next'`, por lo que
> en desarrollo la app **también** vive bajo ese prefijo. Abrir
> `http://localhost:3000/` devuelve 404.

## Scripts

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo en `:3000` con `basePath`. |
| `npm run build` | Build estático en `out/` (typecheck + export). |
| `npm run start` | **No usar**: `next start` no es compatible con `output: 'export'`. |
| `npm run lint` | ESLint (flat config, `eslint-config-next`). |
| `npm run deploy` | `predeploy` (build) + publica `out/` en la rama `gh-pages`. |

## Convenciones del proyecto

- **Todo Client Component que obtiene datos** lleva `'use client'` en la primera
  línea. El layout raíz es el único componente de servidor.
- **Alias de importación** `@/` apunta a `src/`.
- **Textos de UI en español**, tono neutro. Identificadores, tipos y nombres de
  archivos en inglés.
- **Modelo normalizado:** los componentes consumen `Anime`, nunca la forma cruda
  de AniList. Todo mapeo nuevo va en `anilistService.mapMedia`.
- **Estados explícitos:** cada página maneja `loading`, `error` y lista vacía por
  separado; no se inventan datos de relleno.
- **Comentarios:** en español, solo donde explican una decisión no obvia (por qué
  se omite una variable, por qué se deriva un campo, etc.).

## Cómo añadir una página

1. Crear `src/app/<ruta>/page.tsx` con `'use client'`.
2. Consumir un servicio de `src/services/anilistService.ts`.
3. Repetir el patrón de estado (`loading` / `error` / vacío) y usar
   `LoadingPuff`, `ErrorMessage` y `PaginationComp` según corresponda.
4. Añadir la entrada en `navItems` de `src/components/Layout/MainLayout.tsx`
   (icono + título + ruta con barra final).

## Cómo añadir una consulta

1. Añadir la función en `src/services/anilistService.ts` usando `queryMedia`,
   pasando solo las variables necesarias.
2. Si el campo requerido no está en `MEDIA_QUERY`, añadirlo a la query y al
   `interface AnilistMedia`.
3. Mapear el campo en `mapMedia` hacia el modelo `Anime` (o crear un tipo nuevo si
   no encaja).
4. Documentar el filtro y el orden en [api-anilist.md](./api-anilist.md).

## Verificación antes de subir cambios

No hay runner de tests configurado. La verificación mínima es:

```bash
npm run lint
npm run build
```

Y una prueba funcional del build estático:

```bash
# Servir out/ bajo el prefijo del basePath
mkdir -p /tmp/animeweb/anime-web-next
cp -r out/* /tmp/animeweb/anime-web-next/
npx serve /tmp/animeweb          # abrir http://localhost:3000/anime-web-next/
```

En PowerShell/Windows, el equivalente usando el directorio temporal aprobado:

```powershell
$tmp = Join-Path $env:TEMP 'animeweb-preview'
New-Item -ItemType Directory -Force -Path (Join-Path $tmp 'anime-web-next') | Out-Null
Copy-Item -Recurse -Force out\* (Join-Path $tmp 'anime-web-next')
npx serve $tmp
```

Comprobar en cada ruta: que carga la lista, que la paginación responde y que el
modal de detalle abre y traduce la sinopsis.

> Si en el futuro se añaden tests, el candidato natural es Vitest + Testing Library
> para los servicios y los componentes de estado; no hay nada instalado hoy.
