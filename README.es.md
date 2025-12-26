# Plantilla de Proyecto

Este repositorio es una plantilla base para desarrollos futuros. Debe
adaptarse a cada proyecto manteniendo una estructura consistente, buena
documentacion y reglas operativas claras.

## Inicio Rapido

1) Revisa `AGENTS.md` para las reglas obligatorias.
2) Define el alcance, dominio y limites del servicio o app.
3) Implementa features con tests, esquemas y eventos cuando aplique.

## Estructura del Repositorio

- `apps/`  SPAs estaticas
- `servs/` Servicios backend de larga duracion
- `funcs/` Jobs serverless o de corta duracion
- `libs/`  Dominio compartido, utilidades, SDKs
- `infra/` Contenedores, orquestacion, IaC
- `data/`  Seeds, fixtures, migraciones
- `ai/`    Pipelines ML y entrenamiento

## Convenciones

- Modulos pequenos y de una sola responsabilidad.
- Scope de tenant explicito en todas las capas.
- Validar entrada y salida con esquemas.
- Emitir eventos de dominio en cada escritura.
- Preferir el orden de capas de arquitectura limpia.

## Flujo de Desarrollo

- Agregar nuevas features con tests y validacion de esquemas.
- Documentar cambios relevantes en este README.
- Cada servicio debe ser buildable, testeable y deployable independiente.

## Testing

Describe como ejecutar tests por workspace.
Ejemplo:

```sh
cd servs/ejemplo-servicio
npm test
```

## Entorno

Describe variables de entorno requeridas y valores por defecto.

## Despliegue

Describe pasos para build y ejecucion en contenedores.

## Licencia

Agregar detalles de licencia o referencia al archivo de licencia.
