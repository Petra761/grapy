---
name: crear-endpoint
description: Úsala al crear o modificar un endpoint, servicio, repositorio, entidad o migración en backend/.
---

# Crear un endpoint

**Antes de escribir código**, la idea de implementación debe estar aprobada por el usuario (ver `AGENTS.md`).

Lee `docs/arquitectura/vision-general.md` y sigue el estilo del código existente.

## Propuesta que se aprueba

Ruta y método, entrada y salida, reglas de negocio, errores, cambios en la base y archivos que se tocan. Marca los archivos compartidos.

## Orden de implementación

1. `Models/`: la entidad, si hace falta.
2. `Data/`: configuración en el `DbContext`.
3. `Dtos/`: entrada y salida. Nunca se expone una entidad.
4. `Repositories/`: interfaz e implementación. Solo acceso a datos.
5. `Services/`: interfaz e implementación. Aquí van las reglas de negocio.
6. `Controllers/`: recibe HTTP, llama al servicio y devuelve el resultado. Usamos controladores, no Minimal APIs.
7. Registra las dependencias en `Program.cs`.

Un archivo por clase. Para convenciones HTTP usa la skill `dotnet-webapi`; para tablas, `postgresql-table-design`.

## Migraciones

- Pregunta antes de crear una. Solo una persona del equipo puede crearla a la vez.
- Antes, trae los cambios del repositorio.
- Nunca edites ni borres una migración que ya esté compartida.

## Cierre

Compila, prueba el endpoint y muestra la respuesta obtenida. Aplica CSharpier.
