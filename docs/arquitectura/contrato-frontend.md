# Contrato del frontend

Cómo se **rehace** el frontend de grapy. Objetivo: que sea **lo más fácil de usar posible** y que se vea bien en celular y en escritorio.

Se aplica junto con [AGENTS.md](../../AGENTS.md), la [visión general](vision-general.md) y el [contrato de la API](base-de-datos.md). Si este documento contradice a `AGENTS.md`, manda `AGENTS.md`.

## 1. Ritmo de trabajo (obligatorio)

**Está prohibido trabajar de corrido.** Aprobar un plan o este contrato **no** autoriza a construir todo de una vez: se avanza **un hito por vez**.

El ciclo de cada hito es:

1. **Anunciar** qué entra en el hito y qué archivos se tocan (avisar los compartidos).
2. **Implementar** solo ese hito.
3. **Validar** ejecutando: compilación, formato y la pantalla en el navegador.
4. **Mostrar** el resultado: comandos, salida, capturas en celular y escritorio si hay pantalla, y lo que no se probó.
5. **Detenerse** y esperar a que el usuario lo revise.
6. **Commit** cuando el usuario lo apruebe o lo pida, con un mensaje en español. Nunca sin permiso.
7. **Seguir** solo cuando el usuario diga que sí.

Reglas:

- Nunca se empieza un hito con el anterior sin validar y sin commit.
- Nunca se juntan dos hitos en un commit, ni se hace un commit masivo.
- Los commits deben salir **a medida que se avanza**. No se acumula trabajo para partirlo después en varios commits seguidos dentro de la misma hora.
- Si un hito crece, se divide **antes** de seguir y cada parte cumple el mismo ciclo. Como señal: si un commit mezcla varias pantallas o cuesta revisarlo, es demasiado grande.
- No se alteran fechas ni horas de commits, y no se reescribe el historial.
- No se usan subagentes ni sesiones en paralelo para escribir código.

## 2. Qué no se puede cambiar

- El [contrato de la API](base-de-datos.md). No se toca `backend/`.
- La persona **revisa y confirma** antes de guardar. La IA nunca guarda sola.
- Siempre se puede registrar a mano, también si la IA falla.
- Después de guardar se muestra el lote con su QR, que se puede descargar en PNG.
- El QR abre `/origen/{id}`: ficha para **personal de bodega**, con acceso a `/lotes/{id}`.
- Antes de confirmar un traslado se ve cómo quedan los saldos. No se puede mover más de lo que hay.
- Las dudas de la IA se destacan **sin trabar** y nunca solo con color.
- Toda pantalla que cargue datos muestra carga, error con reintento y vacío.
- El toque "cumpa" tarijeño va **solo en el saludo y al guardar**; lo demás es neutro, amigable y directo, de tú.
- Features aisladas, según la [visión general](vision-general.md).

## 3. Qué hay que mejorar

| Problema señalado | Qué se espera |
|---|---|
| Se ve plano y genérico | Identidad de bodega y uva, jerarquía clara, una pantalla que no parezca plantilla |
| Formularios pesados | Menos desplazamiento, menos escritura, lo importante primero |
| Escritorio pobre | Diseño adaptado de verdad, no una columna angosta |
| El icono no es adecuado | Icono nuevo: **racimo con tallo y hoja** |

### Libertad de diseño

- **Base que se mantiene:** el morado Tannat `#4E1F4F` como marca y la prioridad al celular.
- **Se puede rediseñar:** composición, resto de la paleta, tipografía, etiqueta del lote, componentes e iconos. [DESIGN.md](../../DESIGN.md) se reescribe.
- **Recepción:** se puede replantear el flujo (pestañas, pasos y controles), respetando la sección 2. Se propone y se aprueba antes de programar.

Archivo estaba elegida pero **nunca se cargó**: la versión anterior usa la fuente del sistema. Toda fuente se sirve desde la app. Antes de descargar cualquier archivo se pide permiso indicando nombre, origen y tamaño.

### Fácil de usar

- Una sola acción principal visible en cada momento, a mano con el pulgar.
- Se puede registrar una entrega sin instrucciones.
- Con pocas opciones se elige tocando, sin abrir listas desplegables. Con muchas, se puede buscar.
- Si la IA acierta, se revisa y se guarda sin recorrer un formulario largo; lo dudoso y lo faltante saltan a la vista.
- Se escribe lo mínimo y en el teléfono sale el teclado adecuado.
- Los errores dicen cómo arreglarlos y nunca borran lo escrito.
- Controles táctiles de al menos 48 px, foco visible, uso con teclado y contraste WCAG AA.

### Celular y escritorio

Se diseña primero para 375 px y luego para escritorio (desde 1280 px):

- Navegación abajo en celular; arriba o lateral en escritorio.
- Recepción y detalle aprovechan dos columnas en escritorio.
- La lista es de tarjetas en celular y de tabla en escritorio.
- Sin desplazamiento horizontal en ningún tamaño.

## 4. Reglas técnicas

- **Base:** React, Vite, TypeScript y React Router.
- **Estilos:** **Tailwind CSS**. Los colores, la tipografía y los radios se definen una sola vez, en el tema. Hay **un solo archivo CSS global**; no se crea CSS por componente ni por feature.
- **Componentes:** **shadcn/ui**. Se agrega solo el componente que se vaya a usar y se adapta a la marca. Antes de crear uno propio, se revisa si ya existe.
- **Iconos:** Lucide. El isotipo de grapy es un SVG propio y también es el icono de la pestaña.
- **Menos archivos:** no se crean archivos ni carpetas "por si acaso". No se separa algo pequeño que solo se usa en un sitio.
- **Tema:** solo claro.

```
frontend/src/
├── features/<feature>/   components, hooks, api, pages, types.ts, index.ts
├── components/           componentes reutilizables propios
│   └── ui/               componentes de shadcn/ui
├── shared/               cliente HTTP, utilidades (también las de shadcn) y mocks
└── app/                  rutas, layout y el CSS global
```

`components/ui/` es la única carpeta nueva. Se configura `components.json` para que las utilidades queden en `shared/` y no se creen `lib/` ni `hooks/` sueltos.

### Dependencias

| Permitidas | Para qué |
|---|---|
| `react`, `react-dom`, `react-router` | Base |
| `vite`, `@vitejs/plugin-react`, `typescript`, `@types/react`, `@types/react-dom` | Compilación |
| `tailwindcss`, `@tailwindcss/vite` | Estilos |
| shadcn/ui y lo que exijan los componentes usados | Componentes |
| `lucide-react` | Iconos |
| `qrcode.react` | QR |
| `prettier` | Formato |

Antes de instalar se muestra la lista exacta con versiones. Cualquier otra dependencia necesita aprobación. Se usa `corepack pnpm`, porque `corepack enable` falló por permisos en la PC donde se hizo la primera versión.

## 5. La versión anterior

`frontend/` se **rehace desde cero**. La versión anterior sirve como referencia de comportamiento y de datos simulados; se puede copiar lo que siga cumpliendo este contrato. **No se borra hasta que esté en un commit** y el usuario lo autorice.

> **Estado:** ya se rehízo. La versión anterior está en el commit `3d1349c` y, como copia local, en `frontend-prueba/` (excluida solo en `.git/info/exclude`, no se sube).

Comportamiento que no se debe perder:

- Datos simulados con `VITE_USE_MOCKS=true` (`dev:mock`) según el contrato de la API, con los ids semilla y guardados en el navegador.
- Errores forzables en los mocks: la palabra "falla" en el asistente (503) o en las observaciones al guardar (500), y mover 13,13 kg (409).
- Sin mocks, Vite envía `/api` a `http://localhost:5080`.
- Pesos: "20.000" son veinte mil y "12,5" son doce y medio. Más de 20 000 kg avisa sin bloquear.
- Si un valor de la IA no está en la lista, se muestra lo que entendió.
- Las preguntas por datos faltantes y las ambigüedades se muestran a la persona.
- Al guardar se envía `registroIaId` si los datos salieron de la IA.
- Ante un 409 al mover se muestra el mensaje y se recargan los saldos; el mensaje se quita al corregir.
- La lista se busca por código, productor o variedad, sin distinguir tildes ni mayúsculas.

## 6. Hitos

Cada fila cumple el ciclo de la sección 1. **Ninguna se salta ni se junta con otra.**

| # | Hito | Se valida | Estado |
|---|---|---|---|
| 0 | Propuesta de `DESIGN.md`, icono y flujo de recepción, con bocetos. **Sin código** | El usuario la aprueba | Hecho |
| 1 | Base nueva: Tailwind, shadcn/ui, tema, fuente e icono | Compila y se ve el tema | Hecho |
| 2 | Navegación y estructura en celular y escritorio | Capturas en ambos tamaños | Hecho |
| 3 | Cliente HTTP, utilidades y mocks | Compila y los mocks responden según el contrato | Hecho |
| 4 | Recepción manual y revisión antes de guardar | Entrega completa, errores y corrección | Hecho (4a y 4b) |
| 5 | Guardado y lote con QR | Flujo manual hasta el QR | Hecho |
| 6 | Asistente de IA | Acierto, dudas, faltantes e IA caída | Hecho con mocks; falta Groq real |
| 7 | Ficha del QR | De la ficha al detalle | Hecho |
| 8 | Traslados | Válido, exceso de saldo y 409 | **Pendiente** (propuesta en la sección 9) |
| 9 | Lista y búsqueda | Con lotes, sin lotes y sin resultados | **Pendiente** |
| 10 | Revisión final | Todo el flujo en ambos tamaños | **Pendiente**, incluye integrar con la API real |

Si falta tiempo, se recorta en este orden: buscador, pulido visual, lista y traslados. Lo recortado no deja botones ni enlaces rotos.

## 7. Cuándo un hito está terminado

- `corepack pnpm build` y `corepack pnpm format:check` pasan.
- La pantalla se probó en 375 px y en escritorio, sin errores en la consola.
- Se probaron los casos de la columna "Se valida" y se muestran las capturas.
- Se dice qué **no** se probó. La API real y el escaneo desde un celular cuentan como no probados hasta hacerlos.
- El usuario lo aprobó.

Las capturas no reemplazan una prueba con usuarios reales: no se afirma que es "fácil de usar" como resultado medido.

## 8. Fuera de alcance

Login, edición o anulación, alta de productores, audio propio, PDF, modo sin conexión, tema oscuro, `backend/`, `Dockerfile` y despliegue.

## 9. Estado actual (hitos 0 a 7)

El diseño vigente está en [DESIGN.md](../../DESIGN.md) (paleta "Pruina", Archivo, etiqueta con talón, recepción en dos momentos). Los commits los hace **solo Herberth**: al cerrar cada hito o parte, detente y avísale.

### Qué existe

| Dónde | Qué hay |
|---|---|
| `app/` | `global.css` (tema de Tailwind, único CSS), `Rutas.tsx`, `Layout.tsx` (barra abajo en celular, arriba desde 768 px; `/origen/:id` va fuera del marco) |
| `components/` | `Logo` (isotipo), `Etiqueta` (código, variedad, productor, viñedo, kg y talón opcionales), `EstadoDeCarga` |
| `components/ui/` | shadcn adaptados: `button` (variantes principal, confirmar, secundario, enlace; prop `ocupado`), `toggle`, `toggle-group` (chips y segmentado, con check), `input`, `textarea`, `label` |
| `shared/` | `http.ts` (`obtener`, `publicar`, `mensajeDeError`), `formato.ts` (`leerKg`, `formatearKg`, `formatearFecha`, `normalizar`, `KG_ALTO`), `useCarga.ts`, `tipos.ts` (contrato de la API), `utils.ts` (`cn`), `mocks/` |
| `features/recepcion` | Momento 1 (`AsistenteIa`), momento 2 (`RevisionEntrega` con `FilaEntrega`), `borrador.ts` (`validar`, `aEntrega`, `aplicarPropuesta`, `siguientePendiente`), API de catálogos, crear lote e interpretar |
| `features/lotes` | `DetallePage` (etiqueta con QR, datos, descargar PNG), `FichaOrigenPage`, `ListaPage` (vacía), `QrLote`, `Recorrido`, API de detalle y ficha |

### Hito 8: traslados (propuesta lista, sin aprobar)

- En `DetallePage`: saldos como barras proporcionales al total, con nombre y kg en texto, y "Mover" en cada una. Debajo, `Recorrido` con kg por paso. Tras mover: "Traslado guardado" y saldos al día (`reemplazar` de `useCarga`).
- Panel "Mover": `components/ui/sheet.tsx` de shadcn (Dialog de `radix-ui`, ya instalado), hoja inferior en celular y lateral desde 768 px, sin animaciones de `tw-animate-css`. Origen fijo con su saldo, destino en chips (sin el origen), kg con `inputmode="decimal"` y atajo "Todo", vista previa `Tanque 2: 550 → 250 kg` y `Tanque 3: 300 → 600 kg`, error en línea si supera el saldo (no se envía), "Confirmar traslado" ocupado al enviar.
- 409: mostrar el mensaje y recargar el lote; el mensaje se quita al cambiar kg o destino.
- Archivos: `features/lotes/api/lotes.ts` (`moverUva`), `components/Saldos.tsx`, `components/PanelMover.tsx`.
- **Pendiente de OK (compartido):** mover `obtenerCatalogos` de `features/recepcion/api` a `shared/catalogos.ts`, porque el panel necesita los destinos y una feature no importa de otra.
- Validar: traslado válido, mover todo (el origen desaparece), exceso bloqueado, 13,13 kg (409), teclado y Esc.

### Hito 9: lista y búsqueda

- `ListaPage`: `GET /api/lotes`; tarjetas en celular y tabla desde escritorio (código condensado, variedad, productor, kg, fecha); cada lote abre `/lotes/{id}`.
- Buscador por código, productor o variedad con `normalizar` (sin tildes ni mayúsculas), filtrado en el navegador.
- Estados: carga, error con "Reintentar", vacío "Todavía no hay lotes. Recibe la primera entrega." (con enlace a Recibir) y "sin resultados" con cómo limpiar la búsqueda.

### Hito 10: revisión final e integración con la API real

- Levantar la base y la API según [base-de-datos.md](base-de-datos.md) (Docker, `.env` con `Groq__ApiKey`) y abrir el frontend con `corepack pnpm dev` (proxy a `http://localhost:5080`).
- Recorrer todo el flujo en 375 px y 1280 px: frase → revisar → guardar → QR → ficha → mover → lista.
- IA real (`POST /api/ia/interpretar`, revisado contra el backend): `confianza` puede ser `null`; con menos de 3 caracteres responde 400 (el frontend ya lo evita); 503 si Groq falla o falta configuración; tarda hasta 30 s. Un `registroIaId` ya usado da 409 al guardar.
- **Escanear el QR desde un celular:** el QR usa `window.location.origin`. Si la app se abre en `localhost`, el QR apunta a `localhost` y el celular no lo abre. Para probar, abrir la app por la IP de la red local (Vite con `--host`) o en el despliegue.
- Propuesta pendiente: sin API, el proxy de Vite responde 500 vacío y el error dice "El servidor no respondió como se esperaba."; sería más útil "No hay conexión con el servidor…" (cambio en `shared/http.ts`). No está aprobada.

### Avisos para quien siga

- **Después de cambiar de rama, reinicia `dev:mock`.** Vite se reinicia solo al ver los archivos de otra rama y no recupera el alias `@/` al volver: todas las páginas dan 500 "Failed to resolve import".
- `pnpm dlx shadcn add` falla en esta PC (busca `pnpm` en el PATH). Se usa `corepack pnpm dlx shadcn@4.23.1 view <componente>`, se copia el código a `components/ui/` y se adapta a la marca.
- `.claude/launch.json` tiene `frontend-mock` (puerto 5173, mocks) y `frontend-api` (puerto 5174, sin mocks) para el panel del navegador.
- Tamaños de texto propios (`text-codigo`, `text-titulo`, `text-fila`, `text-ayuda`) están registrados en `shared/utils.ts` para que `cn` no los confunda con colores. Si se agrega otro, regístralo ahí.
- `qrcode.react` fija el tamaño con estilo en línea: se ajusta con `style`, no con clases.
- Con `asChild`, el `Button` pasa un único hijo (requisito de `Slot`).
- `pnpm-workspace.yaml` tiene `minimumReleaseAgeExclude: lucide-react@1.83.0`, agregado por pnpm porque esa versión era muy reciente.

## 10. Texto de arranque para la nueva sesión

```text
Vas a terminar el frontend de grapy. Antes de nada lee AGENTS.md,
DESIGN.md y docs/arquitectura/contrato-frontend.md (en especial la
sección 9, con el estado y lo que falta), y cúmplelos.

Regla clave: no trabajes de corrido. Un hito por vez: me lo propones, lo
implementas cuando diga que sí, lo validas, me lo muestras y te detienes.
Los commits los hago yo: avísame al terminar cada hito y espera.

Empieza por el hito 8 (traslados): muéstrame la propuesta de la sección 9
y pregúntame por el cambio compartido de obtenerCatalogos antes de
programar.
```
