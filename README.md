# Promuévelo

Directorio digital de negocios y servicios locales (Constitución, Región del Maule), con visibilidad paga.

## Stack

- **Frontend**: React + Vite + TypeScript + Tailwind CSS v4 + shadcn/ui, en `frontend/`.
- **Backend**: Node.js + TypeScript + Fastify, en `backend/`.
- **Base de datos**: MySQL, gestionada con Prisma (`backend/prisma/schema.prisma`).

Componentes shadcn ya instalados en `frontend/src/components/ui`. Para agregar más: `npx shadcn@latest add <componente>` (correr con Node 22, ver más abajo).

## Requisitos y versión de Node

Este proyecto requiere **Node 22** (el `create-vite` actual y otras dependencias ya no soportan Node 18/20 antiguo).

El Node 18 del sistema se dejó intacto. Se instaló Node 22 vía `nvm` solo para este proyecto. Hay un archivo `.nvmrc` en la raíz — si usas nvm en tu shell, entra a la carpeta y corre:

```bash
nvm use
```

Si no tienes `nvm` cargado automáticamente en tu shell, corre esto antes de cualquier comando `npm`:

```bash
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
nvm use 22
```

## Base de datos local

Se instaló MySQL 9.7 vía Homebrew (`brew services start mysql`) y se creó:

- Base de datos: `promuevelo`
- Usuario de la app: `promuevelo_app` (password en `backend/.env`, no versionado)

MySQL Workbench ya está instalado en `/Applications` para inspección visual del esquema (solo lectura/consulta manual — el esquema se gestiona con migraciones de Prisma, nunca editando tablas a mano).

## Cómo levantar el proyecto en local

Backend:

```bash
cd backend
npm install
npx prisma generate
npm run dev        # http://localhost:3001
```

Frontend:

```bash
cd frontend
npm install
npm run dev         # http://localhost:5173
```

El frontend apunta a `VITE_API_URL` (definido en `frontend/.env`, por defecto `http://localhost:3001`).

Health check: `GET http://localhost:3001/health` confirma conexión a MySQL.

## Migraciones de Prisma

El esquema completo (Fase 1 del prompt de desarrollo) ya está migrado. Para futuros cambios:

```bash
cd backend
npx prisma migrate dev --name <descripcion>
```

## ngrok (pruebas internas desde otro dispositivo)

`ngrok` ya está instalado y configurado con authtoken. Solo se expone el **frontend** — el frontend llama a la API vía `/api/*` (ver `VITE_API_URL=/api` en `frontend/.env`), y el dev server de Vite hace de proxy hacia `http://localhost:3001` (`server.proxy` en `vite.config.ts`).

**Importante:** no exponer el backend con su propio túnel ngrok. Un túnel separado para el backend hace que las llamadas del navegador crucen a otro dominio (`https://xxxx.ngrok-free.app`), y la pantalla de aviso "Visit Site" de ngrok intercepta el preflight CORS de cualquier POST/PUT/DELETE — rompe login, registro y cualquier acción, silenciosamente. Con un solo túnel al frontend + proxy de Vite, todo queda en el mismo origen y ese problema no existe.

```bash
cd frontend && npm run dev   # backend debe estar corriendo en :3001 aparte
ngrok start --all --config "$HOME/Library/Application Support/ngrok/ngrok.yml"
```

El link público que entrega ngrok sirve tanto la app como la API (vía proxy). La primera vez, cualquier visitante debe hacer click en "Visit Site" en la pantalla de aviso de ngrok (una vez por sesión de navegador).

## Estado del proyecto

- [x] Fase 0 — Entorno local (Node, MySQL, Workbench, monorepo, ESLint, ngrok listo)
- [x] Fase 1 — Modelo de datos (schema.prisma migrado)
- [x] Fase 2 — Funcionalidades del MVP (backend + vitrina pública + panel de negocio + panel de administración, con estilo Tailwind + shadcn/ui)
- [ ] Fase 3 — Pagos
- [x] Fase 4 — Plan Free y mecanismos de enganche (restricciones de ficha, prueba gratis de 30 días, contador de vistas, página de Planes)

## Credenciales de administrador (cambiar en producción)

`ADMIN_EMAIL` y `ADMIN_PASSWORD_HASH` en `backend/.env`. Para generar un nuevo hash: `node -e "require('bcrypt').hash('tu-password', 10).then(console.log)"` desde `backend/`.
