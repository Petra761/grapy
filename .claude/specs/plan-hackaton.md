# Plan: grapy en 3 horas de código

## Primero: base de datos común (antes de repartir el trabajo)
Regla: **nadie pide ni devuelve un dato que no salga de este modelo.** Cambiarlo requiere avisar a los tres. Ids `uuid`, fechas `timestamptz`, pesos `numeric(10,2)`, nombres en `snake_case`.

| Tabla | Columnas (`?` = opcional) |
|---|---|
| `productores` | `id`, `nombre` único |
| `variedades` | `id`, `nombre` único |
| `destinos` | `id`, `nombre` único, `tipo` (`tanque`, `prensa`, `barrica`) |
| `lotes` | `id`, `codigo` único (`L-AAAA-NNNN`, lo genera la base con una secuencia), `productor_id`, `variedad_id`, `zona` (`Uriondo`, `San Lorenzo`, `Valle de la Concepción`), `vinedo?`, `peso_kg` > 0, `observaciones?`, `origen_registro` (`Manual`, `IA`), `fecha_recepcion` |
| `movimientos` | `id`, `lote_id`, `origen_id?` (vacío solo en la recepción), `destino_id` distinto del origen, `kg` > 0, `fecha` |
| `ia_registros` | `id`, `texto_entrada`, `json_salida?` (jsonb), `error?`, `modelo`, `latencia_ms`, `creado_en`, `lote_id?` único, `campos_corregidos?` (text[]) |

- Claves foráneas con `ON DELETE RESTRICT` e índice en cada una.
- **Al recibir:** en la misma transacción se crea el lote y un movimiento sin origen, con todo el peso, hacia el destino elegido. Un índice único parcial permite solo uno por lote.
- **Saldo por destino** de un lote = kg que entraron − kg que salieron. Un movimiento no puede sacar más de lo que hay en su origen. El total del lote siempre es `peso_kg` (no se modelan salidas).
- El saldo no se guarda: se calcula. Una propuesta de IA fue aceptada si tiene `lote_id`.
- No hay columna `estado` (no hay anulación): se quita `estado` de la respuesta pública del contrato.
- Datos semilla de ejemplo, no reales: 8 variedades del documento, Tanque 1–3, Prensa 1, Barrica 1 y unos 5 productores ficticios (incluye Mario Vargas).

## Contexto
Beta de hackathon: registrar entregas de uva, generar un lote con QR, mover kilos y usar IA para llenar el formulario. Somos 3, con **3 horas solo de código** (documentos y demo van después). El repo no tiene código todavía. Esto reemplaza el plan de 31–34 h del documento.

## Decisiones cerradas
| Tema | Decisión |
|---|---|
| Stack | React + Vite + TypeScript, API .NET 10 con controladores, PostgreSQL, según `AGENTS.md` (no Razor ni SQLite) |
| Reparto | **Herberth:** frontend. **Arnold:** backend, base y despliegue. **Kevin:** IA y evaluación |
| IA | Groq, `openai/gpt-oss-20b` con esquema JSON estricto (alternativa: `gpt-oss-120b`). Falta probar con la clave |
| Despliegue | Todo en Render: un servicio Docker (.NET sirve el React compilado) + Render Postgres. Una URL, sin CORS |
| Bases locales | Arnold y Kevin con Docker/PostgreSQL. Herberth sin base: datos simulados |

## Alcance
**Entra:** recepción manual; asistente IA por texto con confirmación; lote `L-2026-NNNN`; QR en PNG; página pública; movimientos manuales en kg con saldo; lista de lotes; registro de IA; evaluación de ~20 casos.

**Fuera:** login, varias bodegas, °Brix, precio y pago, edición/anulación/auditoría, IA para movimientos, alta de productores, PDF, Telegram, audio, offline.

Catálogos (productores, variedades, destinos, zonas) fijos como datos semilla. Viñedo es texto opcional.

El destino elegido en la recepción **crea el primer movimiento**; los siguientes pasan uva de un destino a otro. Reemplaza la fórmula `saldo = pesoKg − Σ movimientos` del documento.

## Contrato de la API (se acuerda en los primeros 20 min y no se cambia sin avisar)
JSON en camelCase, ids GUID, errores como ProblemDetails en español.

| Endpoint | Entrada → salida | Dueño |
|---|---|---|
| `GET /api/catalogos` | → `{productores[], variedades[], destinos[]}` con `{id,nombre}`, y `zonas: string[]` | Arnold |
| `POST /api/lotes` | `{productorId, vinedo?, zona, variedadId, pesoKg, destinoId, observaciones?, registroIaId?}` → 201 `LoteDetalle` | Arnold |
| `GET /api/lotes` | → `[{id,codigo,productor,variedad,pesoKg,fechaRecepcion}]` | Arnold |
| `GET /api/lotes/{id}` | → `LoteDetalle`: resumen + `zona, vinedo, observaciones, origenRegistro, saldos[{destinoId,destino,kg}], movimientos[{origen,destino,kg,fecha}]` | Arnold |
| `POST /api/lotes/{id}/movimientos` | `{origenId,destinoId,kg}` → 201 `LoteDetalle`; 409 si supera el saldo del origen | Arnold |
| `GET /api/publico/lotes/{id}` | → `{codigo,productor,vinedo,zona,variedad,fechaRecepcion,recorrido[{origen,destino,fecha}]}` | Arnold |
| `POST /api/ia/interpretar` | `{texto}` → `{registroIaId, productor, vinedo, zona, variedad, pesoKg, destino, faltantes[], ambiguedades[]}`; 503 si falla la IA | Kevin |

En la respuesta de IA cada campo es `{valor, id (null si no está en la lista), confianza, porVerificar}`. `origenRegistro` es `"Manual"` o `"IA"`.

## Herberth: frontend
**El frontend se rehace según `docs/arquitectura/contrato-frontend.md`, que manda sobre esta sección** (Tailwind y shadcn/ui, un hito por vez; el flujo de recepción puede cambiar).

Archivos en `frontend/` y el `package.json` raíz (compartido).
- Rutas en `app/`: `/` recepción, `/lotes` lista, `/lotes/:id` detalle (QR + movimiento), `/origen/:id` pública.
- Diseño y voz: ver `DESIGN.md`. Prioridad al celular.
- `features/recepcion`: pestañas "Con asistente" y "Manual"; campos dudosos resaltados sin trabar, preguntas por faltantes, alerta si pasa de 20 000 kg. Pasos: datos → resumen ("Corregir" o "Guardar entrega") → lote con QR. Si la IA falla, aviso y formulario usable. Al guardar navega a `/lotes/:id` (así no se importa entre features).
- `features/lotes`: lista con buscador en el navegador, detalle, QR descargable, botón "Mover" en cada saldo mostrando el resultado antes de confirmar, y ficha del QR (`/origen/:id`) para personal de bodega con botón "Ver saldos y mover".
- `shared/`: cliente HTTP, y datos simulados activables con `VITE_USE_MOCKS=true`; sin eso, proxy de Vite a la API.
- `components/`: botón, campo y selector grandes, pensados para celular.
- Dependencias: `react`, `react-dom`, `react-router`, `vite`, `typescript`, `qrcode.react`, `prettier`. CSS normal. pnpm vía `corepack enable` (hoy no está instalado).

## Arnold: backend y despliegue
- `backend/` por capas: `Controller → Service → Repository → DbContext`, solo DTOs hacia fuera.
- Entidades: `Productor, Variedad, Destino, Lote, Movimiento, IaRegistro`; zonas como lista fija. **Único que toca `DbContext`, migraciones y `Program.cs`** (incluye la tabla y el registro de servicios que pida Kevin).
- Código legible con secuencia de PostgreSQL. Movimiento dentro de una transacción que bloquee el lote, para no dejar saldo negativo.
- Dependencias: EF Core + Npgsql, CSharpier.
- `Dockerfile` multi-etapa (compila React y lo copia a `wwwroot`, con fallback a `index.html`), migraciones al arrancar.
- Render: puerto vía `ASPNETCORE_HTTP_PORTS`; convertir la URL `postgres://` de Render al formato de Npgsql; variables `ConnectionStrings__Default`, `Groq__ApiKey`, `Groq__Model`.

## Kevin: IA y evaluación
- `backend/Services/`: interfaz `IExtractorDeRegistros`, cliente Groq con `HttpClient` (sin SDK), tiempo límite de ~10 s; prompt en `backend/Services/Prompts/recepcion-v1.txt`. Controlador y DTOs de IA propios.
- Esquema estricto: todos los campos requeridos (anulables), `additionalProperties: false`. El servidor valida la respuesta.
- Comparación aproximada contra catálogos (sin tildes ni mayúsculas). `porVerificar` = sin coincidencia o confianza < 0,8. La confianza que declara el modelo no está calibrada: la coincidencia con listas es el control principal.
- Prompt: no inventar, números en palabras, abreviaturas, quintales (confirmar la equivalencia en kg; marcar para verificar), peso contradictorio o imposible → `ambiguedades`.
- `IaRegistro`: texto, salida, latencia, modelo y fecha; al crear el lote, método que guarda `CamposCorregidos` y `Aceptado` (lo llama el servicio de lotes). A Groq no van datos innecesarios.
- `evaluacion/casos.json` (~20 frases con respuesta correcta, solo recepciones, incluye trampas) y `evaluacion/evaluar.mjs` (Node, sin dependencias) que llama a la API y reporta precisión por campo, registros 100 % correctos, faltantes, alucinaciones y latencia. Carpeta nueva en la raíz; reemplaza el proyecto de consola del documento.
- Mientras Arnold arma el proyecto: probar la clave y el esquema contra Groq y escribir los casos.

## Cronograma
| Tiempo | Herberth | Arnold | Kevin | Punto de control |
|---|---|---|---|---|
| 0:00–0:20 | Contrato (los 3); crear `frontend/` | Crear `backend/` | Probar Groq | Proyectos base en `develop` |
| 0:20–1:00 | Formulario + mocks | Modelo, semilla, catálogos, crear/leer lote; **primer despliegue vacío en Render** | Casos + extractor | 1:00: URL de Render responde |
| 1:00–1:45 | Asistente, detalle, QR | Lista, público, movimientos | Endpoint + `IaRegistro` | 1:45: manual → lote → QR con API real |
| 1:45–2:20 | Pública, movimientos, lista | Integración y despliegue | Integrar y evaluar | 2:20: flujo completo desplegado |
| 2:20–2:40 | Pulido móvil y errores | Corregir | Correr evaluación y ajustar prompt | 2:40: **no más funciones** |
| 2:40–3:00 | Prueba completa en celular (los 3) | | | Versión final desplegada |

**Si vamos tarde, recortar en este orden:** pulido visual → lista de lotes → movimientos. No se recortan: formulario manual, IA con confirmación, QR, página pública ni evaluación.

## Trabajo en equipo
- Ramas cortas desde `develop` (`front/…`, `back/…`, `ia/…`); integrar en cada punto de control, commits pequeños y frecuentes en español. `master` recibe la versión final. Commit, push y merge solo cuando cada uno lo pida.
- Cada área tiene su carpeta; en `Program.cs`, `package.json` y `Dockerfile` se avisa antes.
- La clave de Groq solo en variables de entorno; subir `.env.example` sin valores.

## Riesgos aceptados
- Sin login, cualquiera con la URL puede crear lotes y gastar la cuota de Groq. Declararlo y no publicar la URL fuera del demo.
- Render gratis se duerme a los 15 min y tarda ~1 min en despertar: abrir la app antes del demo. Su base gratis caduca a los 30 días. Verificar al inicio si piden tarjeta.
- El tiempo es muy justo; ningún bloque tiene holgura real.

## Después del código (fuera de las 3 h)
README (IA usada para programar, diseño del equipo, trabajo previo como este entorno, diagrama Mermaid), evidencia en `docs/ia/evidencia.md`, cronometraje manual vs. IA, uso responsable y ensayo. Solo cifras medidas; el resto se marca como supuesto. **Confirmar si commits de documentos después del code freeze cuentan:** según `AGENTS.md`, no.

## Verificación
- Backend: `dotnet build`; probar cada endpoint, incluido el 409 al superar el saldo.
- Frontend: `pnpm build` y `pnpm format:check`; recorrer el flujo con mocks y con la API.
- C#: CSharpier en modo comprobación.
- IA: `node evaluacion/evaluar.mjs` y guardar el resultado tal cual; con la clave mal puesta, el formulario manual debe seguir funcionando.
- Final: en la URL de Render, desde un celular: frase → confirmar → lote → escanear QR → movimiento → saldo.

## Al aprobar
**En este paso: documentos y proyecto base del backend**, para que Arnold y Kevin partan de lo mismo.

### 1. Documentos
- `docs/diagramas/base-de-datos.dbml`: el modelo (tablas, relaciones, restricciones, índices y notas).
- `docs/arquitectura/base-de-datos.md`: explicación del modelo, reglas de saldo, datos semilla y contrato de la API, con qué dato sale de qué columna.
- `.claude/specs/plan-hackaton.md`: copia de este plan.

### 2. Proyecto base en `backend/`
```
backend/
├── Grapy.Api.csproj        .NET 10, con controladores (namespace Grapy.Api)
├── Program.cs              controladores, ProblemDetails y OpenAPI
├── Properties/launchSettings.json   puerto fijo http://localhost:5080
├── appsettings.json        sin secretos
├── Controllers/.gitkeep
├── Services/.gitkeep
├── Services/Prompts/.gitkeep
├── Repositories/.gitkeep
├── Models/.gitkeep
├── Dtos/.gitkeep
└── Data/.gitkeep
```
- Se quita el código de ejemplo (`WeatherForecast`).
- Paquetes comunes ya instalados, con versiones fijas: `Microsoft.EntityFrameworkCore.Design`, `Npgsql.EntityFrameworkCore.PostgreSQL`, `EFCore.NamingConventions` (para el `snake_case`) y el de OpenAPI de la plantilla.
- En la raíz (compartidos): `.config/dotnet-tools.json` con CSharpier y `dotnet-ef`; `docker-compose.yml` con la misma versión de PostgreSQL para ambos; `.env.example` sin claves (`ConnectionStrings__Default`, `Groq__ApiKey`, `Groq__Model`, contraseña local de la base).
- **No incluye** entidades, `DbContext`, migraciones, endpoints, `Dockerfile` ni frontend. Arnold crea las entidades copiando el DBML.
- Kevin no necesita paquetes extra: llama a Groq con `HttpClient`.

### Comprobación
- `dotnet tool restore`, `dotnet build` y la comprobación de CSharpier sin errores; arrancar la API y verificar que responde el documento OpenAPI.
- Cada campo del contrato sale de una columna o de un cálculo descrito.
- **No se podrá probar aquí:** `docker-compose.yml` (no hay Docker en esta PC); lo comprueba Arnold. El DBML se revisa a mano.

El commit y push se piden aparte. Hasta que se haga push a `develop`, Arnold y Kevin no deben crear su propio proyecto.
