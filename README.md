# CompuStore SV

Plataforma de comercio electrónico con panel administrativo para **CompuStore SV**, tienda de computadoras y accesorios en Cojutepeque, Cuscatlán, El Salvador.

El repositorio reúne tres aplicaciones conectadas a una misma base de datos:

| Carpeta | Aplicación | Producción |
| --- | --- | --- |
| [`store/`](store/) | **Tienda pública (Front Office):** catálogo, búsqueda, ofertas, detalle con reseñas, favoritos, carrito y pedido por WhatsApp. | [compu-store.vercel.app](https://compu-store.vercel.app) |
| [`admin/`](admin/) | **Panel administrativo (Back Office):** inventario, pedidos y reservas, facturación, clientes, cotizaciones, ofertas, reseñas, reportes, usuarios con roles y ajustes de la tienda. | [compustore-admin1.vercel.app](https://compustore-admin1.vercel.app) |
| [`api/`](api/) | **API REST:** reglas de negocio, permisos, existencias, precios y totales calculados en el servidor. | Railway (`/api/v1`) |

## Estado

- **63 funcionalidades implementadas** de las 64 inventariadas. La 44 (mantenimiento desde la interfaz) quedó fuera de alcance por decisión; los respaldos se hacen con los scripts de `api/`.
- **Versiones estables:** `v1.0-fase-a` (Fase A) y `v2.0-fase-b` (Fase A + B).
- **Desplegado** con la base de datos de demostración: API y MariaDB en Railway; tienda y panel en Vercel.
- **Pendiente (L19B):** operación real con base vacía e importador formal del catálogo. El detalle está en el [manual de implementación](docs/00-manual-implementacion.md) (§7, §9 y §10).

## Tecnologías

| Capa | Tecnología |
| --- | --- |
| Tienda | React 19 · TypeScript 6 · Vite 8 · React Router 7 (HashRouter) · Zustand 5 · Tailwind CSS 4 |
| Panel | React 19 · TypeScript 7 (TS 6 para ESLint) · Vite 8 · React Router 7 · Zustand 5 · Tailwind CSS 4 · Firebase Auth · jsPDF |
| API | Node 26 · Express 5 · TypeScript 6 · Prisma 7 (adaptador MariaDB) · Zod 4 · Firebase Admin · Cloudinary · Helmet |
| Base de datos | MariaDB 11.8 |
| Pruebas | Vitest + Supertest (API) · `node --test` (trazabilidad de los frontends) |
| Despliegue | Railway (API + MariaDB) · Vercel (tienda y panel) |

Gestor de paquetes: **pnpm 12**. No hay workspace en la raíz: cada aplicación tiene su propio `package.json`, archivo de bloqueo e instalación.

## Arquitectura

- **Frontends — FLOA:** procesos de negocio en carpetas planas numeradas `NN-pipeline-*` directamente bajo `src/`. Cada pipeline expone su API pública en `00-director-*` y los demás solo importan desde ahí. Los componentes `.tsx` no superan 150 líneas (ESLint).
- **API — FLOA + VSA:** un pipeline por dominio (`06-pipeline-catalogo`, `11-pipeline-pedidos`…) con el patrón `routes → schema (Zod) → service → repository (Prisma)`. Entre dominios solo se usa el director y `madge` verifica que no haya ciclos.
- **Datos:** dinero en `DECIMAL(12,2)` (string decimal en JSON) y fechas en UTC. Precios, descuentos y totales siempre se recalculan en el servidor.
- **Seguridad:** Firebase identifica al usuario, MariaDB guarda sus permisos y la API los impone. `/api/v1/admin/*` exige token y permiso; `/api/v1/tienda/*` es público y de solo lectura, salvo validar el carrito y enviar reseñas.
- **Trazabilidad UI:** los frontends marcan sus elementos con `data-ui-*` en desarrollo. En producción se desactiva con `VITE_UI_TRACEABILITY=false`.

## Inicio rápido (local)

Requisitos: Node 26, pnpm 12 y MariaDB 11.8.

1. **API.** Prepara las bases de datos y el `.env` como indica [`api/README.md`](api/README.md), y luego:
   ```bash
   cd api
   pnpm install
   pnpm db:desplegar   # aplica las migraciones
   pnpm db:sembrar     # datos iniciales
   pnpm dev            # http://localhost:3000/api/v1
   ```
2. **Tienda.** Copia `store/.env.example` a `store/.env` y ejecuta:
   ```bash
   cd store
   pnpm install
   pnpm dev            # http://localhost:5173
   ```
3. **Panel.** Copia `admin/.env.example` a `admin/.env`, completa las variables de Firebase y ejecuta:
   ```bash
   cd admin
   pnpm install
   pnpm dev            # http://localhost:5174
   ```

Para entrar al panel, la cuenta de Firebase debe estar vinculada a un usuario de la base de datos (`pnpm usuarios:vincular`, ver [`api/README.md`](api/README.md)). Ningún `.env` se sube al repositorio.

## Comandos

| Aplicación | Comandos |
| --- | --- |
| `api/` | `pnpm dev` · `pnpm build` · `pnpm start` · `pnpm test` · `pnpm check` (typecheck + lint + pruebas + ciclos) · `pnpm db:*` |
| `store/` y `admin/` | `pnpm dev` · `pnpm build` · `pnpm lint` · `pnpm preview` |

## Documentación

| Documento | Contenido |
| --- | --- |
| [`docs/00-manual-implementacion.md`](docs/00-manual-implementacion.md) | Manual rector: alcance, reglas, topología, lotes, registro de avance y bitácora de decisiones. |
| [`docs/entregables-academicos/`](docs/entregables-academicos/) | Entregables formales del proyecto: documento de la Fase III, manual de usuario y manual del programador (PDF). |
| [`docs/fase-0/`](docs/fase-0/) · [`docs/fase-1/`](docs/fase-1/) | Inventario inicial de funcionalidades, matriz de integración, propuesta de alcance y contratos de la API. |
| [`api/README.md`](api/README.md) | Instalación, variables, base de datos, respaldos, endpoints y despliegue de la API. |
| [`store/README.md`](store/README.md) · [`admin/README.md`](admin/README.md) | Instalación, variables, estructura y despliegue de cada frontend. |
| `CLAUDE.md` | Instrucciones de trabajo para el asistente de desarrollo. |

## Créditos

Proyecto desarrollado por el **Equipo de trabajo número 8** para la asignatura **Administración de Proyectos (ADP)** de la Universidad Don Bosco, Facultad de Educación a Distancia.

Developed by [VMz](https://github.com/VMz69) & Dev Team.
