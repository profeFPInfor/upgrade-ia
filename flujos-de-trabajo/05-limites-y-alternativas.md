# Flujos de trabajo: límites, costes y alternativas

## Contenido

Un flujo de trabajo no tiene licencia ni cuota, pero sí **costes**: tiempo de revisión, mantenimiento del pipeline y disciplina del equipo. Y las herramientas que lo soportan sí pueden tener límites según el plan (por ejemplo, las protecciones de ramas o los minutos de CI): consúltalos en la documentación de tu plataforma, porque cambian.

### Límites habituales

| Límite | Consecuencia |
|---|---|
| Las pruebas automáticas son pocas o inestables | El CI da falsa seguridad o el equipo lo ignora |
| Los PR son enormes | Revisiones superficiales; se escapan errores |
| Las ramas viven semanas | Conflictos de fusión dolorosos |
| Solo se mide la velocidad | Se publica rápido, pero con más fallos |
| Se usan métricas para evaluar personas | Se manipulan las cifras; hay que medir el sistema, no a los individuos |

### Alternativas de flujo de código

| Flujo | Idea | Encaja bien en | Contras |
|---|---|---|---|
| **GitHub Flow** | Una rama por tarea, solicitud de cambios con revisión y fusión ([GitHub](https://docs.github.com/es/get-started/using-github/github-flow)) | Web y SaaS con despliegue continuo | No gestiona bien varias versiones en producción a la vez |
| **Git Flow** | Ramas `main` y `develop`, y las de apoyo `feature`, `release` y `hotfix` ([Atlassian](https://www.atlassian.com/es/git/tutorials/comparing-workflows/gitflow-workflow)) | Software con versiones publicadas (móvil, escritorio) | Más ramas y más conflictos; pesado para despliegue continuo |
| **Trunk-Based** | El equipo colabora en una única rama principal y las ramas de funcionalidad son de corta duración ([fuente](https://trunkbaseddevelopment.com/)) | Equipos con buena automatización y *feature flags* | Exige pruebas sólidas y disciplina |

### Cómo elegir

| Si... | Tiende hacia... |
|---|---|
| Despliegas una web a diario | GitHub Flow o Trunk-Based |
| Publicas versiones empaquetadas | Git Flow o ramas de *release* |
| Tus pruebas automáticas son escasas | GitHub Flow e invertir primero en pruebas |
| Tu equipo es pequeño (1-10 personas) | Scrum o Kanban ligero |
| Hay riesgo regulatorio alto | Añadir trazabilidad y aprobaciones al pipeline |

En el repositorio de este curso se usa un flujo cercano a GitHub Flow: una rama por Issue, pull request hacia `main` y revisión del profesor (ver [CONTRIBUTING](../../CONTRIBUTING.md)).

### Alternativas de metodología

- **Scrum:** iteraciones fijas (sprints) de un mes como máximo, tres roles (Product Owner, Scrum Master y Developers) y los eventos de planificación, Daily Scrum, revisión y retrospectiva, según la [Guía de Scrum de 2020](https://scrumguides.org/scrum-guide.html).
- **Kanban:** flujo continuo con un tablero y límite de trabajo en curso; sirve bien para mantenimiento y trabajo impredecible.
- **Cascada:** fases secuenciales; solo para requisitos estables y regulados.

### Antipatrones frecuentes

| Antipatrón | Solución |
|---|---|
| Ramas de larga vida | Ramas cortas e integración frecuente |
| PR gigantes | PR pequeños y enfocados |
| «Funciona en mi máquina» | Entornos reproducibles (contenedores) |
| Pipeline lento o con pruebas inestables | Optimizar y eliminar las pruebas intermitentes |
| Secretos en el repositorio | Gestor de secretos y detección automática |
| Ignorar la deuda técnica | Reservar tiempo fijo para refactorizar |

## Antes de abrir el pull request

- [ ] Los comandos se han probado y indican la versión.
- [ ] Las afirmaciones enlazan a una fuente primaria.
- [ ] No hay claves, tokens ni datos personales.
- [ ] Solo he modificado este fichero.
