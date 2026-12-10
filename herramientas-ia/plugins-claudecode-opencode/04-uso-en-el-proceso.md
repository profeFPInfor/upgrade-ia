# Plugins de Claude Code para OpenCode: uso en las fases del proceso

> Qué plugins oficiales de Claude Code, una vez volcados a OpenCode, ayudan en cada fase del [proceso](../../proceso/). Los nombres son los del marketplace oficial `anthropics/claude-plugins-official`, revisado el 2026-12-10.

## Índice

- [Uso por fase](#uso-por-fase)
- [Ejemplo: commit-commands en la fase de entorno y control de versiones](#ejemplo-commit-commands-en-la-fase-de-entorno-y-control-de-versiones)
- [Qué hay que verificar siempre](#qué-hay-que-verificar-siempre)

## Uso por fase

| Fase | ¿Se usa? | Cómo |
|------|----------|------|
| [Análisis y estado del arte](../../proceso/01-analisis/) | Poco | Las integraciones MCP (por ejemplo, `linear` o `github`) traen al agente información de servicios externos para analizarla. El análisis no depende de ningún plugin |
| [Requisitos](../../proceso/02-requisitos/) | Poco | Las mismas integraciones MCP sirven para leer y redactar incidencias o historias de usuario en el gestor del equipo |
| [Diseño](../../proceso/03-diseno/) | Sí | `frontend-design`: una skill con pautas de diseño visual para interfaces. Al ser solo una skill, en OpenCode funciona casi igual |
| [Enfoque y arquitectura](../../proceso/04-enfoque-y-arquitectura/) | Sí | `feature-dev`: un comando y tres agentes (`code-explorer`, `code-architect` y `code-reviewer`) que exploran el código existente y proponen cómo encajar una funcionalidad. La conversión de `code-explorer` está en [Configuración](03-configuracion.md#agents) |
| [Entorno y control de versiones](../../proceso/05-entorno-y-control-de-versiones/) | Sí (probado) | `commit-commands`: commit, push y pull request con un comando. Es el plugin que se ha volcado y probado en OpenCode 2.0.24 ([ejemplo](#ejemplo-commit-commands-en-la-fase-de-entorno-y-control-de-versiones)) |
| [Implementación](../../proceso/06-implementacion/) | Sí | `feature-dev` guía el desarrollo paso a paso. `security-guidance` avisa de patrones inseguros mientras se edita, pero son hooks: necesita el [adaptador](02-instalacion.md#anexo-b--hooks-adaptertemplatejs). Los plugins `*-lsp` no hacen falta porque OpenCode trae LSP |
| [Pruebas](../../proceso/07-pruebas/) | Sí | `code-review` y `pr-review-toolkit` revisan un pull request con varios agentes. La integración `playwright` (MCP) permite al agente manejar un navegador para probar una web |
| [Despliegue](../../proceso/08-despliegue/) | Poco | Integraciones MCP como `github` para consultar el estado de un pull request o de una rama antes de publicar |
| [Mantenimiento y documentación](../../proceso/09-mantenimiento-y-documentacion/) | Sí | `code-review` para revisar cambios de mantenimiento. `explanatory-output-style` y `learning-output-style` hacen que el agente explique el código mientras trabaja (son hooks `SessionStart`: necesitan el adaptador o un agente primario, ver [Configuración](03-configuracion.md#output-styles)) |

## Ejemplo: commit-commands en la fase de entorno y control de versiones

1. Vuelca el plugin como se explica en [Primer uso](02-instalacion.md#primer-uso-volcar-un-plugin).
2. Abre OpenCode con la carpeta de tu proyecto, haz cambios y escribe `/commit-commands/commit`.
3. El comando reúne el contexto con `git status`, `git diff HEAD`, la rama actual y los diez últimos commits, y pide al agente un único commit con un mensaje que siga el estilo del repositorio.
4. `/commit-commands/commit-push-pr` hace lo mismo y además sube la rama y abre el pull request. Necesita un repositorio con remoto en GitHub y la CLI `gh` con la sesión iniciada (`gh auth login`).

En Claude Code, el comando preautoriza solo `git add`, `git status` y `git commit` (`allowed-tools`). En OpenCode esa línea no tiene efecto: **el control lo dan los permisos del agente** con el que lo ejecutes ([receta de commands](03-configuracion.md#commands)).

## Qué hay que verificar siempre

- **El informe del conversor:** que no quede nada en «pendiente a mano» sin resolver.
- **Lo que el agente va a cambiar:** en un commit, qué ficheros entran y el mensaje; en un pull request, el título y la descripción. Si tu repositorio sigue [Conventional Commits](../../CONTRIBUTING.md#reglas-básicas), comprueba que el mensaje lo cumple.
- **Los permisos de los agentes convertidos:** el conversor traduce la lista blanca `tools` de Claude Code en reglas `deny`. Revisa que no quede permitido `edit` o `shell` donde el agente original no lo tenía.
- **Los hooks y los MCP:** ejecutan scripts y se conectan a servicios de terceros. Léelos antes de activarlos ([cómo evaluar un plugin](05-limites-y-alternativas.md#cómo-evaluar-un-plugin-antes-de-volcarlo)).
- **La licencia del plugin:** cada carpeta del marketplace trae su `LICENSE`.

## Antes de abrir el pull request

- [x] Los comandos se han probado y indican la versión.
- [x] Las afirmaciones enlazan a una fuente primaria.
- [x] No hay claves, tokens ni datos personales.
- [ ] Solo he modificado este fichero. *(La Issue cubre los seis apartados del tema 8.)*

---

← [Configuración](03-configuracion.md) · [Índice del tema](README.md) · [Límites, costes y alternativas](05-limites-y-alternativas.md) →
