@AGENTS.md

# Claude Code

## Cuidar el contexto con subagentes

Delega cuando la tarea genere mucho texto del que solo importa la conclusión. Estás autorizado a usar estos subagentes sin pedir permiso, porque ninguno desarrolla.

| Subagente | Cuándo usarlo |
|---|---|
| `explorador` | Buscar en muchos archivos o entender cómo funciona una parte |
| `investigador` | Consultar documentación o comparar librerías y servicios |
| `verificador` | Compilar, probar y revisar formato |
| `diagnosticador` | Investigar un error con trazas o registros largos |
| `revisor-arquitectura` | Revisar cambios contra las reglas antes de un commit |

- No delegues lo que se resuelve leyendo uno o dos archivos conocidos.
- Dale a cada subagente una tarea concreta, con lo que necesita saber. No hereda la conversación.
- Un subagente no aprueba nada: la aprobación solo la da el usuario.
- No uses subagentes para escribir código.

## Skills del proyecto

- Del equipo: `crear-endpoint`, `crear-feature`, `evidencia-ia`, `revisar-entrega`, `simulacro-jurado`.
- De apoyo: `dotnet-webapi`, `postgresql-table-design`, `vercel-react-best-practices`, `frontend-design`, `modern-web-guidance`.

Si una skill contradice `AGENTS.md` o la arquitectura, manda `AGENTS.md`. En particular:

- `dotnet-webapi` sugiere Minimal APIs en proyectos nuevos: aquí se usan **controladores**.
- `vercel-react-best-practices` incluye reglas de Next.js: aquí no se usa Next.js.
- `frontend-design` no puede romper la reutilización de componentes ni la claridad.
- Las skills de Superpowers pueden pedir guardar documentos en `docs/superpowers/` o hacer commits. Guarda esos documentos en `.claude/specs/` y no hagas commits sin permiso.
- Si una skill indica usar subagentes que escriban código, no lo hagas sin aprobación expresa.
