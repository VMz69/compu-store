# CompuStore SV — Front Office

Tienda en línea de CompuStore SV (Cojutepeque, El Salvador): catálogo, búsqueda, ofertas, detalle de producto con reseñas, favoritos, carrito y pedido por WhatsApp. No procesa pagos en el sitio: el pedido se confirma con la tienda por WhatsApp.

SPA con React 19 · TypeScript 6 · Vite 8 · React Router 7 (HashRouter) · Zustand 5 · Tailwind CSS 4, con arquitectura FLOA.

**Producción:** [compu-store.vercel.app](https://compu-store.vercel.app)

## Scripts

```bash
pnpm install
pnpm dev       # servidor de desarrollo (http://localhost:5173)
pnpm build     # tsc -b + vite build → dist/
pnpm lint      # ESLint
pnpm preview   # sirve dist/ en local
node --test tests/ui-traceability.test.mjs   # contrato del kill switch de trazabilidad
```

## Variables (`.env`)

Copia `.env.example` a `.env` (no se sube a git). Las variables se fijan al compilar: cambiarlas exige reiniciar `pnpm dev` o volver a ejecutar `pnpm build`.

| Variable | Uso | Desarrollo | Producción |
| --- | --- | --- | --- |
| `VITE_API_URL` | URL base de la API, con el prefijo `/api/v1` | `http://localhost:3000/api/v1` | URL de Railway |
| `VITE_UI_TRACEABILITY` | `false` retira los atributos `data-ui-*` del HTML | `true` | `false` |

## Datos

- Catálogo, categorías, marcas, ofertas, reseñas e identidad de la tienda (nombre, contacto, horarios y redes sociales) llegan de la API pública `/api/v1/tienda`. Se precargan antes del primer render.
- El carrito se valida en el servidor (`POST /tienda/carrito/validar`): precios y existencias siempre son los de la API.
- La traducción de la API a los tipos del frontend vive en `38-pipeline-datos-api` (cliente, adaptadores y precarga). Los componentes no conocen el contrato de la API.
- En el navegador solo se guardan búsqueda, carrito, favoritos y tema (`compustore_sv_cart_v4`, `compustore_sv_favorites_v2`, `compustore_sv_theme`).

## Estructura

```text
src/
  main.tsx                     # entrada de Vite
  00-director-*.ts(x)          # API pública de cada dominio y ensamblaje de la aplicación
  00-estilos-globales.css      # tema de Tailwind (colores de marca, animaciones)
  00-recursos-estaticos/       # logos e imágenes importados desde el código
  00-documentacion-historica/  # documentos de la migración, conservados como referencia
  01-rutas.tsx                 # rutas (HashRouter)
  04-trazabilidad-ui.ts        # uiMeta (data-ui-*) y kill switch
  01-pipeline-identidad-tienda/
  …                            # 01 a 38: un proceso de negocio por carpeta, sin subcarpetas
  38-pipeline-datos-api/
```

Cada pipeline tiene entre 4 y 6 archivos numerados y expone su API en `00-director-*`; los demás solo importan desde ahí. El detalle está en [`arch-fronOffice.md`](./arch-fronOffice.md).

## Convenciones

- Los `.tsx` no contienen lógica de negocio y no superan 150 líneas (ESLint `max-lines`).
- Todo elemento interactivo o contenedor principal declara `uiMeta({ id, component, source })`.
- Tema claro/oscuro: por defecto sigue `prefers-color-scheme`; el selector guarda la elección manual.
- Ruta por defecto: `#/` (inicio).

## Despliegue (Vercel)

- Proyecto con *Root Directory* `store`, comando `pnpm build` y salida `dist`.
- Variables: `VITE_API_URL` y `VITE_UI_TRACEABILITY=false`.
- Usa `HashRouter`, así que no necesita reglas de reescritura (`vercel.json`).
- Cada push a `main` vuelve a desplegar la tienda.

## Documentación

- Arquitectura: [`arch-fronOffice.md`](./arch-fronOffice.md). Describe la migración a FLOA, cuando los datos eran locales; la capa de datos actual es `38-pipeline-datos-api`.
- Mapa de la migración desde DOMA: [`REFACTOR_MAP.md`](./REFACTOR_MAP.md)
- Diagnóstico técnico: [`DIAGNOSTICO.md`](./DIAGNOSTICO.md)
- Reglas de desarrollo: [`agent-rules.md`](./agent-rules.md)
- Manual rector del proyecto: [`../docs/00-manual-implementacion.md`](../docs/00-manual-implementacion.md)
