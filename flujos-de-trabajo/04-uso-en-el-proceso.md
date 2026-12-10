# Flujos de trabajo: uso en las fases del proceso

## Contenido

El flujo de trabajo atraviesa todo el proceso. En su versión de equipo con Git y CI tiene 12 etapas:

```mermaid
flowchart TD
    A[1. Planificación] --> B[2. Rama]
    B --> C[3. Desarrollo]
    C --> D[4. Validación local]
    D --> E[5. Commit y push]
    E --> F[6. Pull request y revisión]
    F --> G[7. Integración continua]
    G --> H{¿Todo en verde?}
    H -- No --> C
    H -- Sí --> I[8. Merge a main]
    I --> J[9. Staging]
    J --> K[10. Producción]
    K --> L[11. Monitoreo]
    L --> M[12. Feedback]
    M --> A
```

### Ejemplo: de una tarea a un cambio integrado

1. **Planificación:** la tarea se escribe como historia de usuario («Como *rol*, quiero *acción*, para *beneficio*») con criterios de aceptación.
2. **Rama:** `git checkout -b feature/recuperar-contrasena` desde `main` actualizada.
3. **Desarrollo y validación local:** se escribe el código y las pruebas, y se ejecutan antes de subir.
4. **Commit y push:** commits pequeños con mensaje convencional.
5. **Pull request:** otra persona revisa lógica, pruebas y seguridad.
6. **CI:** el pipeline ejecuta lint, build y pruebas. Si falla, se corrige en la misma rama y se vuelve a ejecutar.
7. **Merge:** con revisión aprobada y CI en verde, se integra en `main` y se borra la rama.

### Definition of Done

Una tarea está terminada cuando cumple los criterios de aceptación, el código está revisado, las pruebas pasan en CI, la documentación está actualizada y el cambio se ha desplegado y comprobado.

## Uso por fase

| Fase | ¿Se usa? | Cómo |
|------|----------|------|
| [Análisis y estado del arte](../../proceso/01-analisis/) | Sí | Se decide qué flujo encaja con el proyecto (tamaño del equipo, cómo se entrega, madurez de las pruebas) |
| [Requisitos](../../proceso/02-requisitos/) | Sí | Historias de usuario y criterios de aceptación; define cuándo una tarea está «lista para empezar» |
| [Diseño](../../proceso/03-diseno/) | Sí | Las decisiones de diseño se registran en el repositorio y se revisan por pull request |
| [Enfoque y arquitectura](../../proceso/04-enfoque-y-arquitectura/) | Sí | Se elige metodología y flujo de código; las decisiones de arquitectura se documentan |
| [Entorno y control de versiones](../../proceso/05-entorno-y-control-de-versiones/) | Sí, es el núcleo | Git, ramas, convenciones de commits, protección de la rama principal y plantilla de PR |
| [Implementación](../../proceso/06-implementacion/) | Sí | Una rama por tarea, commits pequeños, pruebas junto al código |
| [Pruebas](../../proceso/07-pruebas/) | Sí | La integración continua ejecuta las pruebas en cada pull request |
| [Despliegue](../../proceso/08-despliegue/) | Sí | Entornos (local, staging, producción) y despliegue desde el artefacto validado |
| [Mantenimiento y documentación](../../proceso/09-mantenimiento-y-documentacion/) | Sí | Monitoreo, correcciones urgentes (hotfix) y retrospectiva; la documentación vive en el repositorio |

### Qué verificar siempre cuando una IA ayuda

Un asistente de IA puede proponer ramas, mensajes de commit, plantillas de PR o ficheros de CI. Hay que comprobar a mano:

- Que los **comandos de Git** hacen lo que dicen antes de ejecutarlos, sobre todo los que reescriben historial o borran ramas.
- Que los **ficheros de CI** usan versiones de acciones y de herramientas que existen hoy (la IA puede inventar o usar versiones antiguas).
- Que los mensajes de commit y el PR describen lo que realmente cambió.
- Que no se cuelan **claves ni datos personales** en commits o ficheros de configuración.

## Antes de abrir el pull request

- [ ] Los comandos se han probado y indican la versión.
- [ ] Las afirmaciones enlazan a una fuente primaria.
- [ ] No hay claves, tokens ni datos personales.
- [ ] Solo he modificado este fichero.
