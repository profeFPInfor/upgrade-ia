# Plugins de Claude Code para OpenCode: fuentes oficiales

> Fuentes de todo el tema. **Primaria:** documentación, repositorio o paquete del fabricante. **Secundaria:** artículo de terceros, que se usó como orientación y no se ha verificado de forma independiente.

## Índice

- [Claude Code](#claude-code)
- [OpenCode V2](#opencode-v2)
- [OpenCode V1 y compatibilidad](#opencode-v1-y-compatibilidad)
- [Pruebas propias](#pruebas-propias)

## Claude Code

| Fuente | Tipo | Qué contiene | Consultada |
|---|---|---|---|
| [Create plugins](https://code.claude.com/docs/en/plugins) | Primaria (Anthropic) | Qué es un plugin, sus componentes y cómo crearlo y probarlo | Octubre de 2026 |
| [Plugins reference](https://code.claude.com/docs/en/plugins-reference) | Primaria (Anthropic) | Manifiesto `plugin.json`, variables como `${CLAUDE_PLUGIN_ROOT}` y formato de cada componente | Octubre de 2026 |
| [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official) | Primaria (repositorio oficial) | Marketplace oficial: `plugins/` (Anthropic) y `external_plugins/` (partners y comunidad). Base del recuento de componentes y de las pruebas del conversor | Octubre de 2026; nombres de plugins y comandos revisados el 2026-12-10 |
| [Plugins oficiales en el repo de Claude Code](https://upd.dev/anthropics/claude-code/src/branch/main/plugins) | Secundaria (copia del repositorio `anthropics/claude-code` fuera de GitHub) | Plugins de ejemplo publicados junto a Claude Code | Octubre de 2026 |
| [Claude Code plugins development guide](https://fast.io/resources/claude-code-plugins-development-guide.md) | Secundaria (fast.io) | Guía de desarrollo de plugins escrita por terceros | Octubre de 2026 |

## OpenCode V2

| Fuente | Tipo | Qué contiene | Consultada |
|---|---|---|---|
| [Plugins](https://v2.opencode.ai/build/plugins.md) | Primaria (OpenCode) | Sistema de plugins de V2: carga, `setup`, `ctx`, hooks de transformación y de ejecución | Octubre de 2026 |
| [Agents](https://v2.opencode.ai/agents.md) | Primaria (OpenCode) | Formato de los agentes, `mode`, `steps` y permisos | Octubre de 2026 |
| [Skills](https://v2.opencode.ai/skills) | Primaria (OpenCode) | Rutas en las que se buscan skills (incluida `.claude/skills/`) y frontmatter | Octubre de 2026 |
| [Commands](https://opencode.ai/v2/docs/commands/) | Primaria (OpenCode) | Comandos, argumentos posicionales y `subagent` | Octubre de 2026 |
| [MCP servers](https://opencode.ai/v2/docs/mcp-servers/) | Primaria (OpenCode) | `mcp.servers`, servidores `local` y `remote`, `opencode mcp add` | Octubre de 2026 |
| [Permissions](https://v2.opencode.ai/permissions.md) | Primaria (OpenCode) | Reglas `{action, resource, effect}` y su orden | Octubre de 2026 |
| Paquete npm `@opencode-ai/plugin` (versiones `beta` y `dev`) | Primaria (código publicado) | Tipos reales de la API, que difieren de la documentación ([la API está en movimiento](05-limites-y-alternativas.md#la-api-de-plugins-de-v2-está-en-movimiento)) | Octubre de 2026 |
| [OpenCode 2.0 Beta: one backend, three interfaces](https://byteiota.com/opencode-2-beta-unified-ai-coding-agent/) | Secundaria (byteiota) | Resumen de la beta de OpenCode 2.0 | Octubre de 2026 |

## OpenCode V1 y compatibilidad

| Fuente | Tipo | Qué contiene | Consultada |
|---|---|---|---|
| [Agent Skills (V1)](https://opencode.ai/docs/skills) | Primaria (OpenCode) | Skills en V1 | Octubre de 2026 |
| [Plugins (V1)](https://opencode.ai/docs/plugins.md) | Primaria (OpenCode) | Plugins de V1, para comparar con V2 | Octubre de 2026 |
| [Skills y comandos de Claude Code en OpenCode](https://horadecodar.com.br/skills-claude-code-opencode/) | Secundaria (blog Hora de Codar) | Experiencia de uso de skills y comandos de Claude Code en OpenCode | Octubre de 2026 |

## Pruebas propias

| Prueba | Resultado | Fecha |
|---|---|---|
| Conversor sobre las 54 carpetas de `plugins/` del marketplace oficial | Sin errores, con y sin PyYAML; frontmatter YAML válido y sin `${CLAUDE_PLUGIN_ROOT}` pendientes | Octubre de 2026 |
| Adaptador de hooks con un contexto simulado de OpenCode | Bloqueo con *exit code* 2, `matcher`, campo `if`, `UserPromptSubmit` y `SessionStart` | Octubre de 2026 |
| Volcado real de `commit-commands` en la app de escritorio de OpenCode 2.0.24 (Windows) | Los comandos aparecen y se ejecutan. Incidencia encontrada: el conversor guardado en ANSI no se ejecuta; en UTF-8, sí | Noviembre de 2026 |

## Antes de abrir el pull request

- [x] Los comandos se han probado y indican la versión.
- [x] Las afirmaciones enlazan a una fuente primaria.
- [x] No hay claves, tokens ni datos personales.
- [ ] Solo he modificado este fichero. *(La Issue cubre los seis apartados del tema 8.)*

---

← [Límites, costes y alternativas](05-limites-y-alternativas.md) · [Índice del tema](README.md)
