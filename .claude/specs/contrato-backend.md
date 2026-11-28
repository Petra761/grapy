# Contrato de implementación: backend de grapy (parte de Arnold)

Documento de traspaso para la sesión que programa el backend. Diseño aprobado por el usuario el 2026-11-28.

## 1. Antes de escribir código

Lee, en este orden:

| Archivo | Qué manda |
|---|---|
| `AGENTS.md` y `CLAUDE.md` | Reglas del equipo. Tienen prioridad sobre cualquier skill |
| `docs/arquitectura/vision-general.md` | Capas y carpetas |
| `docs/arquitectura/base-de-datos.md` | **Contrato de la API** (rutas, JSON, códigos), reglas de saldo, registro de IA e ids semilla |
| `docs/diagramas/base-de-datos.dbml` | **Esquema**: columnas, restricciones, índices y relaciones |
| `.claude/skills/crear-endpoint/SKILL.md` | Orden de creación de cada endpoint |

- Este documento no repite el contrato de la API ni el esquema: se leen de su fuente. Si algo se contradice o falta, detente y pregunta.
- `docs/diagramas/base-de-datos.dbdiagram` solo guarda la disposición del diagrama. Su relación `lotes.peso_kg → lotes.vinedo` no está en el DBML: ignórala.
- `.claude/specs/plan-hackaton.md` es contexto. Si menciona una columna `Aceptado`, no existe: una propuesta aceptada es la que tiene `lote_id`.
- `vision-general.md` aún dice que no hay carpetas de código; ya existen.
- Skill de apoyo `dotnet-webapi`: aquí se usan **controladores**, no Minimal APIs, y no se crean carpetas nuevas como `Middleware/`. `postgresql-table-design` no cambia el esquema del DBML.

## 2. Alcance

**Entra:** base de datos y estos 6 endpoints:

- `GET /api/catalogos`
- `GET /api/lotes`
- `POST /api/lotes`
- `GET /api/lotes/{id}`
- `POST /api/lotes/{id}/movimientos`
- `GET /api/publico/lotes/{id}`

**No entra:** `POST /api/ia/interpretar` (Kevin), frontend, Render, migraciones al arrancar, proyecto de pruebas, dependencias nuevas, carpetas fuera de la arquitectura (salvo `Data/Migrations/`) ni `push`.

## 3. Estado actual

| Tema | Estado (comprobado el 2026-11-28) |
|---|---|
| Rama | `Backend`, creada sobre el commit `c1e9810`, igual que `origin/develop` |
| Migraciones | Ninguna en `origin/develop` ni `origin/master` tras `git fetch` |
| Proyecto base | `dotnet build` con SDK 11.0.100: 0 errores, 0 advertencias. Herramientas restauradas: CSharpier 1.4.2 y `dotnet-ef` 10.0.15 |
| Docker de la API | `backend/Dockerfile` y `backend/.dockerignore` creados, **sin commit**. `docker build` correcto; el contenedor arranca y una ruta inexistente responde 404 como ProblemDetails (título en inglés) |
| `.env` | Creado, ignorado por Git, con clave local y `ConnectionStrings__Default`. La clave de Groq está vacía |
| Base de datos | `grapy-db-1` (PostgreSQL 18.7) en `localhost:5433`, sana, acepta la clave de `.env`. Se cambió de 5432 a 5433 porque el servicio de Windows `postgresql-x64-18` ocupa el 5432 |
| Otros contenedores | `lab_db` y `lab_web` (otro proyecto) se detuvieron a pedido del usuario. Tienen `restart=always`: pueden volver al reiniciar Docker y ocupar el puerto 5432. No los borres; si estorban, avisa |

### Uso de `.env`

**Actualización:** desde el merge con `develop`, la API carga el `.env` de la raíz con DotNetEnv y ya no hace falta exportar la variable. Lo siguiente queda como referencia.

`.claude/settings.json` bloquea su lectura: no lo abras ni imprimas su contenido. El usuario aprobó que los comandos carguen la cadena de conexión en el proceso sin mostrarla. En Bash, desde la raíz y en el mismo comando que ejecuta `dotnet`:

```bash
export ConnectionStrings__Default="$(grep '^ConnectionStrings__Default=' .env | cut -d= -f2-)"
```

Si la herramienta lo bloquea, detente y avisa.

## 4. Archivos

Un archivo por clase; cada interfaz junto a su implementación. `*` = compartido con el equipo.

| Carpeta (en `backend/`) | Archivos |
|---|---|
| `Models/` | `Productor`, `Variedad`, `Destino`, `Lote`, `Movimiento`, `IaRegistro`, `Zonas` (lista fija) |
| `Data/` | `GrapyDbContext`*, `DatosSemilla`, `Migrations/`* |
| `Dtos/` | Catálogos, elemento de catálogo, crear lote, crear movimiento, resumen y detalle de lote, saldo, movimiento, lote público, paso del recorrido, interpretación de IA y su campo* |
| `Repositories/` | `CatalogoRepository` y `LoteRepository`, con sus interfaces |
| `Services/` | `CatalogoService` y `LoteService`, con sus interfaces; excepción de regla de negocio; `ComparadorDeCorrecciones` |
| `Controllers/` | `CatalogosController`, `LotesController`, `PublicoLotesController`, `ManejadorDeErrores` |
| raíz | `Program.cs`* |

- Flujo: `Controller → Service → Repository → DbContext`. Controladores sin lógica. Hacia fuera solo DTOs.
- Los DTOs de la interpretación de IA definen el formato de `json_salida` y los comparte Kevin: deben coincidir con la respuesta de `POST /api/ia/interpretar` del contrato.

## 5. Base de datos

- Copia exacta del DBML: 6 tablas, claves foráneas `ON DELETE RESTRICT` con índice, valores por defecto, restricciones `CHECK`, secuencia `lote_codigo_seq` (`MAXVALUE 9999`, no se reinicia), `codigo` generado por la base e índice único parcial `ux_movimientos_recepcion`.
- `snake_case` con `EFCore.NamingConventions`. `json_salida` es `jsonb` y `campos_corregidos` es `text[]`.
- Fechas `timestamptz` (`DateTimeOffset`), pesos `numeric(10,2)` (`decimal`).
- Toda la configuración va en el `DbContext`. Datos semilla con los ids fijos de `base-de-datos.md`; incluyen el `tipo` de cada destino.
- La conexión sale de `ConnectionStrings__Default`.
- Una sola migración inicial, en `Data/Migrations/`. El documento dice que solo Arnold crea migraciones: la aprobación del usuario asume que es Arnold o que está de acuerdo. No edites una migración ya compartida.

## 6. Reglas de negocio

Además de las de `base-de-datos.md`:

- **Recepción:** lote y movimiento sin origen en una sola transacción. Responde 201 con `LoteDetalle` y cabecera `Location`.
- **Traslado:** en una transacción, bloquear la fila del lote (`SELECT ... FOR UPDATE`), calcular el saldo del origen y luego insertar. Si no alcanza: 409.
- **Con `registroIaId`:** bloquear también la fila de `ia_registros` en la transacción. El `unique` de `lote_id` no impide que dos lotes escriban la misma fila. Guardar `lote_id`, `campos_corregidos` y `origen_registro = 'IA'`.
- **Correcciones:** `productor`, `variedad` y `destino` se comparan por id; `vinedo` y `zona` por texto, sin espacios sobrantes ni diferencia de mayúsculas; `pesoKg` por número. El plan de la hackaton asignaba esto a Kevin: se implementa aquí porque `POST /api/lotes` lo necesita. **Recuerda al usuario avisar a Kevin.**
- **Errores:** ProblemDetails con mensaje en español, incluidos los de validación, JSON mal formado, rutas inexistentes y errores no controlados.

### Decisiones para lo que el contrato no define

| Caso | Resultado |
|---|---|
| `registroIaId` inexistente o de un intento fallido | 400 |
| `registroIaId` ya usado | 409 |
| Productor, variedad o destino inexistente | 400 |
| Lote inexistente | 404 |
| Origen igual a destino | 400 |
| Peso o kg no mayor que 0, con más de 2 decimales o fuera de `numeric(10,2)` | 400, sin redondear |
| `vinedo` u `observaciones` vacíos | Se guardan como `null` |

No se agregan límites de longitud propios.

## 7. Bloques y commits

**La sesión que programa no hace commits.** Se hacen en otra sesión, solo cuando el usuario lo pida.

Los commits son atómicos y pocos: cada uno es un cambio completo, que compila y está probado. No se hace un commit por archivo ni por endpoint.

| # | Mensaje | Contenido |
|---|---|---|
| 1 | `Agrega Docker para el backend` | `backend/Dockerfile`, `backend/.dockerignore` (ya listos) |
| 2 | `Agrega modelo de datos y migración inicial` | `Models/`, `DbContext`, semilla, migración y conexión en `Program.cs` |
| 3 | `Agrega consulta de catálogos y manejo de errores` | `GET /api/catalogos` y errores en español |
| 4 | `Agrega registro y consulta de lotes` | `POST /api/lotes`, `GET /api/lotes`, `GET /api/lotes/{id}`, `GET /api/publico/lotes/{id}`, correcciones de IA |
| 5 | `Agrega movimientos de lotes` | `POST /api/lotes/{id}/movimientos` |

- **Al terminar cada bloque, detente:** muestra los archivos y las pruebas, y espera a que el usuario confirme que el commit está hecho o que pida continuar.
- Los bloques comparten archivos (`Program.cs`, `LoteService`, `LoteRepository`, `LotesController`). Si se sigue sin hacer el commit del bloque anterior, separarlos después exige preparar partes de un archivo. Avísalo antes de continuar.
- `.env` nunca se sube.
- Este documento no pertenece a ningún bloque: el usuario decide cuándo se sube.

## 8. Comprobación

En cada bloque, desde la raíz:

```bash
dotnet build backend
dotnet csharpier format backend
dotnet csharpier check backend
```

CSharpier no debe reformatear a mano el código generado de las migraciones si lo excluye por defecto; informa lo que muestre la comprobación.

| Bloque | Pruebas mínimas |
|---|---|
| 2 | `dotnet ef database update --project backend`; revisar en `psql` tablas, restricciones, índice parcial, secuencia y semilla; `docker build -t grapy-api backend` |
| 3 | Catálogos devuelve las listas semilla y las 3 zonas; ruta inexistente responde en español |
| 4 | Crear (201), listar en orden descendente y ver detalle; 400 y 404; con una fila de prueba en `ia_registros`, `registroIaId` correcto, correcciones guardadas y 409 al repetirlo; la vista pública no devuelve pesos, observaciones ni datos de IA |
| 5 | Recibir 850 kg en Tanque 2 y pasar 300 a Tanque 3: saldos 550 y 300; 409 al superar el saldo; dos traslados simultáneos que juntos lo superen: solo uno pasa; repetir `docker build` |

La API local queda en `http://localhost:5080`. Los datos de prueba son ficticios. Muestra comando y resultado; lo que no se ejecute se informa como no comprobado.

## 9. Pendiente para después

Render, la parte de React del `Dockerfile`, actualizar `vision-general.md` y declarar en el README la IA usada para programar.
