# Despliegue en Render

Todo va en Render: una base **Render Postgres** y un **Web Service** con el `Dockerfile` de la raíz. La imagen compila el frontend React y la API lo sirve: la app y la API comparten la misma URL, sin CORS. Datos de la documentación de Render consultada el 2026-11-28; revísalos si algo no coincide.

## Antes de empezar

- Cuenta en [render.com](https://render.com) con acceso al repositorio de GitHub.
- La rama que se va a desplegar subida a GitHub.
- La clave de Groq a mano (para `POST /api/ia/interpretar`).

### Límites del plan gratis

| Tema | Límite |
|---|---|
| Web Service | Se duerme tras 15 min sin tráfico y tarda cerca de 1 min en despertar. **Abre la app antes del demo** |
| Web Service | Sin shell ni *Pre-Deploy Command*: por eso la API aplica las migraciones al arrancar |
| Base de datos | Caduca **30 días** después de crearla, 1 GB, sin copias de seguridad, una base gratis por workspace |

Fuente: [render.com/docs/free](https://render.com/docs/free).

## 1. Crear la base de datos

1. En el Dashboard: **New → Postgres**.
2. Completa:
   - **Name:** `grapy-db`.
   - **Database:** `grapy` y **User:** `grapy` (opcionales; si los dejas vacíos, Render pone nombres al azar).
   - **Region:** la misma que usarás para el Web Service. Si no coinciden, la conexión interna no funciona.
   - **PostgreSQL Version:** **18**, la misma que en local (`docker-compose.yml`). No se puede cambiar después.
   - **Plan:** Free.
3. **Create Database** y espera a que el estado sea *Available*.
4. En la página de la base, sección **Connections**, quedan dos URL con el formato `postgresql://USUARIO:CLAVE@HOST:PUERTO/BASE`:
   - **Internal Database URL:** la usa la API desde Render.
   - **External Database URL:** para conectarte desde tu PC. Exige SSL.

No hace falta crear tablas: la API aplica las migraciones al arrancar.

Fuente: [render.com/docs/postgresql-creating-connecting](https://render.com/docs/postgresql-creating-connecting).

## 2. Crear el Web Service

1. **New → Web Service** y elige el repositorio.
2. Completa:
   - **Name:** `grapy` (forma parte de la URL pública).
   - **Branch:** la que se va a desplegar.
   - **Region:** la misma de la base.
   - **Language / Runtime:** Docker.
   - **Root Directory:** vacío.
   - **Dockerfile Path:** `./Dockerfile`.
   - **Docker Build Context Directory:** `.`.
   - **Instance Type:** Free.
3. **Environment Variables:**

| Variable | Valor |
|---|---|
| `ConnectionStrings__Default` | La **Internal Database URL**, pegada tal cual |
| `Groq__ApiKey` | La clave de Groq |
| `Groq__Model` | `openai/gpt-oss-20b` (el de `.env.example`) |

   - No pongas `PORT`: Render la define (10000) y el contenedor escucha en ella.
   - La API convierte la URL `postgresql://` al formato de Npgsql (`backend/Data/CadenaDeConexion.cs`).

4. **Advanced → Health Check Path:** `/api/catalogos`. Consulta la base, así que falla si la API no llega a ella.
5. **Create Web Service**. El primer despliegue compila la imagen; tarda varios minutos.

Fuentes: [render.com/docs/web-services](https://render.com/docs/web-services), [render.com/docs/docker](https://render.com/docs/docker), [render.com/docs/health-checks](https://render.com/docs/health-checks).

## 3. Comprobar

En **Logs** del servicio deben aparecer, en el primer arranque:

- `Applying migration '20261128171916_Inicial'`.
- `Now listening on: http://[::]:10000`.

La primera vez también aparece un `fail` por `SELECT ... FROM "__EFMigrationsHistory"`: la tabla todavía no existe y EF la crea después. Es normal; en los siguientes arranques sale `No migrations were applied`.

Después, con la URL del servicio (`https://grapy-xxxx.onrender.com`):

```powershell
curl https://grapy-xxxx.onrender.com/api/catalogos
```

Debe devolver 5 productores, 8 variedades, 5 destinos y 3 zonas.

Abre también `https://grapy-xxxx.onrender.com/` en el navegador: debe cargar la pantalla de recepción. Las rutas de React (`/lotes`, `/origen/{id}` del QR) funcionan al recargar o al abrirlas directamente; las rutas `/api` inexistentes responden 404 en JSON.

## 4. Conectarse a la base desde tu PC (opcional)

Con la **External Database URL**. La lista de acceso de Render permite cualquier IP por defecto.

```powershell
psql "LA_EXTERNAL_DATABASE_URL?sslmode=require"
```

Para usar `dotnet ef` contra Render, define la variable en la terminal; tiene prioridad sobre `.env`:

```powershell
$env:ConnectionStrings__Default = "LA_EXTERNAL_DATABASE_URL?sslmode=require"
```

No subas esa URL a Git: lleva la clave.

## Cada despliegue nuevo

- Render vuelve a desplegar al subir cambios a la rama elegida (*Auto-Deploy*).
- Las migraciones nuevas se aplican solas al arrancar.
- Nunca edites una migración ya desplegada: crea otra.

## Problemas frecuentes

| Síntoma | Causa probable |
|---|---|
| El despliegue se cancela por el health check | La API no llega a la base: revisa `ConnectionStrings__Default` y que la base y el servicio estén en la misma región |
| `Falta la cadena de conexión` en los logs | Falta la variable `ConnectionStrings__Default` |
| `POST /api/ia/interpretar` responde 503 | Falta `Groq__ApiKey` o `Groq__Model`, o Groq no responde. La causa queda en la columna `error` de `ia_registros` |
| La primera petición tarda cerca de 1 min | El servicio gratis estaba dormido |
| El build falla en la etapa `frontend` | Error de TypeScript o de `vite build`: reprodúcelo en local con `corepack pnpm build` |
