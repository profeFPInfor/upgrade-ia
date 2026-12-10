# Plugins de Claude Code para OpenCode: límites, costes y alternativas

> **Entorno objetivo:** OpenCode **2.0.x** (V2). La API de plugins de V2 está en beta y puede cambiar.
>
> Investigación: octubre de 2026; prueba en OpenCode 2.0.24: noviembre de 2026. Ambos ecosistemas cambian muy rápido: revisa las [fuentes](06-fuentes.md) antes de aplicar nada.

## Índice

- [Costes y cuotas](#costes-y-cuotas)
- [La API de plugins de V2 está en movimiento](#la-api-de-plugins-de-v2-está-en-movimiento)
- [Matriz de compatibilidad por componente](#matriz-de-compatibilidad-por-componente)
- [Cómo evaluar un plugin antes de volcarlo](#cómo-evaluar-un-plugin-antes-de-volcarlo)
  - [Lista de comprobación](#lista-de-comprobación)
  - [Clasificación rápida](#clasificación-rápida)
- [Problemas habituales](#problemas-habituales)
- [Alternativas](#alternativas)

## Costes y cuotas

Comprobado en octubre y noviembre de 2026:

| Pieza | Coste |
|---|---|
| Plugins del marketplace oficial | Se descargan gratis del repositorio público de GitHub. Cada plugin trae su licencia (`LICENSE`): revísala antes de volcarlo |
| OpenCode | Código abierto |
| Conversor y adaptador de este tema | Propios, con la licencia MIT del repositorio |
| Modelo de lenguaje | Es el coste real: depende del proveedor que uses en OpenCode, de pago o con modelos gratuitos con límites (ver [OpenRouter](../openrouter/)) |
| Integraciones MCP | Algunas exigen cuenta en el servicio externo (GitHub, Linear…) y sus propios límites |

Volcar no requiere Claude Code ni cuenta de Anthropic.

## La API de plugins de V2 está en movimiento

Al revisar los paquetes publicados de `@opencode-ai/plugin` se ven diferencias con la documentación:

| Aspecto | Documentación V2 | Paquetes publicados (beta / dev) |
|---|---|---|
| Importación | `@opencode-ai/plugin/v2` | Varía: entrada principal o `/v2/promise` según la versión |
| Hook de contexto de sesión | `ctx.session.hook("request")` | `ctx.session.hook("context")` |
| Hook al enviar el usuario un mensaje | — | `ctx.session.hook("prompt")` |
| Hooks de herramientas | `ctx.tool.hook("execute.before" / "execute.after")` | Igual |

Dos consecuencias prácticas:

1. `Plugin.define` es una función identidad: un plugin puede exportar directamente `export default { id, setup }` **sin importar nada**, lo que evita depender de la versión del paquete.
2. Conviene registrar los hooks de sesión de forma defensiva (probar ambos nombres). El adaptador del [anexo B](02-instalacion.md#anexo-b--hooks-adaptertemplatejs) ya lo hace.

## Matriz de compatibilidad por componente

| Componente Claude Code | Equivalente OpenCode V2 | Esfuerzo | Notas |
|---|---|---|---|
| **Skill** (`SKILL.md`) | Skill nativa | 🟢 Ninguno | OpenCode lee `.claude/skills/` tal cual. V2 interpreta `name`, `description`, `slash` y `metadata.opencode/*`. Sin `description` la skill no se anuncia al modelo |
| **Command** | Command nativo | 🟡 Ligero | `$ARGUMENTS`, `$1…` y `` !`cmd` `` funcionan igual. Cambian `@fichero`, `allowed-tools`, `argument-hint`, argumentos con nombre y `model` |
| **Agent** | Agent con `mode: subagent` | 🟡 Ligero | `tools` → reglas `permissions`; alias de modelo → eliminar o ID completo; `maxTurns` → `steps` |
| **Comando que orquesta agentes** | Command + herramienta `subagent` | 🟡 Medio | Revisar menciones a *Task* y a nombres con prefijo de plugin |
| **Hook `PreToolUse`** | Plugin V2: `ctx.tool.hook("execute.before")` | 🔴 Adaptador | Lanzar un error bloquea la herramienta |
| **Hook `PostToolUse`** | Plugin V2: `ctx.tool.hook("execute.after")` | 🔴 Adaptador | Se puede añadir texto al resultado que verá el modelo |
| **Hook `UserPromptSubmit`** | Plugin V2: `ctx.session.hook("prompt")` | 🔴 Adaptador | Puede bloquear o añadir contexto al mensaje |
| **Hook `SessionStart`** | Plugin V2: hook de contexto de sesión | 🔴 Adaptador | Inyectar texto en `system` |
| **Hooks `Stop`, `SubagentStop`, `PreCompact`, `Notification`, `PermissionRequest`…** | — | 🔴 Reescritura | Sin equivalente directo; valorar caso a caso |
| **Hooks de tipo `prompt`, `agent`, `http`** | — | 🔴 Reescritura | Solo los de tipo `command` se adaptan |
| **MCP** (`.mcp.json`) | `mcp.servers` | 🟢 Ligero | Cambia el formato (ver [receta MCP](03-configuracion.md#servidores-mcp)) |
| **LSP** | LSP integrado | ⚪ Innecesario | OpenCode detecta y arranca servidores LSP |
| **Output style** | Agente primario con su prompt, o hook `SessionStart` adaptado | 🟡 Ligero | |
| **Monitor** | Plugin V2 con tarea en segundo plano | 🔴 Reescritura | |
| **`CLAUDE.md`** | `AGENTS.md` | 🟢 | OpenCode también lee `CLAUDE.md` |

## Cómo evaluar un plugin antes de volcarlo

### Lista de comprobación

| # | Pregunta | Cómo comprobarlo | Si la respuesta es mala |
|---|---|---|---|
| 1 | ¿La licencia permite usarlo fuera de Claude? | `LICENSE`, campo `license` del manifiesto o del `SKILL.md` | Si es propietaria o lo prohíbe, **no se vuelca** |
| 2 | ¿Qué componentes tiene? | Listar carpetas y claves de `plugin.json` | Cada componente tiene su receta ([recetas de conversión](03-configuracion.md#recetas-de-conversión-por-componente)) |
| 3 | ¿Depende de herramientas exclusivas de Claude? | Buscar menciones a artefactos, `present_files`, `SendUserFile`, *Workflow*, memoria, extensiones de Claude, `claude -p` | Si son el núcleo del plugin, no compensa |
| 4 | ¿Qué hooks usa y de qué tipo? | `hooks/hooks.json` | Solo `PreToolUse`, `PostToolUse`, `UserPromptSubmit` y `SessionStart` de tipo `command` se adaptan |
| 5 | ¿Qué necesita el sistema? | Comandos de hooks y MCP: `bash`, `python3`, `node`, `bun`, `uvx`, `docker`… | En Windows, `bash`/`sh` exigen Git Bash |
| 6 | ¿Qué ejecuta y a dónde se conecta? | Leer scripts y URLs de MCP | Si no te fías, no lo vuelques |

### Clasificación rápida

| Si el plugin tiene… | Resultado esperado |
|---|---|
| Solo skills y/o MCP | 🟢 Funciona casi igual |
| Commands y agents | 🟡 Funciona tras convertir el frontmatter |
| Hooks soportados por el adaptador | 🟡 Funciona con el adaptador (API beta) |
| Hooks `Stop`/`PreCompact`, de tipo `prompt`/`agent`/`http`, o módulos propios | 🔴 Funcionalidad parcial: el resto del plugin sí se puede volcar |
| Dependencia fuerte de herramientas exclusivas de Claude | ⚪ No compensa |

## Problemas habituales

| Síntoma | Causa probable | Solución |
|---|---|---|
| No aparece una skill | Ruta incorrecta, `SKILL.md` con otro nombre o sin `description` | `…/skills/<nombre>/SKILL.md`, en mayúsculas, con `description` |
| No aparecen los ficheros de proyecto | OpenCode no tiene la carpeta del proyecto abierta | Abrir la carpeta o instalar en global |
| Skill o agente duplicado | La misma pieza en `~/.claude/` y en `~/.config/opencode/` | Dejar solo una copia |
| Pide permiso al leer ficheros de una skill global | Están fuera del proyecto | Reglas `external_directory` y `read` para `~/.config/opencode/*` en `agents.build.permissions` |
| Un comando no encuentra un fichero | Usaba `@fichero` | [Receta de commands](03-configuracion.md#commands) |
| Un hook no hace nada | Evento no soportado, API distinta o falta `bash`/`python3` | Activar `CLAUDE_HOOKS_DEBUG=1` y revisar el registro |
| Python da un error de codificación al ejecutar el conversor (nos pasó en Windows) | El fichero se guardó en ANSI en lugar de UTF-8 | Bloc de notas → **Guardar como** → Codificación **UTF-8**, o descargar el fichero sin copiar y pegar |
| Error al cargar un plugin JS/TS | Importa un paquete o una ruta que tu versión no tiene | Exportar `{ id, setup }` sin importar `@opencode-ai/plugin` |
| Un MCP no conecta | Transporte SSE o variable de entorno sin definir | Buscar URL Streamable HTTP; definir la variable |

## Alternativas

| Alternativa | Cuándo conviene | En qué se diferencia |
|---|---|---|
| **Escribir un plugin nativo de OpenCode V2** | Hooks no soportados, monitores, o cuando importa el rendimiento | Es código JS/TS que se ejecuta dentro de OpenCode (ver [Configuración](03-configuracion.md#anatomía-de-un-plugin-v2)). Más potente, pero depende de la API beta |
| **Usar solo las skills y los MCP, sin convertir** | El plugin solo trae skills o servidores MCP | OpenCode lee `.claude/skills/` tal cual y los MCP se registran con `opencode mcp add`: no hace falta conversor |
| **Seguir usando el plugin en Claude Code** | El plugin depende de herramientas exclusivas de Claude | No hay volcado ni pérdidas, pero se trabaja fuera de la herramienta del taller |
| Capas comunitarias de compatibilidad para V1 | — | **No sirven en V2**: los plugins de V1 no funcionan en V2 |

## Antes de abrir el pull request

- [x] Los comandos se han probado y indican la versión.
- [x] Las afirmaciones enlazan a una fuente primaria.
- [x] No hay claves, tokens ni datos personales.
- [ ] Solo he modificado este fichero. *(La Issue cubre los seis apartados del tema 8.)*

---

← [Uso en las fases del proceso](04-uso-en-el-proceso.md) · [Índice del tema](README.md) · [Fuentes oficiales](06-fuentes.md) →
