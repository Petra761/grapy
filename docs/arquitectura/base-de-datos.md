# Base de datos y contrato de la API

Modelo: [base-de-datos.dbml](../diagramas/base-de-datos.dbml). Es la base común del equipo.

**Regla:** nadie pide ni devuelve un dato que no salga de este modelo. Para cambiarlo se avisa a los tres, se actualizan los dos archivos y solo Arnold crea la migración.

## Diagrama

```mermaid
erDiagram
  productores ||--o{ lotes : entrega
  variedades ||--o{ lotes : clasifica
  lotes ||--o{ movimientos : tiene
  destinos |o--o{ movimientos : origen
  destinos ||--o{ movimientos : destino
  lotes |o--o| ia_registros : origen
```

## Convenciones

- PostgreSQL 18, la misma versión en local (`docker-compose.yml`) y en el despliegue.
- Tablas y columnas en `snake_case` (paquete `EFCore.NamingConventions`).
- Ids `uuid`, fechas `timestamptz`, pesos en kg como `numeric(10,2)` (`decimal` en C#).
- Claves foráneas con `ON DELETE RESTRICT` e índice. No hay borrado.
- Las restricciones `CHECK`, la secuencia y el índice parcial descritos en el DBML van en la configuración del `DbContext` para que la migración los cree.

## Tablas

| Tabla | Qué guarda |
|---|---|
| `productores` | Quién entrega la uva |
| `variedades` | Lista de variedades |
| `destinos` | Tanques, prensas y barricas |
| `lotes` | Una entrega recibida |
| `movimientos` | Dónde entró la uva de un lote y cómo se trasladó |
| `ia_registros` | Cada intento del asistente, para medir la IA |

Las zonas no tienen tabla: son una lista fija (`Uriondo`, `San Lorenzo`, `Valle de la Concepción`) en el código y en el `CHECK` de `lotes.zona`.

El código del lote usa una sola secuencia que **no se reinicia cada año** y admite hasta 9999 lotes. Puede dejar saltos en la numeración. El año sale de la hora de la base de datos.

## Reglas de movimientos y saldo

1. **Recepción:** en una sola transacción se crea el lote y un movimiento con `origen_id` vacío, `destino_id` elegido y `kg = peso_kg`.
2. **Traslado:** movimiento con origen y destino distintos. Puede mover una parte o todo lo que hay en el origen.
3. **Saldo de un lote en un destino:** kg que entraron menos kg que salieron. No se guarda.
4. **Sin saldo negativo:** el traslado no puede superar el saldo del lote en el origen. Se bloquea la fila del lote (`SELECT ... FOR UPDATE`), se calcula el saldo y se inserta, todo en la misma transacción.
5. El total del lote siempre es `peso_kg`: en esta versión la uva no sale de los destinos.

```sql
SELECT destino, SUM(kg) AS saldo_kg
FROM (
  SELECT destino_id AS destino, kg FROM movimientos WHERE lote_id = :lote
  UNION ALL
  SELECT origen_id, -kg FROM movimientos WHERE lote_id = :lote AND origen_id IS NOT NULL
) m
GROUP BY destino
HAVING SUM(kg) > 0;
```

Ejemplo: se reciben 850 kg en Tanque 2 y se pasan 300 a Tanque 3. Saldos: Tanque 2 = 550, Tanque 3 = 300.

## Registro de la IA

- `POST /api/ia/interpretar` crea una fila en cada intento. Si la IA falla, guarda `error` y deja `json_salida` vacío.
- `json_salida` guarda la respuesta que se le propuso a la persona, ya comparada con las listas.
- Al crear un lote con `registroIaId`: `origen_registro = 'IA'`, se llena `lote_id` y en `campos_corregidos` van los campos que la persona cambió: `productor`, `vinedo`, `zona`, `variedad`, `pesoKg`, `destino`.
- Sin `registroIaId`, `origen_registro = 'Manual'`.
- Un registro ya usado en un lote no puede usarse en otro.
- Una fila sin `lote_id` es una propuesta que no se guardó.
- No se envían a Groq datos innecesarios.

## Datos semilla

Son **datos de ejemplo, no reales**. Los ids son fijos para que la base, los datos simulados del frontend y la evaluación coincidan.

| Productor | id |
|---|---|
| Mario Vargas | `11111111-1111-4111-8111-000000000001` |
| Elena Tapia | `11111111-1111-4111-8111-000000000002` |
| Carlos Aramayo | `11111111-1111-4111-8111-000000000003` |
| Rosa Colque | `11111111-1111-4111-8111-000000000004` |
| Juan Rueda | `11111111-1111-4111-8111-000000000005` |

| Variedad | id |
|---|---|
| Tannat | `22222222-2222-4222-8222-000000000001` |
| Cabernet Sauvignon | `22222222-2222-4222-8222-000000000002` |
| Malbec | `22222222-2222-4222-8222-000000000003` |
| Merlot | `22222222-2222-4222-8222-000000000004` |
| Syrah | `22222222-2222-4222-8222-000000000005` |
| Moscatel de Alejandría | `22222222-2222-4222-8222-000000000006` |
| Chardonnay | `22222222-2222-4222-8222-000000000007` |
| Sauvignon Blanc | `22222222-2222-4222-8222-000000000008` |

| Destino | Tipo | id |
|---|---|---|
| Tanque 1 | `tanque` | `33333333-3333-4333-8333-000000000001` |
| Tanque 2 | `tanque` | `33333333-3333-4333-8333-000000000002` |
| Tanque 3 | `tanque` | `33333333-3333-4333-8333-000000000003` |
| Prensa 1 | `prensa` | `33333333-3333-4333-8333-000000000004` |
| Barrica 1 | `barrica` | `33333333-3333-4333-8333-000000000005` |

## Contrato de la API

JSON en camelCase. Las fechas van en ISO 8601 y los pesos son números en kg. Los errores son ProblemDetails con mensaje en español: 400 datos no válidos, 404 no existe, 409 conflicto con el saldo o con un `registroIaId` ya usado, 503 IA no disponible.

| Endpoint | Dueño |
|---|---|
| `GET /api/catalogos` | Arnold |
| `GET /api/lotes` | Arnold |
| `POST /api/lotes` | Arnold |
| `GET /api/lotes/{id}` | Arnold |
| `POST /api/lotes/{id}/movimientos` | Arnold |
| `GET /api/publico/lotes/{id}` | Arnold |
| `POST /api/ia/interpretar` | Kevin |

En los ejemplos, `"<uuid>"` representa un id y `?` marca lo opcional (puede ser `null`).

### `GET /api/catalogos` → 200

```json
{
  "productores": [{ "id": "<uuid>", "nombre": "Mario Vargas" }],
  "variedades": [{ "id": "<uuid>", "nombre": "Tannat" }],
  "destinos": [{ "id": "<uuid>", "nombre": "Tanque 2" }],
  "zonas": ["Uriondo", "San Lorenzo", "Valle de la Concepción"]
}
```

### `POST /api/lotes` → 201 `LoteDetalle`

```json
{
  "productorId": "<uuid>",
  "variedadId": "<uuid>",
  "zona": "Uriondo",
  "vinedo": "El Molino",
  "pesoKg": 850,
  "destinoId": "<uuid>",
  "observaciones": null,
  "registroIaId": null
}
```

Opcionales: `vinedo`, `observaciones` y `registroIaId`.

### `GET /api/lotes` → 200

Ordenados del más reciente al más antiguo.

```json
[
  {
    "id": "<uuid>",
    "codigo": "L-2026-0001",
    "productor": "Mario Vargas",
    "variedad": "Tannat",
    "pesoKg": 850,
    "fechaRecepcion": "2026-11-28T14:00:00Z"
  }
]
```

### `GET /api/lotes/{id}` → 200 `LoteDetalle`

```json
{
  "id": "<uuid>",
  "codigo": "L-2026-0001",
  "productor": "Mario Vargas",
  "variedad": "Tannat",
  "pesoKg": 850,
  "fechaRecepcion": "2026-11-28T14:00:00Z",
  "zona": "Uriondo",
  "vinedo": "El Molino",
  "observaciones": null,
  "origenRegistro": "Manual",
  "saldos": [
    { "destinoId": "<uuid>", "destino": "Tanque 2", "kg": 550 },
    { "destinoId": "<uuid>", "destino": "Tanque 3", "kg": 300 }
  ],
  "movimientos": [
    { "origen": null, "destino": "Tanque 2", "kg": 850, "fecha": "2026-11-28T14:00:00Z" },
    { "origen": "Tanque 2", "destino": "Tanque 3", "kg": 300, "fecha": "2026-11-28T15:00:00Z" }
  ]
}
```

`saldos` solo incluye destinos con saldo mayor que cero. `movimientos` va del más antiguo al más reciente.

### `POST /api/lotes/{id}/movimientos` → 201 `LoteDetalle`

```json
{ "origenId": "<uuid>", "destinoId": "<uuid>", "kg": 300 }
```

### `GET /api/publico/lotes/{id}` → 200

No incluye pesos, observaciones ni datos de la IA.

```json
{
  "codigo": "L-2026-0001",
  "productor": "Mario Vargas",
  "vinedo": "El Molino",
  "zona": "Uriondo",
  "variedad": "Tannat",
  "fechaRecepcion": "2026-11-28T14:00:00Z",
  "recorrido": [
    { "origen": null, "destino": "Tanque 2", "fecha": "2026-11-28T14:00:00Z" }
  ]
}
```

El QR apunta a la página del frontend `/origen/{id}`.

### `POST /api/ia/interpretar` → 200

Entrada:

```json
{ "texto": "Don Mario Vargas, El Molino, Uriondo, Tannat, 850 kilos al tanque 2" }
```

Salida:

```json
{
  "registroIaId": "<uuid>",
  "productor": { "valor": "Mario Vargas", "id": "<uuid>", "confianza": 0.95, "porVerificar": false },
  "vinedo": { "valor": "El Molino", "id": null, "confianza": 0.7, "porVerificar": true },
  "zona": { "valor": "Uriondo", "id": null, "confianza": 0.9, "porVerificar": false },
  "variedad": { "valor": "Tannat", "id": "<uuid>", "confianza": 0.98, "porVerificar": false },
  "pesoKg": { "valor": 850, "id": null, "confianza": 0.97, "porVerificar": false },
  "destino": { "valor": "Tanque 2", "id": "<uuid>", "confianza": 0.92, "porVerificar": false },
  "faltantes": [],
  "ambiguedades": []
}
```

Los números del ejemplo son ilustrativos.

- Los seis campos van siempre. Si uno falta: `valor` e `id` en `null`, `porVerificar` en `false` y su nombre en `faltantes`.
- `productor`, `variedad` y `destino` tienen `id` solo si coinciden con la lista. `vinedo`, `zona` y `pesoKg` nunca tienen `id`.
- `porVerificar` es `true` si la confianza es menor que 0,8, o si `productor`, `variedad`, `destino` o `zona` no coinciden con su lista.
- La confianza la declara el modelo y no está calibrada: el control principal es la comparación con las listas.
- `faltantes` usa los nombres de los campos; `ambiguedades` es una lista de frases en español para mostrar a la persona.
- Este endpoint no guarda lotes.

## Cómo levantar la base

Requiere Docker. Desde la raíz del repositorio:

```powershell
Copy-Item .env.example .env
```

Escribe una clave en `POSTGRES_PASSWORD` dentro de `.env` y levanta la base:

```powershell
docker compose up -d
```

Completa también `ConnectionStrings__Default` en `.env`, con el formato que indica `.env.example`. La API lee ese archivo al arrancar; una variable definida en la terminal tiene prioridad.

```powershell
dotnet tool restore
```

```powershell
dotnet run --project backend
```

La API queda en `http://localhost:5080` y su descripción OpenAPI en `/openapi/v1.json`.
