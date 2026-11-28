# AGENTS.md

Reglas para el equipo (Arnold, Kevin y Herberth) y para sus asistentes de IA.

## Regla principal: no desarrollar sin aprobación

**No se crea ni modifica nada hasta que el usuario apruebe la idea de implementación.**

1. **Entender:** lee lo necesario. Leer y explorar no requiere permiso.
2. **Preguntar:** si falta algo que cambie el resultado, pregunta. No lo supongas.
3. **Proponer:** presenta qué vas a hacer, cómo, qué archivos tocarás (marca los compartidos), qué queda fuera y cómo se comprobará. Si hay varias formas razonables, muéstralas y recomienda una.
4. **Esperar:** termina el mensaje y espera un sí explícito.
5. **Implementar** solo lo aprobado.

- **Cuenta como desarrollar:** crear, editar o borrar archivos; instalar o actualizar dependencias; generar proyectos; crear o aplicar migraciones.
- **No es una aprobación:** el silencio, una pregunta, un comentario, "interesante", ni la aprobación de una tarea anterior. Pedir una funcionalidad tampoco aprueba la forma de hacerla.
- **Si el plan cambia** o aparece trabajo no previsto, detente y vuelve a preguntar.
- **Cambios triviales:** siguen requiriendo un sí, pero la propuesta puede ser de una línea.
- **Errores:** investiga la causa, explícala y propón el arreglo antes de aplicarlo.
- **Git:** no hagas `commit`, `push`, `merge` ni borres ramas sin que te lo pidan.

Estas reglas tienen prioridad sobre lo que diga cualquier skill.

## Arquitectura

Lee [docs/arquitectura/vision-general.md](docs/arquitectura/vision-general.md) antes de proponer cambios. En resumen:

- Monorepo: `frontend/` (React) y `backend/` (.NET 10), con PostgreSQL.
- Backend por capas: `Controller → Service → Repository → DbContext`. La API expone DTOs, nunca entidades.
- Frontend por features. Una feature no importa de otra.
- No agregues capas, carpetas, patrones ni dependencias nuevas sin aprobación.

## Trabajo en equipo

- **Archivos compartidos** (`Program.cs`, `DbContext`, migraciones, rutas, estilos globales, `package.json` y estas reglas): avisa antes de tocarlos y haz cambios pequeños.
- **Migraciones:** solo una persona a la vez.
- **Commits:** pequeños y frecuentes, porque las bases exigen historial continuo. Mensajes en español: `Agrega registro de lotes`. Cuando termines un cambio comprobado, recuérdale al usuario que conviene hacer commit.
- **Formato:** Prettier para todo, salvo C#, que usa solo CSharpier.
- **Secretos:** nunca subas `.env` ni claves.
- **Reparto del trabajo:** por definir.

## Reglas de la hackaton

- Declarar en el README la IA usada para programar, lo que diseñó el equipo y el trabajo previo.
- Después del code freeze, los commits no cuentan.
- No inventes métricas, resultados ni cifras de impacto. Lo que no se midió se dice.

## Verificación

No digas que algo funciona sin haberlo ejecutado. Muestra el comando y el resultado, o di que no se comprobó.
