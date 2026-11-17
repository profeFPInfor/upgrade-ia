# Flujo de Trabajo del Desarrollo de Software

> De una necesidad de negocio a un cambio funcionando en producción, paso a paso.

---

## 1. Vista general

```mermaid
flowchart TD
    A[1. Planificación] --> B[2. Creación de rama]
    B --> C[3. Desarrollo]
    C --> D[4. Validación local]
    D --> E[5. Commit y Push]
    E --> F[6. Pull Request y Code Review]
    F --> G[7. Integración Continua - CI]
    G --> H{¿Todo en verde?}
    H -- No --> C
    H -- Sí --> I[8. Merge a main]
    I --> J[9. Despliegue a Staging]
    J --> K[10. Despliegue a Producción - CD]
    K --> L[11. Monitoreo]
    L --> M[12. Feedback y mejora]
    M --> A
```

| # | Etapa | Responsable principal | Resultado |
|---|---|---|---|
| 1 | Planificación | Product Owner + equipo | Tarea lista para desarrollar |
| 2 | Creación de rama | Desarrollador | Rama aislada de trabajo |
| 3 | Desarrollo | Desarrollador | Código + pruebas |
| 4 | Validación local | Desarrollador | Cambio verificado en local |
| 5 | Commit y Push | Desarrollador | Código en el repositorio remoto |
| 6 | Pull Request y Code Review | Desarrollador + revisor | Cambio aprobado |
| 7 | Integración Continua | Pipeline automático | Build y pruebas validados |
| 8 | Merge | Desarrollador / revisor | Código en la rama principal |
| 9 | Staging | Pipeline + QA | Cambio validado en pre-producción |
| 10 | Producción | Pipeline / DevOps | Cambio disponible para usuarios |
| 11 | Monitoreo | Equipo / DevOps | Salud del sistema vigilada |
| 12 | Feedback | Todo el equipo | Aprendizajes y nuevo backlog |

---

## 2. El flujo en detalle

### Etapa 1: Planificación

**Objetivo:** convertir una necesidad en una tarea clara, priorizada y lista para desarrollar.

**Qué se hace:**
- El Product Owner prioriza el backlog.
- El equipo refina la tarea: aclara el alcance, resuelve dudas y estima el esfuerzo.
- Se redactan los **criterios de aceptación**.
- Se toma la tarea en un tablero (Jira, Linear, Azure Boards, GitHub Projects).

**Formato de historia de usuario:**
> Como *[rol]*, quiero *[acción]*, para *[beneficio]*.

**Criterios de aceptación (ejemplo):**
```gherkin
Dado que el usuario está en "Olvidé mi contraseña"
Cuando ingresa un correo registrado
Entonces recibe un enlace válido por 30 minutos
```

**Definition of Ready (lista para empezar):**
- [ ] Criterios de aceptación claros
- [ ] Diseño o prototipo disponible (si aplica)
- [ ] Dependencias identificadas
- [ ] Tarea estimada y priorizada

**Salida:** tarea en estado *Por hacer / Lista para desarrollo*.

---

### Etapa 2: Creación de rama

**Objetivo:** aislar el trabajo para no afectar a los demás.

```bash
git checkout main
git pull origin main
git checkout -b feature/PROJ-123-recuperar-contrasena
```

**Convención de nombres:**

| Prefijo | Uso | Ejemplo |
|---|---|---|
| `feature/` | Nueva funcionalidad | `feature/PROJ-123-login-google` |
| `fix/` | Corrección de error | `fix/PROJ-456-calculo-iva` |
| `hotfix/` | Corrección urgente en producción | `hotfix/PROJ-789-caida-pagos` |
| `chore/` | Mantenimiento | `chore/actualizar-dependencias` |

**Reglas:**
- Una rama por tarea.
- Ramas de corta duración (idealmente de horas a pocos días).
- Siempre partir de `main` actualizado.

**Salida:** rama creada y tarea movida a *En progreso*.

---

### Etapa 3: Desarrollo

**Objetivo:** implementar la funcionalidad cumpliendo los criterios de aceptación.

**Qué se hace:**
- Se escribe el código en el IDE.
- Se escriben o actualizan las **pruebas** (idealmente guiadas por TDD: rojo → verde → refactor).
- Se respetan los estándares del equipo (estilo, arquitectura, seguridad).
- Se actualiza la documentación si el cambio lo requiere.
- Si la funcionalidad queda incompleta, se oculta tras un **feature flag**.

**Salida:** código y pruebas que cumplen la tarea.

---

### Etapa 4: Validación local

**Objetivo:** detectar errores antes de que otros los vean.

```bash
npm run lint      # estilo y errores estáticos
npm test          # pruebas unitarias e integración
npm run build     # compilación
```

- Se prueba manualmente el caso principal y los casos límite.
- **Pre-commit hooks** (Husky, pre-commit) automatizan lint y formato antes de cada commit.

**Salida:** todo pasa en la máquina del desarrollador.

---

### Etapa 5: Commit y Push

**Objetivo:** guardar el trabajo en commits pequeños y claros y subirlo al repositorio.

**Mensajes con Conventional Commits:**
```text
feat(auth): agrega recuperación de contraseña por correo
fix(cart): corrige el cálculo del IVA con descuentos
test(auth): añade pruebas del flujo de recuperación
```

```bash
git add .
git commit -m "feat(auth): agrega recuperación de contraseña por correo"
git push origin feature/PROJ-123-recuperar-contrasena
```

**Reglas:**
- Commits pequeños y atómicos (un cambio lógico por commit).
- Nunca subir contraseñas, tokens ni claves.

**Salida:** rama publicada en GitHub / GitLab / Bitbucket.

---

### Etapa 6: Pull Request y Code Review

**Objetivo:** que otra persona revise el cambio antes de integrarlo.

**Plantilla de PR:**
```markdown
## ¿Qué cambia?
## ¿Por qué?
## ¿Cómo se probó?
## Checklist
- [ ] Pruebas añadidas o actualizadas
- [ ] Documentación actualizada
- [ ] Sin secretos en el código
```

**El revisor verifica:**
- Que cumple los criterios de aceptación.
- Lógica, legibilidad y mantenibilidad.
- Pruebas suficientes.
- Seguridad y rendimiento.

**Buenas prácticas:**
- PRs pequeños (idealmente menos de 400 líneas).
- Revisar rápido: un PR abierto es trabajo bloqueado.
- Comentarios sobre el código, no sobre la persona; marcar lo opcional como `nit:`.

**Salida:** PR aprobado (mínimo 1 aprobación).

---

### Etapa 7: Integración Continua (CI)

**Objetivo:** validar automáticamente que el cambio no rompe nada.

```mermaid
flowchart LR
    A[Checkout] --> B[Instalar dependencias]
    B --> C[Lint]
    C --> D[Build]
    D --> E[Pruebas unitarias]
    E --> F[Pruebas de integración]
    F --> G[Análisis de calidad]
    G --> H[Escaneo de seguridad]
    H --> I[Publicar artefacto]
```

| Paso del pipeline | Qué valida | Herramientas comunes |
|---|---|---|
| Lint / formato | Estilo y errores estáticos | ESLint, Prettier, Checkstyle |
| Build | Que el proyecto compila | npm, Maven, Gradle, Docker |
| Pruebas | Que el comportamiento es correcto | Jest, JUnit, Pytest |
| Calidad | Duplicación, complejidad, cobertura | SonarQube |
| Seguridad | Dependencias y código vulnerable, secretos | Dependabot, Snyk, Gitleaks |
| Artefacto | Imagen o paquete versionado | Docker, registros de paquetes |

**Si falla:** el PR queda bloqueado, se notifica al desarrollador, se corrige y se sube un nuevo commit (el pipeline se ejecuta de nuevo).

**Salida:** pipeline en verde.

---

### Etapa 8: Merge a la rama principal

**Condiciones para fusionar** (se configuran como *branch protection*):
- [x] Al menos 1 aprobación
- [x] CI en verde
- [x] Rama actualizada con `main`
- [x] Conversaciones del PR resueltas

| Estrategia | Resultado |
|---|---|
| **Squash and merge** | Un solo commit limpio por PR (la más usada) |
| **Merge commit** | Conserva todo el historial de la rama |
| **Rebase and merge** | Historial lineal con commits individuales |

Después del merge se **elimina la rama** y la tarea pasa a *Hecho / En despliegue*.

**Salida:** cambio integrado en `main`.

---

### Etapa 9: Despliegue a Staging

**Objetivo:** validar el cambio en un entorno casi idéntico a producción.

**Qué ocurre:**
1. El pipeline toma el artefacto generado en CI (se construye **una sola vez**).
2. Lo despliega automáticamente en **Staging**.
3. Se ejecutan **pruebas de humo** y pruebas E2E.
4. QA y Product Owner validan los criterios de aceptación.

| Entorno | Propósito |
|---|---|
| **Local** | Desarrollo y pruebas del programador |
| **Testing / QA** | Verificación por el equipo de calidad |
| **Staging** | Réplica de producción, validación final |
| **Producción** | Usuarios reales |

**Salida:** cambio validado y listo para producción.

---

### Etapa 10: Despliegue a Producción (CD)

**Objetivo:** poner el cambio en manos de los usuarios de forma segura.

| Modalidad | Descripción |
|---|---|
| **Entrega Continua** | Todo queda listo; el paso a producción requiere aprobación manual |
| **Despliegue Continuo** | Si las pruebas pasan, se despliega automáticamente |

**Estrategias para reducir riesgo:**

| Estrategia | Cómo funciona |
|---|---|
| **Rolling update** | Se reemplazan las instancias gradualmente |
| **Blue/Green** | Dos entornos idénticos; el tráfico se cambia de uno a otro (rollback instantáneo) |
| **Canary** | Se expone a un pequeño porcentaje de usuarios y se amplía si todo va bien |
| **Feature flags** | La funcionalidad se activa o desactiva sin volver a desplegar |

**Plan de reversa:** siempre debe existir una forma rápida de volver atrás (rollback) o de corregir hacia adelante (roll-forward).

**Salida:** versión en producción, con notas de versión y *tag* (por ejemplo `v2.4.1`).

---

### Etapa 11: Monitoreo

**Objetivo:** confirmar que el cambio funciona bien en vivo y detectar problemas rápido.

| Qué se observa | Herramientas |
|---|---|
| **Logs:** eventos detallados | ELK, Loki, CloudWatch |
| **Métricas:** latencia, errores, uso de recursos | Prometheus, Grafana, Datadog |
| **Trazas:** recorrido de una petición | Jaeger, OpenTelemetry |
| **Errores de aplicación** | Sentry, Rollbar |

**Señales clave:** latencia, tráfico, tasa de errores y saturación.

**Si algo falla:**
```mermaid
flowchart LR
    A[Alerta] --> B[Evaluar severidad]
    B --> C[Mitigar: rollback o desactivar flag]
    C --> D[Resolver causa]
    D --> E[Postmortem sin culpas]
```

**Salida:** sistema estable y alertas configuradas.

---

### Etapa 12: Feedback y mejora continua

**Objetivo:** aprender y alimentar el siguiente ciclo.

- Se recogen datos de uso y comentarios de usuarios.
- Se revisan las métricas del flujo.
- En la **retrospectiva** el equipo define qué mejorar.
- Los hallazgos entran al backlog y el ciclo vuelve a la **Etapa 1**.

---

## 3. Flujos especiales

### 3.1 Corrección urgente (Hotfix)

Para errores críticos en producción:

```mermaid
flowchart LR
    A[Error crítico detectado] --> B[Rama hotfix desde main]
    B --> C[Corrección mínima + prueba]
    C --> D[PR de revisión rápida]
    D --> E[CI]
    E --> F[Despliegue inmediato a producción]
    F --> G[Verificar y monitorear]
    G --> H[Postmortem]
```

Reglas: cambio **mínimo**, revisión rápida pero obligatoria, el pipeline **no se omite**.

### 3.2 Cuando el CI falla

```mermaid
flowchart LR
    A[CI falla] --> B[Revisar logs del pipeline]
    B --> C[Reproducir en local]
    C --> D[Corregir y hacer commit]
    D --> E[Push: el CI corre de nuevo]
```

### 3.3 Cuando el Code Review pide cambios

```mermaid
flowchart LR
    A[Revisor solicita cambios] --> B[Desarrollador ajusta]
    B --> C[Push al mismo PR]
    C --> D[Nueva revisión]
    D --> E[Aprobación]
```

---

## 4. Definition of Done (criterio de "terminado")

Una tarea solo está terminada cuando:

- [ ] Cumple todos los criterios de aceptación
- [ ] El código fue revisado y aprobado
- [ ] Las pruebas pasan en CI
- [ ] Sin vulnerabilidades críticas detectadas
- [ ] Documentación actualizada
- [ ] Desplegada y validada en staging
- [ ] Desplegada en producción y monitoreada
- [ ] Aprobada por el Product Owner

---

## 5. Roles en el flujo

| Rol | Participa en | Responsabilidad |
|---|---|---|
| **Product Owner** | 1, 9, 12 | Prioriza y valida el valor entregado |
| **Desarrollador** | 2 a 8 | Construye, prueba y propone el cambio |
| **Revisor (par)** | 6 | Garantiza calidad y conocimiento compartido |
| **QA** | 7, 9 | Verifica calidad y criterios de aceptación |
| **DevOps / SRE** | 7, 9, 10, 11 | Mantiene pipelines, infraestructura y operación |
| **Scrum Master / Líder** | 1, 12 | Facilita el proceso y elimina bloqueos |

---

## 6. Resumen en una línea por etapa

| # | Etapa | En una frase |
|---|---|---|
| 1 | Planificación | Definir qué se hará y cuándo está listo |
| 2 | Rama | Aislar el trabajo |
| 3 | Desarrollo | Escribir código y pruebas |
| 4 | Validación local | Verificar antes de compartir |
| 5 | Commit y Push | Guardar y subir cambios pequeños |
| 6 | PR y Review | Que otra persona revise |
| 7 | CI | Validar automáticamente |
| 8 | Merge | Integrar a `main` |
| 9 | Staging | Validar en un entorno como producción |
| 10 | Producción | Entregar al usuario de forma segura |
| 11 | Monitoreo | Vigilar que todo funcione |
| 12 | Feedback | Aprender y volver a empezar |


# Guía Exhaustiva: Flujos de Trabajo en el Desarrollo de Software

> **De la idea al producto en producción: ciclo de vida, metodologías, control de versiones, CI/CD, DevSecOps y métricas.**

Un **flujo de trabajo (workflow)** en el desarrollo de software es una secuencia estructurada y repetible de procesos, herramientas y personas que interactúan para transformar una idea o requisito en un producto de software **funcional, seguro y mantenible**.

---

## Tabla de contenidos

1. [Visión general: las capas de un flujo de trabajo](#1-visión-general-las-capas-de-un-flujo-de-trabajo)
2. [El Ciclo de Vida del Desarrollo de Software (SDLC)](#2-el-ciclo-de-vida-del-desarrollo-de-software-sdlc)
3. [Metodologías de gestión (nivel de equipo)](#3-metodologías-de-gestión-nivel-de-equipo)
4. [Flujos de trabajo de código (Git Workflows)](#4-flujos-de-trabajo-de-código-git-workflows)
5. [Buenas prácticas de control de versiones](#5-buenas-prácticas-de-control-de-versiones)
6. [Estrategia de pruebas](#6-estrategia-de-pruebas)
7. [DevOps, CI/CD y automatización](#7-devops-cicd-y-automatización)
8. [Estrategias de despliegue y lanzamiento](#8-estrategias-de-despliegue-y-lanzamiento)
9. [DevSecOps: la seguridad dentro del flujo](#9-devsecops-la-seguridad-dentro-del-flujo)
10. [Observabilidad, monitoreo y gestión de incidentes](#10-observabilidad-monitoreo-y-gestión-de-incidentes)
11. [Métricas: cómo medir un buen flujo de trabajo](#11-métricas-cómo-medir-un-buen-flujo-de-trabajo)
12. [Documentación y gestión del conocimiento](#12-documentación-y-gestión-del-conocimiento)
13. [El flujo moderno ideal, paso a paso](#13-el-flujo-moderno-ideal-paso-a-paso)
14. [Cómo elegir el flujo adecuado](#14-cómo-elegir-el-flujo-adecuado)
15. [Antipatrones comunes](#15-antipatrones-comunes)
16. [Hoja de ruta de madurez](#16-hoja-de-ruta-de-madurez)
17. [Conclusión](#17-conclusión)
18. [Glosario](#18-glosario)

---

## 1. Visión general: las capas de un flujo de trabajo

Un flujo de trabajo completo no es una sola cosa: es la combinación de **cuatro capas** que se complementan.

| Capa | Pregunta que responde | Ejemplos |
|---|---|---|
| **Ciclo de vida (SDLC)** | ¿Por qué fases pasa el software? | Requisitos, diseño, desarrollo, pruebas, despliegue, mantenimiento |
| **Metodología** | ¿Cómo se organiza el equipo? | Cascada, Scrum, Kanban, XP, Shape Up |
| **Flujo de código (Git)** | ¿Cómo colaboran los programadores sin pisarse? | GitHub Flow, Git Flow, Trunk-Based |
| **Automatización (DevOps)** | ¿Cómo se valida y se entrega el software? | CI/CD, IaC, observabilidad, DevSecOps |

```mermaid
flowchart LR
    A[Idea / Necesidad] --> B[Metodología<br/>Scrum · Kanban]
    B --> C[Flujo de código<br/>Git Workflow]
    C --> D[Automatización<br/>CI/CD]
    D --> E[Producción]
    E --> F[Monitoreo y feedback]
    F --> A
```

> **Idea clave:** un buen flujo de trabajo reduce el tiempo entre *"tengo una idea"* y *"el usuario la está usando"*, sin sacrificar calidad ni seguridad.

---

## 2. El Ciclo de Vida del Desarrollo de Software (SDLC)

Independientemente de la metodología, casi todo proyecto atraviesa estas fases fundamentales:

| # | Fase | Qué se define | Roles principales | Entregables típicos |
|---|---|---|---|---|
| 1 | **Análisis de requisitos** | *Qué* debe hacer el software | Product Owner, analista de negocio, cliente | Historias de usuario, casos de uso, criterios de aceptación |
| 2 | **Diseño** | *Cómo* se va a construir | Arquitectos, diseñadores UX/UI | Diagramas de arquitectura, modelo de datos, prototipos, ADRs |
| 3 | **Implementación** | Construcción del código | Desarrolladores frontend, backend, móvil | Código fuente, pull requests, APIs |
| 4 | **Pruebas** | Verificación de calidad | QA, desarrolladores | Planes de prueba, reportes de bugs, cobertura |
| 5 | **Despliegue** | Publicación a producción | DevOps, SRE, desarrolladores | Releases, notas de versión, pipelines |
| 6 | **Mantenimiento** | Evolución y soporte | Todo el equipo, soporte | Parches, mejoras, deuda técnica reducida |

### 2.1 Requisitos funcionales vs. no funcionales

- **Funcionales:** lo que el sistema *hace* ("el usuario puede restablecer su contraseña").
- **No funcionales (atributos de calidad):** *cómo* lo hace: rendimiento, seguridad, escalabilidad, disponibilidad, accesibilidad, usabilidad, mantenibilidad.

> Los requisitos no funcionales son la causa más frecuente de rediseños costosos: se deben definir **desde el inicio**.

### 2.2 Cómo escribir una buena historia de usuario

Formato clásico:

> **Como** *[rol]* **quiero** *[acción]* **para** *[beneficio]*.

Criterio **INVEST** para evaluar su calidad:

| Letra | Significado | Descripción |
|---|---|---|
| **I** | Independent | Se puede desarrollar sin depender de otras historias |
| **N** | Negotiable | Los detalles se pueden conversar |
| **V** | Valuable | Aporta valor al usuario o al negocio |
| **E** | Estimable | El equipo puede estimar su esfuerzo |
| **S** | Small | Cabe en una iteración |
| **T** | Testable | Tiene criterios de aceptación verificables |

**Ejemplo de criterios de aceptación (formato Gherkin / BDD):**

```gherkin
Escenario: Restablecer contraseña con correo válido
  Dado que el usuario está en la pantalla "Olvidé mi contraseña"
  Cuando ingresa un correo registrado y confirma
  Entonces recibe un enlace de restablecimiento válido por 30 minutos
```

### 2.3 Definition of Ready y Definition of Done

| Concepto | Pregunta | Ejemplo de criterios |
|---|---|---|
| **Definition of Ready (DoR)** | ¿Está lista la tarea para empezar? | Criterios de aceptación claros, diseño disponible, dependencias identificadas |
| **Definition of Done (DoD)** | ¿Está realmente terminada? | Código revisado, pruebas pasando, documentación actualizada, desplegado en staging, sin vulnerabilidades críticas |

---

## 3. Metodologías de gestión (nivel de equipo)

La forma de ejecutar las fases del SDLC depende de la metodología elegida.

### 3.1 Modelo en Cascada (Waterfall)

Flujo **lineal y secuencial**: cada fase debe terminar al 100% antes de iniciar la siguiente.

```mermaid
flowchart TD
    A[Requisitos] --> B[Diseño] --> C[Implementación] --> D[Pruebas] --> E[Despliegue] --> F[Mantenimiento]
```

- **Cuándo usarlo:** requisitos rígidos, claros y estables desde el día uno (software médico, aeroespacial, sistemas regulados).
- **Ventajas:** documentación exhaustiva, hitos claros, fácil de auditar y presupuestar.
- **Desventajas:** poca flexibilidad ante cambios; los errores de requisitos se detectan tarde y corregirlos es muy costoso; el usuario ve el producto solo al final.

> **Variante: Modelo en V.** Cada fase de construcción tiene su fase de verificación asociada (requisitos ↔ pruebas de aceptación, diseño ↔ pruebas de integración). Muy usado en industrias con certificación.

### 3.2 Metodologías Ágiles (Agile)

Estándar de la industria actual. Se basa en el **desarrollo iterativo e incremental**: en lugar de entregar todo al final, se entregan partes funcionales cada pocas semanas, incorporando feedback continuo.

**Los 4 valores del Manifiesto Ágil (2001):**

1. Individuos e interacciones **sobre** procesos y herramientas.
2. Software funcionando **sobre** documentación exhaustiva.
3. Colaboración con el cliente **sobre** negociación contractual.
4. Respuesta ante el cambio **sobre** seguir un plan.

#### Scrum

El trabajo se divide en **Sprints** (ciclos de 1 a 4 semanas), cada uno con planificación, desarrollo, prueba y entrega.

| Elemento | Detalle |
|---|---|
| **Roles** | *Product Owner* (prioriza el valor), *Scrum Master* (facilita el proceso), *Developers* (construyen el incremento) |
| **Eventos** | *Sprint Planning*, *Daily Scrum* (15 min), *Sprint Review* (demo a stakeholders), *Sprint Retrospective* (mejora del proceso) |
| **Artefactos** | *Product Backlog*, *Sprint Backlog*, *Incremento* |

```mermaid
flowchart LR
    PB[Product Backlog] --> SP[Sprint Planning]
    SP --> SB[Sprint Backlog]
    SB --> S[Sprint 1-4 semanas<br/>con Daily Scrum]
    S --> I[Incremento funcional]
    I --> R[Sprint Review]
    R --> RT[Retrospectiva]
    RT --> SP
```

**Estimación:** *Story Points* (escala relativa, a menudo Fibonacci: 1, 2, 3, 5, 8, 13) y *Planning Poker*. Se mide la **velocidad** del equipo para proyectar entregas.

#### Kanban

Flujo **continuo y visual**. Un tablero con columnas (*Por hacer → En progreso → En revisión → Listo*) hace visible el trabajo.

**Prácticas centrales:**

1. Visualizar el flujo de trabajo.
2. **Limitar el trabajo en curso (WIP)** para evitar cuellos de botella.
3. Gestionar y medir el flujo (*lead time*, *cycle time*, *throughput*).
4. Hacer explícitas las políticas del proceso.
5. Mejorar de forma continua.

#### Scrum vs. Kanban

| Aspecto | Scrum | Kanban |
|---|---|---|
| Cadencia | Iteraciones fijas (sprints) | Flujo continuo |
| Roles | Definidos (PO, SM, Devs) | No prescribe roles |
| Cambios durante la iteración | Se evitan | Se permiten en cualquier momento |
| Métrica principal | Velocidad | Cycle time / throughput |
| Ideal para | Desarrollo de producto con objetivos por iteración | Soporte, mantenimiento, trabajo impredecible |

> **Scrumban:** híbrido que combina la estructura de Scrum con los límites WIP de Kanban.

### 3.3 Otras metodologías y marcos relevantes

| Enfoque | Idea central | Cuándo considerarlo |
|---|---|---|
| **Extreme Programming (XP)** | Prácticas técnicas rigurosas: TDD, programación en pareja, integración continua, refactorización | Equipos que buscan excelencia técnica |
| **Lean Software Development** | Eliminar desperdicio, entregar rápido, empoderar al equipo | Optimizar procesos existentes |
| **Shape Up (Basecamp)** | Ciclos de 6 semanas con *appetite* fijo y alcance flexible; sin backlog eterno | Equipos de producto pequeños y autónomos |
| **SAFe / LeSS / Nexus** | Marcos para escalar ágil a muchos equipos | Grandes organizaciones coordinando múltiples equipos |
| **Espiral** | Iteraciones guiadas por análisis de riesgos | Proyectos grandes con alto riesgo técnico |
| **Dual-Track Agile** | Descubrimiento (investigar qué construir) y entrega (construirlo) en paralelo | Productos donde la incertidumbre es alta |

### 3.4 Ceremonias y artefactos: guía rápida

| Ceremonia | Propósito | Duración típica |
|---|---|---|
| Refinamiento del backlog | Aclarar y estimar historias futuras | 1–2 h por semana |
| Planificación | Decidir qué se hará en el sprint | 2–4 h |
| Daily | Sincronizar y detectar bloqueos | 15 min |
| Review | Mostrar el incremento y recoger feedback | 1–2 h |
| Retrospectiva | Mejorar la forma de trabajar | 1–1,5 h |

---

## 4. Flujos de trabajo de código (Git Workflows)

A nivel de código, los desarrolladores necesitan un flujo para **colaborar sin sobrescribir el trabajo de sus compañeros**, usando control de versiones como **Git**.

### 4.1 GitHub Flow

Simple, rápido y excelente para equipos que despliegan constantemente (Despliegue Continuo).

```mermaid
gitGraph
    commit id: "main estable"
    branch feature/nueva-pantalla
    checkout feature/nueva-pantalla
    commit id: "Implementa UI"
    commit id: "Agrega tests"
    checkout main
    merge feature/nueva-pantalla id: "PR aprobado"
    commit id: "Deploy"
```

1. Se parte de una rama principal (`main`), que **siempre debe ser desplegable**.
2. Se crea una rama por tarea (`feature/nueva-pantalla`).
3. Se escribe código y se hacen *commits*.
4. Se abre un *Pull Request* (PR) para revisión.
5. Tras aprobación y CI en verde, se fusiona con `main`.
6. Se despliega inmediatamente.

- **Ventajas:** mínima complejidad, curva de aprendizaje baja, encaja con CD.
- **Limitaciones:** no gestiona bien múltiples versiones en producción en paralelo.

### 4.2 Git Flow

Más estricto, ideal para proyectos con **versiones lanzadas periódicamente** (apps móviles, software de escritorio, librerías con versiones mantenidas).

| Rama | Tipo | Propósito |
|---|---|---|
| `main` | Permanente | Código en producción (cada commit es una versión) |
| `develop` | Permanente | Integración del trabajo nuevo |
| `feature/*` | Temporal | Nuevas características; salen y vuelven a `develop` |
| `release/*` | Temporal | Estabilización previa a lanzar una versión |
| `hotfix/*` | Temporal | Corrección urgente directamente desde `main` |

```mermaid
gitGraph
    commit id: "v1.0" tag: "v1.0"
    branch develop
    checkout develop
    commit id: "base"
    branch feature/login
    checkout feature/login
    commit id: "login"
    checkout develop
    merge feature/login
    branch release/1.1
    checkout release/1.1
    commit id: "ajustes finales"
    checkout main
    merge release/1.1 tag: "v1.1"
    checkout develop
    merge release/1.1
```

- **Ventajas:** orden claro, soporta lanzamientos planificados y varias versiones.
- **Desventajas:** más ramas, más merges y conflictos; **su propio autor ha señalado que no es la mejor opción** para software con despliegue continuo.

### 4.3 Trunk-Based Development

Todos integran en una única rama (`trunk`/`main`) **múltiples veces al día**, con ramas muy cortas (horas, máximo uno o dos días) o directamente sobre el tronco.

**Requisitos para que funcione:**

- Suite de pruebas automatizadas sólida y rápida.
- **Feature flags** para ocultar funcionalidad incompleta.
- CI que bloquea merges rotos.
- Cultura de commits pequeños y revisión ágil.

**Ventajas:** casi elimina los "merge hells", acelera el feedback, y es la práctica que más correlaciona con alto rendimiento según los estudios DORA.

### 4.4 Comparativa de estrategias

| Criterio | GitHub Flow | Git Flow | Trunk-Based |
|---|---|---|---|
| Complejidad | Baja | Alta | Baja (alta disciplina) |
| Duración de ramas | Días | Días a semanas | Horas |
| Frecuencia de integración | Alta | Media/baja | Muy alta |
| Ideal para | Web, SaaS | Software versionado, móvil | Equipos con CI/CD maduro |
| Dependencia de feature flags | Media | Baja | **Alta** |
| Riesgo de conflictos | Medio | Alto | Bajo |

### 4.5 Otras variantes

- **GitLab Flow:** añade ramas de entorno (`staging`, `production`) sobre GitHub Flow.
- **Forking Workflow:** cada colaborador trabaja en su *fork* y propone cambios por PR; típico del código abierto.
- **Release Flow / ramas de release:** usado por equipos grandes que parten de trunk y crean ramas de release solo cuando hace falta.

---

## 5. Buenas prácticas de control de versiones

### 5.1 Conventional Commits

Estandarizan los mensajes y permiten **generar changelogs y versiones automáticamente**.

```text
<tipo>(<alcance opcional>): <descripción>

feat(auth): agrega inicio de sesión con Google
fix(cart): corrige el cálculo del IVA en pedidos con descuento
docs(readme): actualiza instrucciones de instalación
refactor(api): simplifica el manejo de errores
chore(deps): actualiza dependencias
```

| Tipo | Uso |
|---|---|
| `feat` | Nueva funcionalidad |
| `fix` | Corrección de error |
| `docs` | Solo documentación |
| `refactor` | Cambio interno sin alterar comportamiento |
| `test` | Añadir o corregir pruebas |
| `perf` | Mejora de rendimiento |
| `chore` / `ci` / `build` | Tareas de mantenimiento, pipelines, build |

### 5.2 Versionado Semántico (SemVer)

Formato **MAJOR.MINOR.PATCH** (ej. `2.4.1`):

- **MAJOR:** cambios incompatibles con versiones anteriores.
- **MINOR:** nueva funcionalidad compatible.
- **PATCH:** correcciones compatibles.

### 5.3 Pull Requests y Code Review efectivos

**Para quien envía el PR:**

- PRs pequeños y enfocados (idealmente < 400 líneas).
- Descripción clara: qué, por qué y cómo probarlo.
- Auto-revisión antes de solicitar revisión.
- Enlace a la tarea/ticket.

**Para quien revisa:**

- Revisar rápido (el PR abierto es trabajo bloqueado).
- Comentar el código, no a la persona; preguntar antes de afirmar.
- Distinguir bloqueantes de sugerencias (`nit:`).
- Verificar lógica, legibilidad, pruebas, seguridad y rendimiento.

**Plantilla de PR sugerida:**

```markdown
## ¿Qué cambia?
## ¿Por qué?
## ¿Cómo se probó?
## Checklist
- [ ] Pruebas añadidas/actualizadas
- [ ] Documentación actualizada
- [ ] Sin secretos ni credenciales en el código
- [ ] Probado en local/staging
```

### 5.4 Protección de ramas

Configurar en `main`:

- Requerir PR (sin push directo).
- Requerir mínimo 1–2 aprobaciones.
- Requerir que el CI pase antes del merge.
- Exigir historial lineal o *squash merge* según la política del equipo.
- Archivo **CODEOWNERS** para asignar revisores automáticamente por área.

### 5.5 Estrategias de merge

| Estrategia | Resultado | Cuándo usarla |
|---|---|---|
| **Merge commit** | Conserva todo el historial de la rama | Cuando importa la trazabilidad completa |
| **Squash and merge** | Un solo commit limpio por PR | Historial limpio y legible en `main` |
| **Rebase and merge** | Historial lineal con commits individuales | Equipos que valoran historial lineal detallado |

---

## 6. Estrategia de pruebas

### 6.1 La pirámide de pruebas

```text
            /\
           /  \         E2E / UI  (pocas, lentas, costosas)
          /----\
         /      \       Integración  (cantidad media)
        /--------\
       /          \     Unitarias  (muchas, rápidas, baratas)
      /------------\
```

| Nivel | Qué verifica | Velocidad | Cantidad recomendada |
|---|---|---|---|
| **Unitarias** | Funciones/clases aisladas | Milisegundos | Muchas |
| **Integración** | Interacción entre módulos, BD, APIs | Segundos | Media |
| **End-to-End (E2E)** | Flujos completos de usuario | Minutos | Pocas, críticas |

### 6.2 Otros tipos de pruebas

- **Pruebas de contrato** (ej. Pact): garantizan que servicios/APIs respetan lo acordado.
- **Pruebas de rendimiento y carga** (k6, JMeter, Gatling).
- **Pruebas de seguridad** (SAST, DAST, pruebas de penetración).
- **Pruebas de accesibilidad** (WCAG).
- **Pruebas de regresión:** aseguran que lo nuevo no rompe lo existente.
- **Pruebas exploratorias:** testing manual creativo guiado por la experiencia.
- **Pruebas de humo (smoke):** verificación rápida tras un despliegue.
- **Ingeniería del caos:** inyectar fallos a propósito para validar resiliencia.

### 6.3 Enfoques de desarrollo guiado por pruebas

| Enfoque | Ciclo |
|---|---|
| **TDD** (Test-Driven Development) | Rojo (test falla) → Verde (código mínimo) → Refactor |
| **BDD** (Behavior-Driven Development) | Especificar comportamiento en lenguaje natural (Gherkin) que se convierte en pruebas |
| **ATDD** | Las pruebas de aceptación guían el desarrollo desde el negocio |

### 6.4 Cobertura: usar con criterio

La **cobertura de código** indica qué líneas se ejecutan en pruebas, **no la calidad de las pruebas**. Un 100% de cobertura con aserciones débiles es engañoso. Complementar con *mutation testing* y revisión de casos críticos.

---

## 7. DevOps, CI/CD y automatización

**DevOps** es la cultura y conjunto de prácticas que unen Desarrollo y Operaciones para entregar software más rápido y con mayor fiabilidad.

### 7.1 Integración Continua (CI)

Cada vez que un desarrollador sube código, un servidor automático **compila, analiza y prueba** el cambio. Si algo falla, el flujo se detiene y se notifica al equipo.

**Etapas típicas de un pipeline de CI:**

1. Checkout del código.
2. Instalación de dependencias (con caché).
3. *Lint* y formateo.
4. Compilación / build.
5. Pruebas unitarias e integración.
6. Análisis estático y de calidad (ej. SonarQube).
7. Escaneo de seguridad y dependencias.
8. Publicación del artefacto (imagen Docker, paquete).

### 7.2 Entrega vs. Despliegue Continuo (CD)

| Concepto | Qué hace | ¿Aprobación manual? |
|---|---|---|
| **Entrega Continua** (*Continuous Delivery*) | El software siempre queda listo para desplegar | Sí, el paso final a producción es manual |
| **Despliegue Continuo** (*Continuous Deployment*) | Todo cambio que pasa las pruebas va a producción automáticamente | No |

```mermaid
flowchart LR
    A[Commit] --> B[Build]
    B --> C[Tests]
    C --> D[Análisis de seguridad]
    D --> E[Artefacto]
    E --> F[Deploy a Staging]
    F --> G{Aprobación<br/>opcional}
    G --> H[Deploy a Producción]
    H --> I[Monitoreo]
```

### 7.3 Ejemplo de pipeline (GitHub Actions)

```yaml
name: CI

on:
  pull_request:
  push:
    branches: [main]

jobs:
  build-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm test -- --coverage
      - run: npm run build
```

### 7.4 Infraestructura como Código (IaC)

La infraestructura (servidores, redes, bases de datos) se define en **archivos versionados**, no a mano.

- **Beneficios:** reproducibilidad, revisión por PR, auditoría, recuperación ante desastres.
- **Herramientas:** Terraform / OpenTofu, Pulumi, AWS CloudFormation, Ansible, Bicep.
- **GitOps:** el repositorio Git es la **única fuente de verdad** del estado deseado; herramientas como Argo CD o Flux sincronizan el clúster automáticamente.

### 7.5 Contenedores y orquestación

- **Docker:** empaqueta la aplicación con sus dependencias ("funciona en mi máquina" deja de ser excusa).
- **Kubernetes:** orquesta, escala y recupera contenedores automáticamente.
- **Registros de imágenes:** Docker Hub, GitHub Container Registry, ECR, GCR.

### 7.6 Entornos

| Entorno | Propósito |
|---|---|
| **Local / Dev** | Desarrollo y pruebas del programador |
| **Testing / QA** | Verificación por el equipo de calidad |
| **Staging / Pre-producción** | Réplica lo más fiel posible de producción |
| **Producción** | Usuarios reales |

> Principio clave: **construir el artefacto una sola vez** y promoverlo entre entornos (cambiando solo la configuración), nunca recompilar por entorno.

### 7.7 Gestión de configuración y secretos

- Seguir los principios de **12-Factor App**: configuración en variables de entorno, no en el código.
- **Nunca** subir contraseñas, tokens ni claves al repositorio.
- Usar gestores de secretos: HashiCorp Vault, AWS Secrets Manager, Azure Key Vault, GitHub Secrets.
- Rotar credenciales periódicamente.

### 7.8 Herramientas por categoría

| Categoría | Ejemplos |
|---|---|
| Gestión de proyecto | Jira, Linear, Azure Boards, Trello, GitHub Projects |
| Control de versiones | GitHub, GitLab, Bitbucket |
| CI/CD | GitHub Actions, GitLab CI, Jenkins, CircleCI, Azure Pipelines |
| Contenedores | Docker, Kubernetes, Helm |
| IaC / GitOps | Terraform, Pulumi, Ansible, Argo CD, Flux |
| Calidad de código | SonarQube, ESLint, Prettier, CodeClimate |
| Seguridad | Snyk, Dependabot, Trivy, OWASP ZAP, GitHub Advanced Security |
| Observabilidad | Datadog, Grafana, Prometheus, New Relic, OpenTelemetry |
| Errores | Sentry, Rollbar, Bugsnag |
| Comunicación | Slack, Microsoft Teams, Discord |
| Documentación | Confluence, Notion, Docusaurus, MkDocs |

---

## 8. Estrategias de despliegue y lanzamiento

Desplegar (poner el código en producción) **no es lo mismo que lanzar** (exponer la funcionalidad a los usuarios). Separarlos reduce enormemente el riesgo.

| Estrategia | Cómo funciona | Ventaja | Consideración |
|---|---|---|---|
| **Rolling update** | Se reemplazan instancias gradualmente | Sin caída de servicio, bajo costo | Conviven dos versiones un tiempo |
| **Blue/Green** | Dos entornos idénticos; el tráfico se cambia de uno a otro | Rollback instantáneo | Duplica la infraestructura temporalmente |
| **Canary** | Se expone la nueva versión a un % pequeño de usuarios y se amplía | Detecta problemas con impacto mínimo | Requiere buen monitoreo |
| **Feature flags** | Funcionalidades activables/desactivables sin redesplegar | Desacopla despliegue y lanzamiento; habilita A/B testing | Hay que limpiar flags viejos |
| **Shadow / Dark launch** | La nueva versión recibe tráfico duplicado sin afectar al usuario | Pruebas con tráfico real sin riesgo | Complejidad técnica |
| **Recreate** | Se detiene la versión vieja y se inicia la nueva | Simple | Genera tiempo de inactividad |

### 8.1 Rollback y roll-forward

- **Rollback:** volver a la versión anterior (rápido, pero puede chocar con migraciones de datos).
- **Roll-forward:** corregir hacia adelante con un parche rápido (viable con pipelines ágiles).
- Las **migraciones de base de datos** deben diseñarse como *compatibles hacia atrás* (patrón *expand/contract*) para poder revertir sin pérdida de datos.

---

## 9. DevSecOps: la seguridad dentro del flujo

El enfoque **"Shift Left"** traslada la seguridad a las fases más tempranas, en lugar de dejarla para el final.

```mermaid
flowchart LR
    A[Plan<br/>Modelado de amenazas] --> B[Código<br/>Revisión segura · Secretos]
    B --> C[Build<br/>SAST · SCA]
    C --> D[Test<br/>DAST · Pen tests]
    D --> E[Deploy<br/>IaC scanning]
    E --> F[Operación<br/>Monitoreo · WAF]
```

| Práctica | Qué hace | Ejemplos de herramientas |
|---|---|---|
| **Modelado de amenazas** | Identifica riesgos desde el diseño (ej. STRIDE) | OWASP Threat Dragon |
| **SAST** | Analiza el código fuente buscando vulnerabilidades | SonarQube, Semgrep, CodeQL |
| **SCA** | Detecta dependencias con vulnerabilidades conocidas | Dependabot, Snyk, OWASP Dependency-Check |
| **Detección de secretos** | Evita subir credenciales | Gitleaks, TruffleHog |
| **DAST** | Prueba la aplicación en ejecución | OWASP ZAP, Burp Suite |
| **Escaneo de contenedores/IaC** | Revisa imágenes y plantillas | Trivy, Checkov, tfsec |
| **SBOM** | Inventario de componentes del software | Syft, CycloneDX |
| **Firma de artefactos** | Garantiza la integridad de la cadena de suministro | Sigstore / Cosign |

**Buenas prácticas esenciales:**

- Principio de **mínimo privilegio** en accesos y pipelines.
- Autenticación multifactor (MFA) en repositorios y plataformas.
- Revisar el **OWASP Top 10** como referencia mínima.
- Proteger la **cadena de suministro** (dependencias, runners, imágenes base).

---

## 10. Observabilidad, monitoreo y gestión de incidentes

### 10.1 Los tres pilares de la observabilidad

| Pilar | Qué es | Ejemplos |
|---|---|---|
| **Logs** | Registros de eventos detallados | ELK/OpenSearch, Loki, CloudWatch |
| **Métricas** | Valores numéricos en el tiempo | Prometheus, Datadog, Grafana |
| **Trazas (traces)** | Recorrido de una petición entre servicios | Jaeger, Tempo, OpenTelemetry |

> **OpenTelemetry** es el estándar abierto para instrumentar aplicaciones sin atarse a un proveedor.

### 10.2 Señales clave (Golden Signals)

1. **Latencia:** tiempo de respuesta.
2. **Tráfico:** demanda sobre el sistema.
3. **Errores:** tasa de peticiones fallidas.
4. **Saturación:** qué tan cerca está el sistema de su límite.

### 10.3 SLI, SLO y SLA

| Término | Significado | Ejemplo |
|---|---|---|
| **SLI** | Indicador medido | % de peticiones exitosas |
| **SLO** | Objetivo interno | 99,9% de disponibilidad mensual |
| **SLA** | Compromiso contractual con el cliente | Reembolso si la disponibilidad < 99,5% |
| **Error budget** | Margen de fallo permitido (100% − SLO) | Si se agota, se prioriza estabilidad sobre nuevas funciones |

### 10.4 Gestión de incidentes

```mermaid
flowchart LR
    A[Detección<br/>alertas] --> B[Triage<br/>severidad]
    B --> C[Respuesta<br/>mitigación]
    C --> D[Resolución]
    D --> E[Postmortem<br/>sin culpas]
    E --> F[Acciones<br/>preventivas]
```

- **On-call** con rotación justa y *runbooks* documentados.
- **Niveles de severidad** (SEV1–SEV4) con tiempos de respuesta definidos.
- **Postmortem sin culpas (blameless):** se analizan causas sistémicas, no se busca culpables. El objetivo es aprender y mejorar.
- Alertas **accionables**: demasiadas alertas generan fatiga y se ignoran.

---

## 11. Métricas: cómo medir un buen flujo de trabajo

### 11.1 Las cuatro métricas DORA

Derivadas de años de investigación (DevOps Research and Assessment), distinguen a los equipos de alto rendimiento:

| Métrica | Mide | Qué indica |
|---|---|---|
| **Frecuencia de despliegue** | Cada cuánto se publica en producción | Capacidad de entrega |
| **Lead time for changes** | Tiempo desde el commit hasta producción | Velocidad del flujo |
| **Change failure rate** | % de despliegues que causan fallos | Calidad de las entregas |
| **Time to restore service (MTTR)** | Tiempo para recuperarse de un fallo | Resiliencia |

> Las dos primeras miden **velocidad**; las dos últimas, **estabilidad**. Los mejores equipos son buenos en **ambas a la vez**: velocidad y estabilidad no son un compromiso, se refuerzan.

### 11.2 Métricas de flujo (Kanban / Lean)

- **Lead time:** desde que se pide algo hasta que se entrega.
- **Cycle time:** desde que se empieza a trabajar hasta que se termina.
- **Throughput:** elementos completados por unidad de tiempo.
- **WIP:** trabajo en curso simultáneo.
- **Flow efficiency:** % del tiempo en que el trabajo está realmente activo (vs. esperando).

### 11.3 Otras métricas útiles

- Tiempo de revisión de PR y tamaño medio de PR.
- Duración del pipeline de CI y tasa de *flaky tests*.
- Deuda técnica y cobertura de pruebas (con cautela).
- Satisfacción del equipo (*developer experience*) y del usuario (NPS, CSAT).

> **Ley de Goodhart:** *"Cuando una medida se convierte en objetivo, deja de ser una buena medida."* Usar las métricas para mejorar el sistema, **nunca** para evaluar o presionar a personas individuales.

---

## 12. Documentación y gestión del conocimiento

Un flujo sano deja rastro de **por qué** se tomaron las decisiones, no solo de qué se hizo.

| Tipo | Propósito | Buenas prácticas |
|---|---|---|
| **README** | Puerta de entrada del proyecto | Qué es, cómo instalarlo, ejecutarlo y contribuir |
| **ADR** (Architecture Decision Records) | Registrar decisiones de arquitectura | Contexto, decisión, alternativas y consecuencias |
| **Documentación de API** | Contrato para consumidores | OpenAPI/Swagger generado desde el código |
| **Runbooks** | Guías operativas ante incidentes | Pasos concretos, comandos, contactos |
| **CONTRIBUTING.md** | Reglas de colaboración | Flujo de ramas, estilo, cómo enviar PRs |
| **Changelog** | Historial de cambios | Generado desde Conventional Commits |

**Principio "Docs as Code":** la documentación vive en el repositorio, se versiona y se revisa por PR igual que el código.

**Plantilla mínima de ADR:**

```markdown
# ADR-007: Usar PostgreSQL como base de datos principal

- Estado: Aceptada
- Fecha: 2026-03-15

## Contexto
## Decisión
## Alternativas consideradas
## Consecuencias
```

---

## 13. El flujo moderno ideal, paso a paso

```mermaid
flowchart TD
    A[1. Planificación<br/>Historia de usuario en el tablero] --> B[2. Rama<br/>feature/xyz]
    B --> C[3. Codificación<br/>IDE + TDD]
    C --> D[4. Validación local<br/>tests · lint]
    D --> E[5. Commit y Push]
    E --> F[6. Pull Request<br/>+ Code Review]
    F --> G[7. CI automático<br/>build · tests · seguridad]
    G --> H{¿Todo en verde?}
    H -- No --> C
    H -- Sí --> I[8. Merge a main]
    I --> J[9. CD<br/>Staging → Producción]
    J --> K[10. Monitoreo<br/>Datadog · Sentry]
    K --> L[11. Feedback y aprendizaje]
    L --> A
```

| # | Paso | Descripción |
|---|---|---|
| 1 | **Planificación** | El equipo toma una historia de usuario priorizada (Jira, Linear, etc.) con criterios de aceptación claros |
| 2 | **Branching** | Se crea una rama corta y con nombre descriptivo para la tarea |
| 3 | **Codificación** | Se escribe el código en el IDE, idealmente guiado por pruebas |
| 4 | **Validación local** | Pruebas, linter y formateo en la máquina del desarrollador (apoyados en *pre-commit hooks*) |
| 5 | **Commit y Push** | Commits pequeños con mensajes convencionales al repositorio remoto |
| 6 | **PR y Code Review** | Un compañero revisa lógica, diseño, pruebas y seguridad |
| 7 | **CI** | El servidor ejecuta build, pruebas, análisis estático y escaneos de seguridad |
| 8 | **Merge** | Con todo en verde y aprobado, el código se une a la rama principal |
| 9 | **CD** | El artefacto se despliega a staging y a producción (con canary, blue/green o feature flags) |
| 10 | **Monitoreo** | Logs, métricas, trazas y alertas vigilan la salud del sistema en vivo |
| 11 | **Feedback** | Datos y usuarios retroalimentan el backlog; el ciclo vuelve a empezar |

---

## 14. Cómo elegir el flujo adecuado

No existe un flujo universal. Estas preguntas ayudan a decidir:

| Pregunta | Si la respuesta es… | Tiende hacia… |
|---|---|---|
| ¿Qué tan estables son los requisitos? | Muy estables y regulados | Cascada / Modelo en V |
| | Cambiantes o inciertos | Ágil (Scrum/Kanban/Shape Up) |
| ¿Cómo se entrega el software? | Despliegue continuo (web/SaaS) | GitHub Flow o Trunk-Based |
| | Versiones empaquetadas (móvil, escritorio) | Git Flow o ramas de release |
| ¿Qué tan madura es la automatización de pruebas? | Baja | GitHub Flow + invertir primero en pruebas |
| | Alta | Trunk-Based + feature flags |
| ¿Cuál es el tamaño del equipo? | 1–10 personas | Scrum o Kanban ligero |
| | Muchos equipos coordinados | Marcos de escalado (SAFe, LeSS) + contratos de API |
| ¿Es trabajo de soporte/mantenimiento? | Sí, impredecible | Kanban |
| ¿Hay riesgo regulatorio? | Alto | Añadir trazabilidad, aprobaciones y auditoría al pipeline |

### Ejemplos de combinaciones reales

| Contexto | Combinación recomendada |
|---|---|
| **Startup SaaS (5 devs)** | Kanban/Scrum ligero + GitHub Flow + CI/CD completo + feature flags |
| **App móvil con tiendas** | Scrum + Git Flow simplificado + releases por train + feature flags remotos |
| **Plataforma grande con microservicios** | Equipos Scrum/Kanban autónomos + Trunk-Based + GitOps + observabilidad |
| **Software médico regulado** | Modelo en V o ágil con validación + trazabilidad de requisitos + aprobaciones documentadas |
| **Equipo de plataforma/SRE** | Kanban + IaC + GitOps + postmortems sin culpas |

---

## 15. Antipatrones comunes

| Antipatrón | Problema | Solución |
|---|---|---|
| **Ramas de larga vida** | Merges dolorosos y conflictos masivos | Ramas cortas, integración frecuente, feature flags |
| **PRs gigantes** | Revisiones superficiales, errores que se escapan | PRs pequeños y enfocados |
| **"Funciona en mi máquina"** | Diferencias entre entornos | Contenedores, IaC, entornos reproducibles |
| **Pruebas manuales como único filtro** | Lento, inconsistente, no escala | Automatizar siguiendo la pirámide de pruebas |
| **Pipeline lento o con tests inestables** | El equipo ignora o desactiva el CI | Optimizar, paralelizar, eliminar *flaky tests* |
| **Despliegues en viernes sin red de seguridad** | Incidentes en fin de semana | Pipelines fiables, canary, rollback automático |
| **Héroes y silos de conocimiento** | Dependencia de una sola persona (*bus factor* = 1) | Pair programming, documentación, rotación |
| **Reuniones sin propósito** | Pérdida de tiempo y foco | Agendas, límites de tiempo, asincronía |
| **Scrum "de ceremonia" (Zombie Scrum)** | Se cumplen rituales sin mejorar ni entregar valor | Volver al objetivo: valor, feedback y mejora continua |
| **Secretos en el repositorio** | Riesgo grave de seguridad | Gestores de secretos, detección automática |
| **Ignorar la deuda técnica** | La velocidad cae con el tiempo | Reservar capacidad fija para refactorización |
| **Medir personas con métricas** | Manipulación y miedo | Medir el sistema, no a los individuos |
| **Silos Dev vs. Ops** | "Yo lo programé, tú lo despliegas" | Propiedad compartida: *you build it, you run it* |

---

## 16. Hoja de ruta de madurez

Un camino progresivo para mejorar el flujo de trabajo de cualquier equipo:

| Nivel | Nombre | Características |
|---|---|---|
| **1** | **Inicial** | Código en una carpeta compartida o sin control de versiones; despliegues manuales; pruebas ad hoc |
| **2** | **Organizado** | Git adoptado; tablero de tareas; ramas por funcionalidad; revisión de código básica |
| **3** | **Automatizado** | CI con pruebas y linting; entornos definidos; despliegue semiautomático; protección de ramas |
| **4** | **Optimizado** | CD completo; IaC; feature flags; observabilidad; métricas DORA; DevSecOps integrado |
| **5** | **Excelencia** | Trunk-Based; despliegues múltiples al día; GitOps; ingeniería del caos; mejora continua basada en datos; cultura de aprendizaje |

### Plan de adopción en 90 días (ejemplo)

| Periodo | Foco | Acciones |
|---|---|---|
| **Días 1–30** | Fundamentos | Git con protección de ramas, PRs obligatorios, tablero visible, definición de DoD |
| **Días 31–60** | Automatización | Pipeline de CI (build + tests + lint), análisis de dependencias, entornos de staging |
| **Días 61–90** | Entrega y observabilidad | CD a staging, despliegue progresivo a producción, monitoreo y alertas, primeras métricas DORA |

---

## 17. Conclusión

Elegir el flujo de trabajo correcto depende de la **naturaleza del proyecto, el tamaño del equipo, el nivel de riesgo y la madurez técnica**. Aun así, la tendencia global es clara:

- **Gestión:** metodologías ágiles (Scrum, Kanban) centradas en entregar valor de forma incremental.
- **Código:** GitHub Flow o Trunk-Based Development, con ramas cortas y revisión continua.
- **Automatización:** CI/CD, IaC y GitOps para entregas rápidas, repetibles y seguras.
- **Seguridad y calidad:** integradas desde el inicio (*Shift Left*), no añadidas al final.
- **Operación:** observabilidad, gestión de incidentes sin culpas y métricas (DORA) para mejorar de forma continua.

> **El mejor flujo de trabajo no es el más sofisticado, sino el que permite a tu equipo entregar valor de forma frecuente, segura y sostenible, y que mejora con cada iteración.**

### Ideas para recordar

1. **Pequeño es hermoso:** cambios pequeños, ramas cortas, PRs pequeños.
2. **Automatiza lo repetitivo:** si se hace más de dos veces, se automatiza.
3. **Falla rápido y barato:** detectar errores cerca de su origen.
4. **Despliegue ≠ lanzamiento:** usa feature flags para separar ambos.
5. **Mide el sistema, no a las personas.**
6. **Mejora continua:** la retrospectiva es la práctica más importante de todas.

---

## 18. Glosario

| Término | Definición |
|---|---|
| **Backlog** | Lista priorizada de trabajo pendiente |
| **Branch (rama)** | Línea independiente de desarrollo en Git |
| **Bus factor** | Número de personas que, si se van, paralizan el proyecto |
| **Canary release** | Despliegue gradual a un subconjunto de usuarios |
| **CI/CD** | Integración Continua / Entrega o Despliegue Continuo |
| **Commit** | Instantánea guardada de los cambios en el repositorio |
| **Cycle time** | Tiempo desde que se empieza una tarea hasta que termina |
| **Deuda técnica** | Costo futuro de elegir soluciones rápidas hoy |
| **DevOps** | Cultura y prácticas que integran desarrollo y operaciones |
| **DoD / DoR** | Definition of Done / Definition of Ready |
| **DORA** | Métricas de rendimiento de entrega de software |
| **Feature flag** | Interruptor para activar/desactivar funcionalidades sin redesplegar |
| **Flaky test** | Prueba que falla o pasa de forma intermitente sin cambios de código |
| **GitOps** | Operar la infraestructura con Git como fuente de verdad |
| **Hotfix** | Corrección urgente en producción |
| **IaC** | Infraestructura como Código |
| **Lead time** | Tiempo total desde la petición hasta la entrega |
| **Merge** | Fusión de cambios de una rama en otra |
| **MTTR** | Tiempo medio de recuperación ante fallos |
| **Pipeline** | Secuencia automatizada de etapas de build, prueba y despliegue |
| **Postmortem** | Análisis posterior a un incidente para aprender de él |
| **Pull Request (PR)** | Solicitud de revisión y fusión de cambios |
| **Refactorización** | Mejorar la estructura interna del código sin cambiar su comportamiento |
| **Regresión** | Error que reaparece o se introduce en algo que ya funcionaba |
| **Rollback** | Retorno a una versión anterior |
| **SAST / DAST / SCA** | Análisis estático / dinámico de seguridad / de composición de software |
| **SBOM** | Lista de materiales del software (componentes y dependencias) |
| **SemVer** | Versionado semántico (MAJOR.MINOR.PATCH) |
| **SLI / SLO / SLA** | Indicador / objetivo / acuerdo de nivel de servicio |
| **Sprint** | Iteración de duración fija en Scrum |
| **Staging** | Entorno de pre-producción para validación final |
| **Story Points** | Unidad relativa para estimar el esfuerzo |
| **TDD / BDD** | Desarrollo guiado por pruebas / por comportamiento |
| **Trunk** | Rama principal única en Trunk-Based Development |
| **WIP** | Work In Progress: trabajo en curso |

---

*Guía de referencia sobre flujos de trabajo en el desarrollo de software. Adaptable a presentaciones, onboarding de equipos y documentación interna.*
