# Flujos de trabajo: configuración

## Contenido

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

## Antes de abrir el pull request

- [ ] Los comandos se han probado y indican la versión.
- [ ] Las afirmaciones enlazan a una fuente primaria.
- [ ] No hay claves, tokens ni datos personales.
- [ ] Solo he modificado este fichero.
