# Incidentes

Registro de fallos relevantes, su causa raíz y la corrección aplicada.

---

## 2026-11-27 — El apartado TOP fallaba en producción

### Síntoma

En `https://damiancosmelli.github.io/anime-web-next/top/` la página quedaba vacía y
terminaba mostrando:

```
Failed to fetch
Por favor, intenta nuevamente
```

El resto de secciones (Emisión, Temporadas, Buscar) funcionaban con normalidad.

### Diagnóstico

Inspección del sitio desplegado con DevTools (pestaña Network + Console):

1. La página lanzaba `GET https://api.jikan.moe/v4/top/anime`.
2. La petición quedaba en estado `pending` y, tras ~21 s, fallaba con
   `net::ERR_CONNECTION_TIMED_OUT`.
3. En paralelo, las demás páginas consultaban `graphql.anilist.co` y respondían 200.

### Causa raíz

Dos problemas combinados:

1. **Fuente de datos obsoleta.** La migración de Jikan a AniList (commit
   "FIX - Api consulta") actualizó Emisión, Temporadas y Buscar, pero
   `src/app/top/page.tsx` siguió importando `animeTop` de
   `src/services/animeService.ts`, el servicio REST de Jikan. `api.jikan.moe`
   dejó de responder, así que TOP era la única página que dependía de un host
   caído.
2. **`rank` no fiable en AniList.** El código antiguo deduplicaba por `rank`
   (`new Map(... [anime.rank, anime])`). Con `rank` repetido o `0`, el `Map`
   colapsaba la lista a un solo elemento. Al migrar, ese patrón habría dejado el
   Top con una única fila.

Además, `LoadingPuff` se autooculta a los 500 ms, por lo que durante los ~21 s de
timeout la página parecía simplemente vacía, sin indicación de carga.

### Corrección

- `src/services/anilistService.ts`: nueva `animeTop(page)` que consulta AniList con
  `sort: ['SCORE_DESC']` y deriva el puesto por posición
  (`offset + index + 1`), sin depender de `rankings`.
- `src/app/top/page.tsx`: usa `animeTop` de AniList, elimina la deduplicación por
  `rank` y recorta a los primeros 15 (`TOP_LIMIT`).
- `src/components/common/ErrorMessage.tsx`: ahora muestra `message ?? error`. Antes
  solo renderizaba `message`, así que las páginas que pasaban `error={...}`
  ocultaban el detalle real del fallo.
- `src/components/Layout/MainLayout.tsx`: el footer acredita a AniList en lugar de
  Jikan.
- Se retiró `src/services/animeService.ts` (código muerto que apuntaba al host
  caído) y `src/config/api.ts` quedó con la única URL en uso.

### Verificación

- Build estático (`npm run build`) y revisión del `out/` servido bajo
  `/anime-web-next/`.
- Petición de TOP confirmada contra `graphql.anilist.co` (200) con lista de 15
  filas y puestos 1–15.

### Prevención

- Una sola fuente de datos: ningún módulo debe importar una API distinta de
  `anilistService`.
- No deduplicar por `rank`; si se necesita, deduplicar por `mal_id`.
- Probar el build exportado (no solo `next dev`) antes de mergear cambios de datos.

---

## Notas de mantenimiento

- **`LoadingPuff` con autooculta:** oculta el spinner a los 500 ms. Es cómodo para
  transiciones rápidas, pero en fallos lentos deja la pantalla vacía. Si se quiere
  un spinner persistente, quitar el `setTimeout` interno y controlar la visibilidad
  desde el estado `loading` de cada página.
- **`TitlePage`** (`src/components/common/TitlePage.tsx`) no se usa actualmente;
  cada página renderiza su propio encabezado.
