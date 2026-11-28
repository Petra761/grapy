# DESIGN.md

Diseño del frontend de grapy, definido en el hito 0 del [contrato del frontend](docs/arquitectura/contrato-frontend.md). Si este documento contradice al contrato, manda el contrato.

Los valores viven **una sola vez** en el tema de Tailwind, dentro del CSS global de `frontend/src/app/`. Si cambia uno, se cambia en los dos lados.

## Para quién

Personal de bodega que recibe uva **con el celular**, a veces con mucha luz y las manos ocupadas. En escritorio (desde 1280 px) el diseño se adapta de verdad: dos columnas en recepción y detalle, tabla en la lista.

## Idea central: la etiqueta de carga

En bodega, cada carga lleva una etiqueta colgada. Esa etiqueta, con **talón troquelado** para el QR, es el único elemento llamativo de la app. Todo lo demás es sobrio y directo.

La identidad sale de la uva: la piel morada del Tannat, la pruina gris azulada que cubre el grano, la hoja verde de la parra y el ocre del cartón de la etiqueta.

## Principios

1. **El celular manda.** Controles grandes, pocos toques, una sola acción principal a mano del pulgar.
2. **Un solo elemento distintivo:** la etiqueta del lote.
3. **La persona decide.** La IA propone; las dudas se ven, pero no traban.
4. **Nada depende solo del color.** Toda señal lleva también icono y texto.
5. **Tocar antes que escribir.** Con pocas opciones se elige con chips; con muchas, se busca.

## Color: Pruina

Solo tema claro.

| Token          | Valor     | Uso                                     |
| -------------- | --------- | --------------------------------------- |
| `fondo`        | `#EFEEF3` | Página: gris pruina, frío               |
| `superficie`   | `#FFFFFF` | Campos, paneles, etiqueta               |
| `tinta`        | `#1E1424` | Texto principal (berenjena casi negra)  |
| `tinta-suave`  | `#5D5366` | Ayudas y datos secundarios              |
| `borde`        | `#7E7588` | Borde de controles                      |
| `tannat`       | `#4E1F4F` | Marca y acción principal                |
| `tannat-tenue` | `#EBE1EC` | Opción elegida (chip activo)            |
| `parra`        | `#2F6B3A` | Guardar, confirmar, éxito               |
| `carton`       | `#F2C14E` | **Solo** la insignia "Por verificar"    |
| `carton-tenue` | `#FFF4D1` | Fondo de una fila por verificar         |
| `carton-borde` | `#7A4F00` | Borde discontinuo de una fila a revisar |
| `error`        | `#B3261E` | Errores                                 |

Contraste calculado con la fórmula WCAG 2.x:

| Par                               | Relación |
| --------------------------------- | -------- |
| Tinta sobre fondo                 | 15,41    |
| Tinta suave sobre fondo           | 6,29     |
| Tannat sobre fondo                | 11,14    |
| Blanco sobre tannat               | 12,86    |
| Tannat sobre tannat tenue         | 10,11    |
| Blanco sobre parra                | 6,39     |
| Tinta sobre cartón                | 10,60    |
| Tinta sobre cartón tenue          | 16,19    |
| Borde de cartón sobre blanco      | 7,13     |
| Blanco sobre error                | 6,54     |
| Error sobre fondo                 | 5,66     |
| Borde de control sobre fondo      | 3,80     |
| Borde de control sobre superficie | 4,39     |

"Por verificar" nunca es solo color: insignia con icono (Lucide `CircleAlert`), texto y **borde discontinuo**.

## Tipografía

**Archivo** variable, con ejes de peso y ancho. Una sola familia, servida desde la app como `woff2` (sin pedirla a terceros). Antes de descargarla se pide permiso con nombre, origen y tamaño.

El ancho es el recurso tipográfico: el código del lote va **condensado y enorme**, como estampado en la etiqueta.

| Rol                | Tamaño                      | Peso | Ancho |
| ------------------ | --------------------------- | ---- | ----- |
| Código del lote    | `clamp(2.5rem, 13vw, 4rem)` | 800  | 70 %  |
| Título de pantalla | `1.75rem`                   | 700  | 100 % |
| Fila y subtítulo   | `1.125rem`                  | 600  | 100 % |
| Texto y campos     | `1rem` (nunca menos)        | 400  | 100 % |
| Ayuda              | `0.875rem`                  | 400  | 100 % |

- Las cifras de kilos usan `tabular-nums`.
- Sin mayúsculas sostenidas en etiquetas y sin fuente monoespaciada.
- Texto alineado a la izquierda.

## Espacio y forma

- Escala: 4, 8, 12, 16, 24, 32, 48 px. Margen lateral: 16 px.
- Alto mínimo táctil: 48 px.
- Radios según jerarquía: chip 999 px, control 10 px, panel 14 px, etiqueta 4 px con ojal.
- Sombra solo en lo que flota: hoja de "Mover" y barra inferior.
- Sin animaciones de entrada. Solo hay transición al plegar una fila y al abrir la hoja. Se respeta `prefers-reduced-motion`.
- Foco siempre visible: contorno de 3 px en `tannat`, separado 2 px.
- Sin desplazamiento horizontal en ningún tamaño.

## Marca e icono

Isotipo: **racimo con tallo y hoja**. SVG propio de 32 × 32, tallo y granos en `tannat`, hoja en `parra`. Seis granos en pirámide invertida (3-2-1), para que se lea a 16 px. Es también el icono de la pestaña.

```
        ╲ ╭──╮
         ╲│ ❧│   hoja (parra), sale del tallo hacia la derecha
          ╲╰─╯
     ( ● ● ● )   tallo curvo arriba a la izquierda
       ( ● ● )
         ( ● )
```

Logotipo: isotipo y "grapy" en Archivo 700, ancho 90 %, en `tannat`.

## Navegación

```
Celular (375 px)                 Escritorio (desde 1280 px)
┌──────────────────────┐         ┌──────────────────────────────────────────┐
│ [racimo] grapy       │         │ [racimo] grapy          Recibir   Lotes   │
│                      │         ├──────────────────────────────────────────┤
│   … pantalla …       │         │   … pantalla en dos columnas …            │
│                      │         │                                          │
├──────────┬───────────┤         └──────────────────────────────────────────┘
│ Recibir  │  Lotes    │  barra inferior fija, icono y texto
└──────────┴───────────┘
```

La ficha del QR (`/origen/:id`) no muestra navegación.

## Recepción

**Una sola pantalla, dos momentos.** No hay paso aparte de resumen: la lista de filas **es** la revisión, y se guarda desde ahí.

### Momento 1: contar qué llegó

```
┌──────────────────────────────┐
│ ¿Qué llegó, cumpa?           │
│ ┌──────────────────────────┐ │
│ │ Don Mario, El Molino,    │ │  área grande; ayuda: "Puedes dictar
│ │ Uriondo, Tannat, 850 kg  │ │  con el micrófono del teclado"
│ │ al tanque 2              │ │
│ └──────────────────────────┘ │
│        Llenar a mano         │  enlace secundario
│ ┌──────────────────────────┐ │
│ │        Entender          │ │  única acción principal, abajo
│ └──────────────────────────┘ │
└──────────────────────────────┘
```

### Momento 2: revisar y guardar

Es igual después de la IA o de "Llenar a mano". Hay seis filas y cada una está **plegada** (dato y "Cambiar") o **abierta** (para elegir). Solo se abren las que hacen falta: por verificar, faltantes o vacías. Al elegir, la fila se pliega y se abre la siguiente pendiente.

```
┌──────────────────────────────────┐
│ Revisa la entrega                │
│ ⚠ ¿Tanque 2 o Tanque 3?          │  ambigüedades de la IA, sin trabar
│──────────────────────────────────│
│ Productor  Mario Vargas  Cambiar │  plegada
│┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄│
│┆ Viñedo   ⚠ Por verificar        ┆│  abierta, borde discontinuo
│┆ [ El Molino              ]      ┆│
│┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄│
│ Zona       Uriondo       Cambiar │
│ Variedad   Tannat        Cambiar │
│ Peso       850 kg        Cambiar │
│ Destino    Falta                 │  abierta, chips tocables
│  (Tanque 1)(Tanque 2)(Tanque 3)  │
│  (Prensa 1)(Barrica 1)           │
│ + Agregar observación            │  plegado por defecto
├──────────────────────────────────┤
│         Guardar entrega          │  fijo abajo, en parra
└──────────────────────────────────┘
```

| Campo                       | Control                                          |
| --------------------------- | ------------------------------------------------ |
| Zona (3)                    | Segmentado de 3                                  |
| Productor (5) y destino (5) | Chips                                            |
| Variedad (8)                | Chips; si la lista crece, se agrega un buscador  |
| Peso                        | Campo grande, `inputmode="decimal"`, sufijo "kg" |
| Viñedo                      | Texto corto opcional                             |
| Observaciones               | Plegado, texto libre                             |

Reglas:

- Pesos: "20.000" son veinte mil y "12,5" son doce y medio. Más de 20 000 kg avisa sin bloquear.
- Si un valor de la IA no está en la lista, la fila se abre con "La IA entendió: …" y los chips para elegir.
- Las preguntas por datos faltantes y las ambigüedades se muestran arriba.
- "Guardar entrega" no se deshabilita por datos incompletos: al pulsarlo se abren las filas con error, el foco va a la primera y el error dice cómo arreglarlo. Solo se deshabilita mientras envía.
- Nada de lo escrito se borra por un error.
- Si la IA falla: aviso y paso al momento 2 con el texto conservado.
- Se envía `registroIaId` si los datos salieron de la IA.

### Escritorio

Dos columnas. A la izquierda, el texto del asistente (siempre visible, se puede volver a "Entender") y las filas. A la derecha, fija, la **vista previa de la etiqueta**, que se llena mientras eliges, con "Guardar entrega" debajo.

```
┌────────────────────────────────┬─────────────────────────┐
│ ¿Qué llegó, cumpa?             │ ┌──────── ◯ ─────────┐  │
│ [ texto …………… ]  [ Entender ]  │ │ L-2026-····         │  │
│ ⚠ ambigüedades                 │ │ Tannat              │  │
│ Productor Mario Vargas Cambiar │ │ Mario Vargas 850 kg │  │
│ Viñedo ⚠ …                     │ └─────────────────────┘  │
│ …                              │ [   Guardar entrega   ]  │
└────────────────────────────────┴─────────────────────────┘
```

## Lote guardado: etiqueta con talón

```
┌──────────── ◯ ───────────┬┄┄┄┄┄┄┄┄┄┄┐
│ L-2026-0001              ┆  ▓▓ ▓▓▓  ┆  cuerpo: código enorme condensado,
│ Tannat                   ┆  ▓ ▓▓ ▓  ┆  variedad, productor, viñedo y kilos
│ Mario Vargas, El Molino  ┆  ▓▓▓ ▓▓  ┆  talón: QR, separado por una línea
│ 850 kg                   ┆  Escanea ┆  troquelada
└──────────────────────────┴┄┄┄┄┄┄┄┄┄┄┘
 ¡Chura, cumpa! Entrega guardada.
 [ Descargar QR ]   Recibir otra entrega
```

- En celular el talón va debajo del cuerpo, con troquel horizontal.
- El QR se descarga en PNG y abre `/origen/{id}`.
- La ficha del QR usa la etiqueta sin kilos ni talón, con el recorrido y el acceso a `/lotes/{id}`.

## Detalle y traslados

- Saldos como barras horizontales proporcionales por destino, con cifra y nombre (no solo la barra). Cada una tiene "Mover".
- "Mover" abre una hoja inferior en celular o un panel lateral en escritorio: origen fijo, destino en chips y kilos con el atajo "Todo".
- Antes de confirmar se ve cómo quedan los saldos: `Tanque 2: 550 → 250 kg` y `Tanque 3: 300 → 600 kg`.
- Si supera el saldo, error en línea. Ante un 409 se muestra el mensaje y se recargan los saldos; el mensaje se quita al corregir.
- El recorrido es una línea de tiempo vertical.

## Lista

- Celular: tarjetas con código condensado, variedad, productor, kilos y fecha. Escritorio: tabla.
- Buscador arriba: por código, productor o variedad, sin distinguir tildes ni mayúsculas.

## Componentes

| Componente      | Estados                                                                         |
| --------------- | ------------------------------------------------------------------------------- |
| Botón           | principal (tannat), confirmar (parra), secundario; ocupado                      |
| Chip            | normal, elegido (tannat tenue y marca), foco, deshabilitado                     |
| Fila de entrega | plegada, abierta, por verificar, falta, error                                   |
| Campo           | normal, foco, por verificar, error; etiqueta siempre visible, arriba            |
| Aviso           | información, éxito, verificar, error                                            |
| Estado de carga | cargando, error con "Reintentar", vacío con qué hacer                           |
| Navegación      | barra inferior en celular, barra superior en escritorio; no aparece en la ficha |

## Voz

Neutro, amigable y directo, de **tú**. El toque tarijeño aparece **solo en el saludo y al guardar**.

> **Borrador:** las frases locales debe validarlas el equipo.

| Momento          | Texto                                                                                            |
| ---------------- | ------------------------------------------------------------------------------------------------ |
| Saludo           | ¿Qué llegó, cumpa?                                                                               |
| Entrega guardada | ¡Chura, cumpa! Entrega guardada.                                                                 |
| Acciones         | Entender · Llenar a mano · Cambiar · Guardar entrega · Descargar QR · Mover · Confirmar traslado |
| Duda de la IA    | Por verificar                                                                                    |
| IA caída         | El asistente no está disponible. Llena los datos a mano.                                         |
| Error al guardar | No se pudo guardar. Tus datos siguen aquí: intenta de nuevo.                                     |
| Lista vacía      | Todavía no hay lotes. Recibe la primera entrega.                                                 |

- Una acción conserva su nombre en todo el flujo.
- Los errores dicen qué pasó y cómo arreglarlo, sin disculparse.
- Mayúscula solo al inicio de la frase.
- Pesos en `es-BO`, con "kg"; fechas en la hora local del celular.

## Lo que no está comprobado

Los bocetos se validan con capturas reales a 375 px y 1280 px desde el hito 2. Hasta una prueba con usuarios reales, "fácil de usar" es una intención, no un resultado medido.
