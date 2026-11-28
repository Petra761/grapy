---
name: crear-feature
description: Úsala al crear o ampliar una feature, página o componente en frontend/src.
---

# Crear una feature

**Antes de escribir código**, la idea de implementación debe estar aprobada por el usuario (ver `AGENTS.md`).

## Propuesta que se aprueba

Nombre de la feature, pantallas, endpoints que consume, componentes que reutiliza o crea y archivos compartidos que toca.

## Estructura

```
src/features/<feature>/
  components/   solo de esta feature
  hooks/
  api/          llamadas de la feature, usando el cliente de shared/
  pages/
  types.ts
  index.ts      lo único que se puede importar desde fuera
```

Crea solo las carpetas que tengan archivos.

## Reglas

- Una feature no importa de otra.
- Antes de crear un componente, busca en `src/components/`.
- Lo que usan dos o más features pasa a `components/` (visual) o `shared/` (lo demás). Pregunta antes de moverlo.
- `components/` y `shared/` no importan de `features/`.
- Toda pantalla que cargue datos muestra carga, error y vacío.
- La ruta se registra en `src/app/`, que es compartido.

## Cierre

Compila, abre la pantalla y comprueba el flujo. Aplica Prettier.
