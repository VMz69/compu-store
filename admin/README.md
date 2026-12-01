# CompuStore SV — Back Office

Panel administrativo de CompuStore SV: tablero y reportes, inventario y existencias, categorías y marcas, pedidos con reservas de stock, facturación con PDF y anulación, clientes, cotizaciones, ofertas, reseñas, canales de venta, usuarios con roles y permisos, y ajustes de la tienda.

SPA con React 19 · TypeScript 7 (TS 6 para ESLint) · Vite 8 · React Router 7 · Zustand 5 · Tailwind CSS 4 · Firebase Auth · jsPDF, con arquitectura FLOA de pipelines planos.

**Producción:** [compustore-admin1.vercel.app](https://compustore-admin1.vercel.app)

## Scripts

```bash
pnpm install
pnpm dev       # servidor de desarrollo (http://localhost:5174)
pnpm build     # tsc -b (TS 7) + vite build → dist/
pnpm lint      # ESLint (typescript-eslint sobre el alias TS 6)
pnpm preview   # sirve dist/ en local
node --test --test-isolation=none tests/traceability.test.mjs   # contrato del kill switch de trazabilidad
```

## Variables (`.env`)

Copia `.env.example` a `.env` (no se sube a git). Las variables se fijan al compilar: cambiarlas exige reiniciar `pnpm dev` o volver a ejecutar `pnpm build`.

| Variable | Uso |
| --- | --- |
| `VITE_API_URL` | URL base de la API, con el prefijo `/api/v1`. |
| `VITE_STORE_URL` | URL pública de la tienda, para los accesos «Tienda Web». **Obligatoria:** el build falla sin ella. |
| `VITE_BASE_PATH` | Ruta donde se publica el build (`/` = raíz del dominio). |
| `VITE_FIREBASE_API_KEY` · `VITE_FIREBASE_AUTH_DOMAIN` · `VITE_FIREBASE_PROJECT_ID` · `VITE_FIREBASE_APP_ID` | Configuración web de Firebase (app `compustore-admin`). Son valores públicos por diseño; los secretos están solo en la API. |
| `VITE_UI_TRACEABILITY` | `false` retira los atributos `data-ui-*` del HTML. `true` en desarrollo y `false` en producción. |

## Acceso

- El inicio de sesión usa **Firebase Auth** (correo y contraseña). La API exige el token de Firebase en cada petición a `/api/v1/admin/*`.
- La cuenta debe estar **vinculada a un usuario activo** de la base de datos (`pnpm usuarios:vincular` en `api/`). Sin vínculo, la API responde 403 y el panel cierra la sesión.
- Los **permisos** (por vista y por acción) los define la API; el panel solo oculta lo que el usuario no puede usar. Una contraseña temporal obliga a cambiarla en el siguiente ingreso.

## Estructura

```text
src/
  main.tsx                         # entrada de Vite
  00-orquestador-principal.tsx     # RouterProvider
  00-trazabilidad.ts               # uiMeta + tracer (data-ui-*) y kill switch
  00-director-*.ts                 # API pública de cada dominio y contratos compartidos
  00-entorno.d.ts                  # tipos de las variables VITE_*
  00-documentacion/                # árboles de componentes históricos
  01-pipeline-rutas-protegidas/    # 01 a 87: un proceso de negocio por carpeta, sin subcarpetas
  …
  84-pipeline-persistencia-demo/   # incluye el cliente HTTP de la API (05-api.client.ts)
  …
```

Cada pipeline tiene entre 4 y 6 archivos numerados y expone su API en `00-director-*`; los demás solo importan desde ahí. Los `.tsx` no superan 150 líneas (ESLint `max-lines`).

## Despliegue (Vercel)

- Proyecto con *Root Directory* `admin`, comando `pnpm build` y salida `dist`.
- Variables: todas las de la tabla anterior, con `VITE_UI_TRACEABILITY=false`.
- [`vercel.json`](./vercel.json) redirige todas las rutas a `index.html` (SPA con `createBrowserRouter`) y deja en caché larga los archivos de `assets/`.
- El dominio del panel debe estar autorizado en Firebase (Authentication › Configuración › Dominios autorizados) y en `CORS_ORIGINS` de la API.
- `VITE_STORE_URL` se fija al compilar: si cambia el dominio de la tienda, hay que volver a desplegar el panel.
- Cada push a `main` vuelve a desplegar el panel.

## Documentación

- Arquitectura y contrato de trazabilidad: [`arch-backOffice.md`](./arch-backOffice.md)
- Mapa y excepciones de la migración: [`REFACTOR_MAP.md`](./REFACTOR_MAP.md)
- Reglas de desarrollo: [`agent-rules.md`](./agent-rules.md)
- Manual rector del proyecto: [`../docs/00-manual-implementacion.md`](../docs/00-manual-implementacion.md)
