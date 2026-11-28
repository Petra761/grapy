# Visión general de la arquitectura

Monorepo con React, .NET 10 y PostgreSQL. Aquí se define dónde va cada cosa. El backend y el frontend ya existen.

## Carpetas del repositorio

```
/
├── frontend/              aplicación React
├── backend/               API .NET 10
├── docs/                  documentos, en .md y por categoría
├── .claude/               skills, subagentes, ajustes y specs
├── .agents/skills         enlace a .claude/skills para otros asistentes
├── .config/               herramientas de .NET (CSharpier)
├── AGENTS.md              reglas del equipo
├── CLAUDE.md              reglas propias de Claude Code
├── DESIGN.md              diseño del frontend
├── Dockerfile             imagen para Render (ver arquitectura/despliegue-render.md)
├── docker-compose.yml     PostgreSQL local
├── README.md
└── package.json           comandos de la raíz
```

## Backend

```
backend/
├── Controllers/    reciben HTTP y llaman a un servicio
├── Services/       reglas de negocio e integración con la IA
│   └── Prompts/    instrucciones que se envían a la IA
├── Repositories/   acceso a datos con EF Core
├── Models/         entidades
├── Dtos/           lo que entra y sale de la API
│   └── IA/         interpretación con IA (también es el formato de ia_registros.json_salida)
├── Data/           DbContext, datos semilla y Migrations/
└── Program.cs      configuración y dependencias
```

Flujo: `Controller → Service → Repository → DbContext → PostgreSQL`.

| Regla | Detalle |
|---|---|
| Controladores delgados | Sin lógica de negocio ni acceso a la base |
| Solo DTOs hacia fuera | Las entidades no salen de la API |
| Un archivo por clase | Cada interfaz va en la carpeta de su implementación |
| Errores | Se devuelven como ProblemDetails, con mensaje en español. Los servicios lanzan `ReglaDeNegocioException` y `Controllers/ManejadorDeErrores` la convierte |
| Configuración | La API lee el `.env` de la raíz al arrancar; una variable de entorno ya definida tiene prioridad |

## Frontend

```
frontend/src/
├── features/<feature>/
│   ├── components/   solo de esta feature
│   ├── hooks/
│   ├── api/          llamadas de la feature
│   ├── pages/
│   ├── types.ts
│   └── index.ts      lo público de la feature
├── components/       componentes reutilizables
│   └── ui/           componentes de shadcn/ui
├── shared/           cliente HTTP y utilidades
└── app/              rutas, layout y el CSS global
```

El frontend usa **Tailwind CSS** y **shadcn/ui**. Antes de tocarlo, lee el [contrato del frontend](contrato-frontend.md).

| Regla | Detalle |
|---|---|
| Features aisladas | Una feature no importa de otra |
| Compartir | Lo que usan dos o más pasa a `components/` o `shared/` |
| Puerta de entrada | Desde fuera solo se importa por `index.ts` |
| Dirección | `components/` y `shared/` no importan de `features/` |
| API | Las llamadas usan el cliente HTTP de `shared/` |

## Documentos

```
docs/
├── evento/reglas.md
├── arquitectura/vision-general.md
├── arquitectura/contrato-frontend.md
├── arquitectura/decisiones.md
├── producto/problema-y-alcance.md
├── producto/impacto-y-viabilidad.md
├── ia/evidencia.md
├── ia/uso-responsable.md
├── demo/demostracion.md
└── diagramas/
    ├── arquitectura.puml
    └── base-de-datos.dbml
```

<<<<<<< Updated upstream
De esta lista, por ahora existen este documento, `arquitectura/contrato-frontend.md`, `arquitectura/base-de-datos.md`, `arquitectura/despliegue-render.md` y `diagramas/base-de-datos.dbml`.
=======
De esta lista, por ahora existen este documento, el contrato del frontend y el modelo en `diagramas/`.
Por ahora existen este documento, `arquitectura/base-de-datos.md` y `diagramas/base-de-datos.dbml`.
>>>>>>> Stashed changes

- Diagrama del README: **Mermaid**, obligatorio.
- Diagramas complejos: **PlantUML** (`.puml`).
- Base de datos: **DBML**.

## Herramientas

- Comandos desde la raíz con `package.json` y pnpm, a través de Corepack: `corepack pnpm <comando>`.
- Disponibles: `install`, `dev` (con la API local), `build`, `format`, `format:check`.
- Prettier formatea lo que soporta, sin tocar C#. Los `.cs` usan solo CSharpier.
