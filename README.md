# grapy

La recepción de uva, en un solo lugar. Proyecto para la Hackathon Regional 2026, sede Tarija.

## Problema y usuario

La información de cada entrega de uva necesita estar centralizada. grapy la reúne en un solo lugar y facilita el registro: la persona describe la entrega con sus palabras, la IA propone los datos del formulario y la persona los revisa antes de guardar.

**Usuario:** quien registra la recepción en una bodega vitivinícola de Tarija, desde el celular.

## Estado

| Parte                                                    | Estado                    |
| -------------------------------------------------------- | ------------------------- |
| Describir la entrega y recibir la propuesta de la IA     | Implementado              |
| Llenado manual y revisión antes de guardar               | Implementado              |
| Guardar el lote y generar su QR                          | Implementado              |
| Ficha de origen del QR                                   | Implementado              |
| Lista y búsqueda de lotes                                | Implementado              |
| Traslados de kilos entre destinos                        | Solo en la API            |
| Saldos y traslados en pantalla                           | Pendiente                 |
| Inicio de sesión y control de acceso                     | No existe                 |
| Despliegue en Render                                     | Preparado en el repositorio |

Los productores, variedades y destinos incluidos son datos de ejemplo.

## Arquitectura

```mermaid
flowchart LR
  U[Celular] --> F[React]
  F -->|/api| C[Controller]
  subgraph API [API .NET 10]
    C --> S[Service]
    S --> R[Repository]
    R --> D[DbContext]
  end
  D --> P[(PostgreSQL)]
  S -->|texto de la entrega| G[Modelo en Groq]
```

La API expone DTOs, nunca entidades. Más detalle en [docs/arquitectura](docs/arquitectura/vision-general.md).

## Cómo ejecutarlo

Requisitos: Docker, SDK de .NET 10 y Node.js con Corepack.

1. Copia `.env.example` como `.env` y completa `POSTGRES_PASSWORD`, `ConnectionStrings__Default`, `Groq__ApiKey` y `Groq__Model`.
2. Levanta la base de datos:

   ```bash
   docker compose up -d
   ```

3. Arranca la API en `http://localhost:5080` (aplica las migraciones al arrancar):

   ```bash
   dotnet run --project backend
   ```

4. En otra terminal, arranca el frontend:

   ```bash
   cd frontend
   corepack pnpm install
   corepack pnpm dev
   ```

### Despliegue

El [Dockerfile](Dockerfile) de la raíz compila el frontend y la API lo sirve en la misma URL. Los pasos para Render están en [docs/arquitectura/despliegue-render.md](docs/arquitectura/despliegue-render.md).

## Inteligencia artificial en el producto

- **Qué hace:** convierte una frase en una propuesta de productor, viñedo, zona, variedad, peso y destino, y señala ambigüedades. No guarda lotes ni interviene en los traslados.
- **Modelo:** se llama a Groq desde el servidor; el modelo se configura con `Groq__Model` (ejemplo: `openai/gpt-oss-20b`).
- **Por verificar:** se marcan los datos con confianza baja o ausente y los que no coinciden exactamente con las listas. La confianza la declara el modelo y no está calibrada.
- **Alternativa sin IA:** el formulario manual está siempre disponible. Si la IA falla, el texto escrito se conserva.
- **Supervisión humana:** nada se guarda hasta que la persona pulsa "Guardar entrega". Las marcas "Por verificar" avisan, no bloquean.
- **Registro:** se guardan el texto, la respuesta o el error, el modelo, la latencia y los campos que la persona corrigió.

### Evidencia

**Pendiente de medir.** Todavía no hay casos de prueba, resultados ni comparación de tiempos o aciertos frente al llenado manual.

## Privacidad y límites

- El texto escrito se envía a Groq y se guarda en la base de datos, incluso si la IA falla. Puede incluir datos personales; no se anonimiza ni tiene plazo de borrado.
- No hay inicio de sesión. Quien tenga acceso a la API puede crear y consultar lotes, y consumir la cuota de la IA.
- La ficha del QR no muestra kilos ni observaciones, pero eso **no es control de acceso**.
- El modelo puede equivocarse o proponer un dato de la lista que no corresponde: hay que revisar antes de guardar.

## Declaración de uso de IA y trabajo previo

**IA usada para programar:** GitHub Copilot y Claude Code. No se usaron otras. La IA que forma parte del producto es el modelo en Groq descrito arriba.

**Equipo:** Arnold, Kevin y Herberth. El equipo definió el problema y la idea de la solución: centralizar la recepción de uva y usar IA para ayudar a llenar el formulario.

**Trabajo previo:**

- Entorno de trabajo con asistentes de IA, sin código de la aplicación: reglas (`AGENTS.md`, `CLAUDE.md`), subagentes (`.claude/agents/`), ajustes y documentación de la arquitectura de carpetas.
- Skills propias del equipo y de terceros; su origen y licencias están en [.claude/skills/ORIGEN.md](.claude/skills/ORIGEN.md).
- Para las diapositivas se usó la skill [frontend-slides](https://github.com/zarazhangrui/frontend-slides), de terceros, instalada durante la preparación de la presentación.

## Presentación

[docs/presentacion/index.html](docs/presentacion/index.html): ábrela en el navegador. Flechas para avanzar, `N` para las notas del orador, `E` para editar texto y `Ctrl+S` para descargar la copia editada.
