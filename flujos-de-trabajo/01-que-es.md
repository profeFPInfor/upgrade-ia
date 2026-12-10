# Flujos de trabajo: qué es y para qué sirve

## Contenido

Un **flujo de trabajo** en el desarrollo de software es la secuencia repetible de pasos, herramientas y personas que convierte una idea o un requisito en un cambio funcionando en producción. No es una herramienta que se instala: es un acuerdo del equipo sobre **cómo** se trabaja.

Un flujo completo combina cuatro capas:

| Capa | Pregunta que responde | Ejemplos |
|---|---|---|
| Ciclo de vida (SDLC) | ¿Por qué fases pasa el software? | Requisitos, diseño, implementación, pruebas, despliegue, mantenimiento |
| Metodología | ¿Cómo se organiza el equipo? | Cascada, Scrum, Kanban |
| Flujo de código (Git) | ¿Cómo colaboran sin pisarse? | GitHub Flow, Git Flow, Trunk-Based |
| Automatización (DevOps) | ¿Cómo se valida y se entrega? | Integración y entrega continuas (CI/CD) |

```mermaid
flowchart LR
    A[Idea o necesidad] --> B[Metodología]
    B --> C[Flujo de código]
    C --> D[Automatización CI/CD]
    D --> E[Producción]
    E --> F[Monitoreo y feedback]
    F --> A
```

### Para qué sirve

- Reducir el tiempo entre «tengo una idea» y «alguien la está usando», sin perder calidad.
- Que varias personas trabajen en el mismo código sin sobrescribirse.
- Detectar errores pronto: pruebas y revisión antes de integrar, no después.
- Dejar rastro de qué se cambió y por qué.

### Para qué no sirve

- No garantiza por sí solo la calidad: sin pruebas ni revisión, un flujo bonito solo acelera los errores.
- No hay un flujo universal. Un equipo pequeño que despliega una web a diario no necesita lo mismo que un equipo que publica una app móvil por versiones.
- No sustituye la comunicación del equipo.

### Quién lo define

Nadie en concreto: cada equipo adopta y adapta el suyo. Los flujos de código más conocidos son documentación abierta de GitHub, de Atlassian y de la comunidad de *trunk-based development*; las metodologías (Scrum, Kanban) tienen sus propias guías públicas. Los enlaces están en [fuentes](06-fuentes.md).

## Antes de abrir el pull request

- [ ] Los comandos se han probado y indican la versión.
- [ ] Las afirmaciones enlazan a una fuente primaria.
- [ ] No hay claves, tokens ni datos personales.
- [ ] Solo he modificado este fichero.
