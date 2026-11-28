# Entorno de la hackaton

Reglas, skills y subagentes para trabajar con asistentes de IA. **No incluye código de la aplicación.**

## Uso en otra máquina

1. Copia esta carpeta completa, incluidas las ocultas (`.claude`, `.agents`).
2. Abre el asistente **dentro de esta carpeta** y acepta confiar en ella.
3. Comprueba que aparezcan las skills y los subagentes.

`.agents/skills` es un enlace simbólico. En Windows puede no crearse al copiar; en ese caso copia `.claude/skills` allí.

## Contenido

| Ruta | Qué es |
|---|---|
| `AGENTS.md` | Reglas, incluida la aprobación antes de desarrollar |
| `CLAUDE.md` | Cuándo usar subagentes y skills en Claude Code |
| `.claude/skills/` | Skills; ver [su origen](.claude/skills/ORIGEN.md) |
| `.claude/agents/` | Subagentes |
| `.claude/settings.json` | Inicia en modo plan, pide permiso para commit, push y merge, y bloquea la lectura de `.env` |
| `docs/arquitectura/` | Arquitectura de carpetas |

## Alcance de las protecciones

- La regla de aprobación son instrucciones: un asistente podría incumplirlas.
- `settings.json` solo lo aplica Claude Code, y se puede cambiar el modo en la sesión.
- Otros asistentes pueden no leer los subagentes ni los ajustes.

## Antes del evento

Confirmen con la organización si se permite traer este entorno, y decláralo como trabajo previo.
