# Flujo de trabajo en el desarrollo de software

> De una tarea a un cambio funcionando en producción: ramas, pull requests, integración continua y despliegue, y cómo encaja en las fases del proceso.

## Qué es y para qué sirve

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

Nadie en concreto: cada equipo adopta y adapta el suyo. Los flujos de código más conocidos son documentación abierta de GitHub, de Atlassian y de la comunidad de *trunk-based development*; las metodologías (Scrum, Kanban) tienen sus propias guías públicas. Los enlaces están en [Fuentes](#fuentes).

## Primeros pasos con Git

Para trabajar con un flujo de código basado en ramas solo hacen falta **Git** y una cuenta en una plataforma como GitHub. Lo demás (CI, despliegue) se configura en el repositorio.

### Requisitos

- Git instalado: ver la [documentación oficial de Git](https://git-scm.com/downloads).
- Una cuenta de GitHub y un repositorio al que tengas acceso.
- Opcional: GitHub Desktop, si prefieres interfaz gráfica.

Comprueba la instalación:

```bash
git --version
```

Resultado esperado (el número cambia según tu equipo): `git version 2.43.0`.

### Primer uso: rama, commit y fusión

Prueba hecha en local con **Git 2.43.0** (Linux), el 10-dic-2026. No usa GitHub, solo un repositorio temporal:

```bash
git init -b main demo && cd demo
echo hola > a.txt
git add . && git commit -m "chore: primer commit"

git checkout -b feature/ejemplo
echo mas >> a.txt
git commit -am "feat: añade ejemplo"

git checkout main
git merge --no-ff feature/ejemplo -m "Merge feature/ejemplo"
git branch -d feature/ejemplo
git log --oneline --graph
```

Resultado esperado: un historial con la rama fusionada.

```text
*   1203266 Merge feature/ejemplo
|\
| * 436ec41 feat: añade ejemplo
|/
* 69a2cd3 chore: primer commit
```

Los identificadores de los commits serán distintos en tu equipo.

### El mismo ciclo con un repositorio remoto

```bash
git checkout main && git pull
git checkout -b feature/nombre-descriptivo
# ...cambios...
git add . && git commit -m "feat: descripción corta"
git push -u origin feature/nombre-descriptivo
```

Después se abre el pull request desde la web de GitHub. El flujo completo está descrito en [GitHub Flow](https://docs.github.com/es/get-started/using-github/github-flow). Para un tutorial desde cero, mira [el del repositorio](../../docs/trabajoColaborativo/README.md).

## Configuración del equipo

Qué se configura para que el flujo se cumpla sin depender de la memoria de cada persona.

| Qué | Dónde | Para qué |
|---|---|---|
| Protección de la rama principal | Ajustes del repositorio en GitHub | Impedir subidas directas y exigir revisión y CI en verde |
| Plantilla de pull request | `.github/pull_request_template.md` | Que todo PR explique qué cambia, por qué y cómo se probó |
| Pruebas automáticas (CI) | `.github/workflows/*.yml` | Ejecutar lint, pruebas y build en cada PR |
| Revisores por área | `CODEOWNERS` | Asignar revisores automáticamente |
| Convención de commits | Acuerdo del equipo | Mensajes legibles y changelog automatizable |
| Variables y secretos | Gestor de secretos de la plataforma | No guardar claves en el repositorio |

### Configuración mínima para empezar

1. **Proteger `main`:** exigir pull request y, según el plan, revisiones aprobadas y comprobaciones (CI) en verde. Guía: [ramas protegidas](https://docs.github.com/es/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches). Según esa página, las ramas protegidas están disponibles en repositorios públicos con GitHub Free, y en públicos y privados con los planes de pago (Pro, Team, Enterprise); las restricciones de quién puede subir son más limitadas. Comprueba qué ofrece tu cuenta.
2. **Acordar la convención de ramas:** un prefijo por tipo de trabajo.

   | Prefijo | Uso |
   |---|---|
   | `feature/` | Nueva funcionalidad |
   | `fix/` | Corrección de un error |
   | `hotfix/` | Corrección urgente en producción |
   | `chore/` | Mantenimiento |

3. **Acordar los mensajes de commit** con [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/):

   ```text
   feat(auth): agrega recuperación de contraseña por correo
   fix(cart): corrige el cálculo del IVA con descuentos
   docs(readme): actualiza las instrucciones de instalación
   ```

4. **Plantilla de PR** mínima:

   ```markdown
   ## ¿Qué cambia?
   ## ¿Por qué?
   ## ¿Cómo se probó?
   ## Checklist
   - [ ] Pruebas añadidas o actualizadas
   - [ ] Documentación actualizada
   - [ ] Sin secretos en el código
   ```

5. **Versionado:** si publicas versiones, usa [versionado semántico](https://semver.org/lang/es/) (`MAJOR.MINOR.PATCH`).

### Secretos

Nunca se suben claves, tokens ni ficheros `.env`. En los ejemplos se usan marcadores como `TU_CLAVE`. La configuración va en variables de entorno, siguiendo [The Twelve-Factor App](https://12factor.net/), cuyo factor III dice que la configuración se guarda en el entorno.

### Estrategias de fusión

| Estrategia | Resultado |
|---|---|
| Squash and merge | Un solo commit limpio por PR |
| Merge commit | Conserva todo el historial de la rama |
| Rebase and merge | Historial lineal con los commits individuales |

La elección es del equipo; lo importante es que sea la misma para todos.

## Uso en las fases del proceso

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

### Uso por fase

| Fase | ¿Se usa? | Cómo |
|------|----------|------|
| [Análisis y estado del arte](../01-analisis/) | Sí | Se decide qué flujo encaja con el proyecto (tamaño del equipo, cómo se entrega, madurez de las pruebas) |
| [Requisitos](../02-requisitos/) | Sí | Historias de usuario y criterios de aceptación; define cuándo una tarea está «lista para empezar» |
| [Diseño](../03-diseno/) | Sí | Las decisiones de diseño se registran en el repositorio y se revisan por pull request |
| [Enfoque y arquitectura](../04-enfoque-y-arquitectura/) | Sí | Se elige metodología y flujo de código; las decisiones de arquitectura se documentan |
| [Entorno y control de versiones](../05-entorno-y-control-de-versiones/) | Sí, es el núcleo | Git, ramas, convenciones de commits, protección de la rama principal y plantilla de PR |
| [Implementación](../06-implementacion/) | Sí | Una rama por tarea, commits pequeños, pruebas junto al código |
| [Pruebas](../07-pruebas/) | Sí | La integración continua ejecuta las pruebas en cada pull request |
| [Despliegue](../08-despliegue/) | Sí | Entornos (local, staging, producción) y despliegue desde el artefacto validado |
| [Mantenimiento y documentación](../09-mantenimiento-y-documentacion/) | Sí | Monitoreo, correcciones urgentes (hotfix) y retrospectiva; la documentación vive en el repositorio |

### Qué verificar siempre cuando una IA ayuda

Un asistente de IA puede proponer ramas, mensajes de commit, plantillas de PR o ficheros de CI. Hay que comprobar a mano:

- Que los **comandos de Git** hacen lo que dicen antes de ejecutarlos, sobre todo los que reescriben historial o borran ramas.
- Que los **ficheros de CI** usan versiones de acciones y de herramientas que existen hoy (la IA puede inventar o usar versiones antiguas).
- Que los mensajes de commit y el PR describen lo que realmente cambió.
- Que no se cuelan **claves ni datos personales** en commits o ficheros de configuración.

## Límites y alternativas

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

## Fuentes

Todas las fuentes se consultaron el 10-dic-2026 con una herramienta que devuelve una copia almacenada de cada página; entre paréntesis va la fecha de esa copia cuando la herramienta la indica. Lo que se afirma en este documento sobre cada fuente es lo que esa copia decía.

### Git y GitHub

| Fuente | Qué contiene | Consultado |
|---|---|---|
| [Pro Git, en español](https://git-scm.com/book/es/v2) | Índice del libro Pro Git (2.ª edición, 2014, Chacon y Straub) con licencia CC BY-NC-SA 3.0. Incluye ramificaciones y flujos de trabajo | 10-dic-2026 |
| [Flujo de trabajo de GitHub](https://docs.github.com/es/get-started/using-github/github-flow) | Tres pasos: crear y trabajar en una rama, abrir una solicitud de cambios y atender revisiones, fusionar y limpiar | 10-dic-2026 |
| [Acerca de las ramas protegidas](https://docs.github.com/es/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) | Reglas que se pueden exigir (revisiones, comprobaciones, conversaciones resueltas, historial lineal, etc.) y qué plan o visibilidad las permite | 10-dic-2026 (copia de 17-oct-2026) |
| [Documentación de GitHub Actions](https://docs.github.com/es/actions) | Servicio de GitHub para automatizar tareas, como pipelines de CI/CD | 10-dic-2026 (copia de 25-oct-2026) |

### Convenciones

| Fuente | Qué contiene | Consultado |
|---|---|---|
| [Commits Convencionales 1.0.0](https://www.conventionalcommits.org/es/v1.0.0/) | Formato del mensaje (encabezado, cuerpo y notas al pie) y los tipos `feat` y `fix`, que se corresponden con MINOR y PATCH de SemVer | 10-dic-2026 |
| [Versionado Semántico 2.0.0](https://semver.org/lang/es/) | Definición de MAYOR, MENOR y PARCHE, y de las versiones 0.y.z de desarrollo inicial | 10-dic-2026 |
| [The Twelve-Factor App](https://12factor.net/) | Doce principios para aplicaciones de servicio. El factor III dice que la configuración se guarda en el entorno. La versión en español (`12factor.net/es/`) no se pudo abrir, por eso se enlaza la página principal | 10-dic-2026 |

### Flujos de código y metodologías

| Fuente | Qué contiene | Consultado |
|---|---|---|
| [Trunk Based Development](https://trunkbaseddevelopment.com/) | Define el modelo, indica que las ramas de funcionalidad deben ser de corta duración y que las *feature flags* ocultan trabajo incompleto | 10-dic-2026 |
| [Flujo de trabajo de Gitflow (Atlassian)](https://www.atlassian.com/es/git/tutorials/comparing-workflows/gitflow-workflow) | Las ramas main, develop, feature, release y hotfix | 10-dic-2026 |
| [Manifiesto por el Desarrollo Ágil de Software](https://agilemanifesto.org/iso/es/manifesto.html) | Los cuatro valores del manifiesto | 10-dic-2026 |
| [Guía de Scrum (versión de noviembre de 2020)](https://scrumguides.org/scrum-guide.html) | Roles, eventos y Sprint de un mes como máximo | 10-dic-2026 |

### Métricas y seguridad

| Fuente | Qué contiene | Consultado |
|---|---|---|
| [Métricas DORA](https://dora.dev/guides/dora-metrics/) | Cinco métricas de entrega, en dos grupos (rendimiento e inestabilidad); la de tiempo de recuperación sustituyó a MTTR | 10-dic-2026 |
| [OWASP Top 10](https://owasp.org/www-project-top-ten/) | Riesgos de seguridad más críticos en aplicaciones web; edición vigente: 2025 | 10-dic-2026 |

### Lo que no se ha podido verificar

- La versión en español de The Twelve-Factor App (no carga).
- Que cada copia almacenada coincida con la página en directo: abre los enlaces antes de entregar.
