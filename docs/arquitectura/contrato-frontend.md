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

Comportamiento que no se debe perder:

- Datos simulados con `VITE_USE_MOCKS=true` (`dev:mock`) según el contrato de la API, con los ids semilla y guardados en el navegador.
- Errores forzables en los mocks: la palabra "falla" en el asistente (503) y mover 13,13 kg (409).
- Sin mocks, Vite envía `/api` a `http://localhost:5080`.
- Pesos: "20.000" son veinte mil y "12,5" son doce y medio. Más de 20 000 kg avisa sin bloquear.
- Si un valor de la IA no está en la lista, se muestra lo que entendió.
- Las preguntas por datos faltantes y las ambigüedades se muestran a la persona.
- Al guardar se envía `registroIaId` si los datos salieron de la IA.
- Ante un 409 al mover se muestra el mensaje y se recargan los saldos; el mensaje se quita al corregir.
- La lista se busca por código, productor o variedad, sin distinguir tildes ni mayúsculas.

## 6. Hitos

Cada fila cumple el ciclo de la sección 1. **Ninguna se salta ni se junta con otra.**

| # | Hito | Se valida |
|---|---|---|
| 0 | Propuesta de `DESIGN.md`, icono y flujo de recepción, con bocetos. **Sin código** | El usuario la aprueba |
| 1 | Base nueva: Tailwind, shadcn/ui, tema, fuente e icono | Compila y se ve el tema |
| 2 | Navegación y estructura en celular y escritorio | Capturas en ambos tamaños |
| 3 | Cliente HTTP, utilidades y mocks | Compila y los mocks responden según el contrato |
| 4 | Recepción manual y revisión antes de guardar | Entrega completa, errores y corrección |
| 5 | Guardado y lote con QR | Flujo manual hasta el QR |
| 6 | Asistente de IA | Acierto, dudas, faltantes e IA caída |
| 7 | Ficha del QR | De la ficha al detalle |
| 8 | Traslados | Válido, exceso de saldo y 409 |
| 9 | Lista y búsqueda | Con lotes, sin lotes y sin resultados |
| 10 | Revisión final | Todo el flujo en ambos tamaños |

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

## 9. Texto de arranque para la nueva sesión

```text
Vas a rehacer el frontend de grapy. Antes de nada lee AGENTS.md y
docs/arquitectura/contrato-frontend.md, y cúmplelos.

Regla clave: no trabajes de corrido. Un hito por vez: lo implementas, lo
validas, me lo muestras y te detienes. No pases al siguiente hasta que yo
lo apruebe y esté en un commit.

Empieza solo por el hito 0: propón el diseño, el icono y el flujo de
recepción para que sea lo más fácil de usar posible. No escribas código.
```
