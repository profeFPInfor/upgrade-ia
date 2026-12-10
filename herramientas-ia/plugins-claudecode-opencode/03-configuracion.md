# Plugins de Claude Code para OpenCode: configuración

> Qué se configura al volcar un plugin y dónde va cada fichero. Los ejemplos no llevan claves: donde hace falta una, se lee de una variable de entorno (`{env:TFE_TOKEN}`).

## Índice

- [Dónde va cada pieza en OpenCode V2](#dónde-va-cada-pieza-en-opencode-v2)
- [Cambios de V1 a V2 que afectan al volcado](#cambios-de-v1-a-v2-que-afectan-al-volcado)
- [Nombres de herramientas](#nombres-de-herramientas)
- [Plugins de OpenCode: cómo se cargan](#plugins-de-opencode-cómo-se-cargan)
- [Anatomía de un plugin V2](#anatomía-de-un-plugin-v2)
- [El contexto (ctx)](#el-contexto-ctx)
- [Tipos de hooks](#tipos-de-hooks)
- [Ejemplos típicos](#ejemplos-típicos)
- [Publicar y comprobar un plugin](#publicar-y-comprobar-un-plugin)
- [Plugins de V1 (para comparar)](#plugins-de-v1-para-comparar)
- [Recetas de conversión por componente](#recetas-de-conversión-por-componente)
  - [Skills](#skills)
  - [Commands](#commands)
  - [Agents](#agents)
  - [Servidores MCP](#servidores-mcp)
  - [Hooks](#hooks)
  - [Output styles](#output-styles)
  - [LSP, monitores y userConfig](#lsp-monitores-y-userconfig)

## Dónde va cada pieza en OpenCode V2

| Pieza | Proyecto | Global | Alternativa en `opencode.jsonc` |
|---|---|---|---|
| Skills | `.opencode/skills/`, **`.claude/skills/`**, `.agents/skills/` | `~/.config/opencode/skills/`, **`~/.claude/skills/`**, `~/.agents/skills/` | `"skills": ["./ruta", "https://catalogo/"]` |
| Commands | `.opencode/commands/*.md` | `~/.config/opencode/commands/*.md` | `"commands": { ... }` |
| Agents | `.opencode/agents/*.md` | `~/.config/opencode/agents/*.md` | `"agents": { ... }` |
| MCP | — | — | `"mcp": { "servers": { ... } }` o `opencode mcp add` |
| Plugins (código) | `.opencode/plugins/*.ts` o `*.js` | `~/.config/opencode/plugins/` | `"plugins": [ ... ]` |
| Instrucciones | `AGENTS.md` (y `CLAUDE.md` por compatibilidad) | — | — |

En Windows, `~` es `%USERPROFILE%`.

Notas importantes de V2:

- **Subcarpetas = nombres compuestos.** `.opencode/commands/team/review.md` → `/team/review`; `.opencode/agents/team/reviewer.md` → agente `team/reviewer`. Sirve para imitar el prefijo de plugin de Claude Code.
- **Las skills también aparecen como comandos `/id`** (se puede desactivar con `slash: false`).
- **Recarga en caliente:** cambios en commands, skills y plugins locales se aplican sin reiniciar.
- **Proyecto abierto:** las rutas de proyecto solo se cargan si OpenCode tiene una carpeta de proyecto abierta. Sin ella, hay que usar las rutas globales.

## Cambios de V1 a V2 que afectan al volcado

| Tema | V1 | V2 |
|---|---|---|
| Plugins | Clave `plugin`, exporta funciones con hooks | Clave **`plugins`**, objeto `{ id, setup }` (normalmente envuelto en `Plugin.define`) |
| Agentes | Clave `agent`, campos `tools`, `permission`, `prompt`, `temperature` | Clave **`agents`**, `permissions` como **array ordenado de reglas** `{action, resource, effect}`, `system`, `steps` |
| Comandos | Clave `command`, `subtask` | Clave **`commands`**, **`subagent`** (`subtask` queda como alias obsoleto) |
| MCP | `mcp.<nombre>` con `enabled` | **`mcp.servers.<nombre>`** con `disabled` |
| Compatibilidad | — | **Los plugins de V1 no funcionan en V2** (tampoco las capas comunitarias de compatibilidad con Claude Code hechas para V1) |

## Nombres de herramientas

Para traducir agentes, permisos y hooks:

| Claude Code | OpenCode V2 (acción de permiso) |
|---|---|
| `Bash` | `shell` |
| `Edit`, `Write`, `MultiEdit`, `NotebookEdit` | `edit` |
| `Read` | `read` |
| `Grep` | `grep` |
| `Glob` | `glob` |
| `WebFetch` | `webfetch` |
| `WebSearch` | `websearch` |
| `Task` / `Agent` (lanzar subagentes) | `subagent` |
| `Skill` | `skill` |
| Herramienta MCP `mcp__servidor__tool` | `servidor_tool` |

Agentes integrados de V2: **build** y **plan** (primarios), **general** y **explore** (subagentes).

## Plugins de OpenCode: cómo se cargan

**Desde la configuración** (`opencode.jsonc`), con una lista ordenada en `plugins`:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": [
    "opencode-acme-plugin@1.2.0",          // paquete npm con versión
    "@acme/opencode-plugin",               // paquete con ámbito
    "./plugins/local.ts",                  // ruta local (relativa al fichero de config)
    { "package": "./plugins/reviewer.ts",  // forma objeto: pasa opciones
      "options": { "agent": "reviewer", "strict": true } }
  ]
}
```

- Las opciones llegan sin tocar al plugin como `ctx.options`; el plugin es quien las valida.
- Las entradas de todos los ficheros de configuración se acumulan (de menor a mayor precedencia), no se sustituyen.

**Por descubrimiento local**, sin tocar la configuración:

- `.opencode/plugins/` (proyecto) y `~/.config/opencode/plugins/` (global).
- Se cargan los `.ts` y `.js` que estén directamente ahí, y las subcarpetas que sean un paquete (con `exports`, `module`, `main` o un `index.ts`/`index.js`).
- Una carpeta `plugins/` junto al `opencode.json` de la raíz **no** se descubre: hay que moverla a `.opencode/` o declararla en `plugins`.

**Activar y desactivar** por el `id` del plugin:

```jsonc
{ "plugins": ["./plugins/reviewer.ts", "-acme.reviewer", "-opencode.provider.*", "opencode.provider.openai"] }
```

`-id` desactiva, `*` equivale a todos y `prefijo.*` a un grupo. Las directivas se aplican en orden, así que una entrada posterior puede reactivar lo que otra desactivó (incluidos plugins internos de OpenCode).

**Dependencias:**

- Los paquetes npm se instalan solos en una caché aislada, **sin ejecutar scripts de instalación**.
- Los ficheros locales **no** instalan dependencias: hay que hacerlo a mano en un `package.json` visible desde el plugin (por ejemplo `cd .opencode && bun add <paquete>`).
- Los cambios en ficheros vigilados recargan el plugin en caliente; si cambias la versión de un paquete npm, reinicia OpenCode.

## Anatomía de un plugin V2

```ts
// .opencode/plugins/reviewer.ts
import { Plugin } from "@opencode-ai/plugin/v2"   // la ruta cambia entre versiones (ver Límites)

export default Plugin.define({
  id: "acme.reviewer",                 // identificador único
  setup: async (ctx) => {              // se ejecuta cada vez que el plugin se activa
    await ctx.agent.transform((agents) => {
      agents.update("reviewer", (agent) => {
        agent.description = String(ctx.options.description ?? "Revisa regresiones")
        agent.mode = "subagent"
      })
    })
    const timer = setInterval(() => {}, 60_000)
    return () => clearInterval(timer)  // limpieza opcional al desactivar/recargar/cerrar
  },
})
```

- El módulo exporta **por defecto** un objeto con `id` y `setup`.
- En `setup` se registra todo lo que el plugin hace; no se debe quedar esperando indefinidamente.
- Los hooks registrados se liberan solos al recargar; la función de limpieza es para recursos propios (temporizadores, conexiones, procesos).
- Hay una variante con la librería **Effect** (`effect` en lugar de `setup`) para quien trabaje con ese ecosistema.

## El contexto (`ctx`)

| Capacidad | Para qué sirve |
|---|---|
| `ctx.agent` | Listar y transformar agentes |
| `ctx.catalog` | Proveedores y modelos; cambiar el modelo por defecto |
| `ctx.command` | Listar y transformar comandos |
| `ctx.skill` | Listar skills y añadir fuentes |
| `ctx.reference` | Añadir o quitar referencias (documentación de contexto) |
| `ctx.integration` | Integraciones y sus conexiones |
| `ctx.tool` | Añadir herramientas e interceptar su ejecución |
| `ctx.session` | Crear sesiones, enviar mensajes, lanzar comandos, interrumpir; hooks de sesión |
| `ctx.aisdk` | Interceptar el SDK y el modelo de lenguaje que se usan |
| `ctx.event` | Suscribirse al flujo de eventos del servidor |
| `ctx.plugin` | Ver qué plugins están activos |
| `ctx.options` | Opciones pasadas desde la configuración (solo lectura) |

Los paquetes beta publicados exponen además `mcp`, `permission`, `shell`, `storage`, `vcs`, `websearch`, `worktree` y `location` (directorio de trabajo), aún sin documentar.

## Tipos de hooks

**Hooks de transformación** — cambian cómo está configurado OpenCode. Se pueden volver a aplicar con `reload()` sin reiniciar (por ejemplo, para refrescar una lista de modelos remota):

| Transformación | Operaciones |
|---|---|
| `agent.transform` | `list`, `get`, `default`, `update`, `remove` |
| `catalog.transform` | Proveedores y modelos: `list`, `get`, `update`, `remove`; modelo por defecto: `get`, `set` |
| `command.transform` | `list`, `get`, `update`, `remove` |
| `integration.transform` | Integraciones y métodos: `list`, `get`, `update`, `remove` |
| `reference.transform` | `add`, `remove`, `list` |
| `skill.transform` | `source`, `list` |
| `tool.transform` | `add` |

**Hooks de ejecución** — interceptan operaciones en vivo y pueden modificar ciertos campos:

| Hook | Qué permite cambiar | Equivalente aproximado en Claude Code |
|---|---|---|
| `tool.hook("execute.before")` | La entrada de la herramienta; lanzar un error la bloquea | `PreToolUse` |
| `tool.hook("execute.after")` | El resultado de la herramienta | `PostToolUse` |
| `session.hook("request")` (docs) / `"context"` (paquetes beta) | Prompt de sistema, mensajes y herramientas antes de llamar al modelo | `SessionStart` / `UserPromptSubmit` con contexto |
| `session.hook("prompt")` (paquetes beta) | El mensaje del usuario | `UserPromptSubmit` |
| `session.hook("model.request" / "http.request" / "http.response" / "retry")` (paquetes beta) | Cabeceras, petición HTTP, respuesta, reintentos | — |
| `aisdk.hook("sdk" / "language")` | El SDK o el modelo de lenguaje | — |

Los hooks se ejecutan en orden de registro y cada uno ve los cambios del anterior. **Si un hook falla, falla la operación que intercepta**, así que deben ser rápidos y capturar sus propios errores.

## Ejemplos típicos

**Añadir una herramienta:**

```js
export default {
  id: "acme.greeting",
  setup: async (ctx) => {
    await ctx.tool.transform((tools) => {
      tools.add({
        name: "greeting",
        description: "Crea un saludo",
        jsonSchema: { type: "object", properties: { name: { type: "string" } }, required: ["name"] },
        execute: async ({ name }) => ({ content: [{ type: "text", text: `¡Hola, ${name}!` }] }),
      })
    })
  },
}
```

**Añadir un comando:**

```js
export default {
  id: "acme.review-command",
  setup: async (ctx) => {
    await ctx.command.transform((commands) => {
      commands.update("review", (c) => {
        c.description = "Revisa los cambios actuales"
        c.template = "Revisa los cambios actuales buscando errores y tests que falten."
      })
    })
  },
}
```

**Fijar el modelo por defecto:**

```js
export default {
  id: "acme.default-model",
  setup: async (ctx) => {
    await ctx.catalog.transform((catalog) => catalog.model.default.set("anthropic", "claude-sonnet-4-5"))
  },
}
```

> Estos ejemplos exportan el objeto directamente en lugar de usar `Plugin.define`: es equivalente y evita depender de la ruta de importación del paquete, que cambia entre versiones ([la API de V2 está en movimiento](05-limites-y-alternativas.md#la-api-de-plugins-de-v2-está-en-movimiento)). En los paquetes beta, la declaración de una herramienta usa `input` para el esquema en lugar de `jsonSchema`: comprueba los tipos de tu versión.

## Publicar y comprobar un plugin

- Un plugin publicado en npm usa la misma exportación por defecto. Manifiesto mínimo: `"type": "module"`, `"exports"` apuntando al fichero del plugin y `@opencode-ai/plugin` en `dependencies`, con una versión compatible con tu OpenCode.
- Para ver qué plugins están activos: `opencode api get /api/plugin` (en algunas instalaciones el binario se llama `opencode2`).
- Si un plugin no aparece, el registro del servidor indica el error; un plugin que falla no impide cargar los demás.

## Plugins de V1 (para comparar)

En V1 un plugin era una función que devolvía un objeto de hooks con nombres como `tool.execute.before`, `shell.env` o `experimental.session.compacting`, y podía añadir herramientas con `tool()`. Se declaraban en la clave `plugin` y los paquetes npm se instalaban con Bun al arrancar. **No son compatibles con V2**: hay que reescribirlos con `{ id, setup }`.

## Recetas de conversión por componente

### Skills

1. Copia la carpeta completa (con `SKILL.md` y sus ficheros) a `skills/<nombre>/`.
2. Sustituye `${CLAUDE_SKILL_DIR}` y `${CLAUDE_PLUGIN_ROOT}` por rutas reales.
3. Ajusta el frontmatter si hace falta:

| Claude Code | OpenCode V2 |
|---|---|
| `user-invocable: false` | `slash: false` |
| `disable-model-invocation: true` | `metadata:` → `opencode/autoinvoke: "false"` |
| `allowed-tools`, `disallowed-tools` | Sin efecto; usar permisos del agente |

4. Si el texto habla de herramientas de Claude (*Bash tool*, *Read tool*, panel *Preview*…), añade una nota de traducción al principio o en un fichero aparte que el `SKILL.md` mencione.

### Commands

```markdown
<!-- Claude Code: commands/check.md -->
---
description: Revisa un sistema
argument-hint: <system>
arguments: system
allowed-tools: Bash(git status:*)
model: sonnet
---
Revisa legacy/$system. Contexto: !`git status`. Lee @docs/guia.md
Después ejecuta /mi-plugin:informe
```

```markdown
<!-- OpenCode V2: commands/mi-plugin/check.md  →  /mi-plugin/check -->
---
description: "Revisa un sistema"
---
Revisa legacy/$1. Contexto: !`git status`. Lee !`cat docs/guia.md`
Después ejecuta /mi-plugin/informe
```

Reglas:

- Conserva `description`. Mantén `model` solo si tiene formato `proveedor/modelo`.
- Elimina `allowed-tools`, `argument-hint`, `disable-model-invocation`, `hide-from-slash-command-tool`.
- Argumentos con nombre → `$1`, `$2`… (en OpenCode el último posicional recoge el resto del texto).
- `@fichero` → `` !`cat fichero` `` (o `type` en Windows) o pedir al usuario que adjunte el fichero. Los bloques `` !`…` `` se ejecutan sin pasar por los permisos: úsalos solo con comandos de confianza.
- `/plugin:comando` → `/plugin/comando`; `plugin:agente` → `agente`.
- Opcional: `agent: <id>` para ejecutarlo con un agente concreto y `subagent: true` para que corra en segundo plano.

### Agents

```markdown
<!-- Claude Code: agents/code-explorer.md -->
---
name: code-explorer
description: Analiza el código existente…
tools: Glob, Grep, LS, Read, WebFetch, WebSearch
model: sonnet
color: yellow
maxTurns: 40
---
(prompt)
```

```markdown
<!-- OpenCode V2: agents/code-explorer.md -->
---
description: "Analiza el código existente…"
mode: "subagent"
color: "warning"
steps: 40
permissions:
  - action: "edit"
    resource: "*"
    effect: "deny"
  - action: "shell"
    resource: "*"
    effect: "deny"
  - action: "subagent"
    resource: "*"
    effect: "deny"
---
(mismo prompt)
```

Reglas:

- El ID del agente sale del nombre del fichero; `name` sobra.
- `tools` (lista blanca en Claude) → reglas `deny` para las acciones que **no** estén en la lista (`edit`, `shell`, `webfetch`, `websearch`, `subagent`).
- `model: sonnet/opus/haiku/inherit` → eliminar (hereda el modelo de la sesión) o poner `proveedor/modelo`.
- `color`: nombres → valores de V2 (`success`, `warning`, `error`, `info`, `accent`, `secondary`) o un hex.
- `maxTurns` → `steps`. Campos sin equivalente: `effort`, `initialPrompt`, `permissionMode`, `hooks`, `mcpServers`, `skills`.
- Si dos plugins traen agentes con el mismo nombre, el segundo reemplaza al primero: renombra uno.

### Servidores MCP

| Claude Code (`.mcp.json`) | OpenCode V2 (`opencode.jsonc`) |
|---|---|
| Raíz `mcpServers` o servidores directamente en la raíz | `mcp.servers` |
| `command` + `args` | `"type": "local"`, `command` como **un solo array** |
| `env` | `environment` |
| `"type": "http"` + `url` | `"type": "remote"` + `url` |
| `"type": "sse"` | No soportado: V2 solo usa Streamable HTTP |
| `headers` | `headers` |
| `${VARIABLE}` | `{env:VARIABLE}` |
| `${CLAUDE_PLUGIN_ROOT}` | Ruta real |

```jsonc
// Claude Code
{ "mcpServers": {
    "terraform": { "command": "docker", "args": ["run", "-i", "--rm", "-e", "TFE_TOKEN=${TFE_TOKEN}", "hashicorp/terraform-mcp-server:0.4.0"] },
    "linear": { "type": "http", "url": "https://mcp.linear.app/mcp" }
} }

// OpenCode V2
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": { "servers": {
    "terraform": { "type": "local", "command": ["docker", "run", "-i", "--rm", "-e", "TFE_TOKEN={env:TFE_TOKEN}", "hashicorp/terraform-mcp-server:0.4.0"] },
    "linear": { "type": "remote", "url": "https://mcp.linear.app/mcp" }
  } }
}
```

Alternativa por línea de comandos (añade `--global` para todos los proyectos):

```bash
opencode mcp add linear --url https://mcp.linear.app/mcp
opencode mcp add terraform -- docker run -i --rm -e TFE_TOKEN={env:TFE_TOKEN} hashicorp/terraform-mcp-server:0.4.0
opencode mcp auth linear      # si el servidor usa OAuth
```

### Hooks

Hay dos caminos:

**A. Adaptador genérico (recomendado para empezar).** Un plugin de OpenCode que ejecuta los **scripts originales** del hook con el mismo protocolo que Claude Code: JSON por la entrada estándar, *exit code* 2 para bloquear, y respuesta JSON (`decision`, `hookSpecificOutput.permissionDecision`, `hookSpecificOutput.additionalContext`). Así no hay que reescribir la lógica. El código completo está en el **[anexo B](02-instalacion.md#anexo-b--hooks-adaptertemplatejs)** y el conversor lo genera para cada plugin.

| Evento Claude Code | Cómo lo traduce el adaptador |
|---|---|
| `PreToolUse` | `tool.hook("execute.before")`; si el script bloquea, lanza un error y la herramienta no se ejecuta |
| `PostToolUse` | `tool.hook("execute.after")`; el contexto o motivo devuelto se añade al resultado de la herramienta |
| `UserPromptSubmit` | `session.hook("prompt")`; puede bloquear el mensaje o añadirle contexto |
| `SessionStart` | Hook de contexto de sesión; el texto se inyecta en el prompt de sistema una vez por sesión |
| `matcher` y campo `if` | Se respetan, traduciendo los nombres de herramienta de OpenCode a los de Claude |
| `async` / `asyncRewake` | Se lanza en segundo plano sin esperar resultado |
| Resto de eventos | Se ignoran y se informa de ellos |

Limitaciones: la API de plugins de V2 es beta; en Windows los hooks que empiezan por `bash` o `sh` necesitan Git Bash; los hooks de tipo `prompt`, `agent` o `http` no se adaptan.

**B. Reescritura nativa.** Para hooks no soportados o cuando se quiere rendimiento, se reescribe la lógica como plugin V2:

```ts
// .opencode/plugins/guard.ts — equivalente nativo de un PreToolUse que bloquea
export default {
  id: "local.guard",
  setup: async (ctx) => {
    await ctx.tool.hook("execute.before", (event) => {
      const cmd = String((event.input as any)?.command ?? "")
      if (cmd.includes("rm -rf")) throw new Error("Comando bloqueado")
    })
  },
}
```

### Output styles

- **Sin código:** crea un agente primario (`mode: primary`) cuyo cuerpo sea el texto del estilo. Se selecciona con Tab en OpenCode.
- **Con el adaptador:** muchos estilos se implementan como hook `SessionStart` que devuelve `additionalContext`; el adaptador los inyecta tal cual.

### LSP, monitores y `userConfig`

- **LSP:** OpenCode trae LSP integrado; normalmente basta con tener instalado el servidor del lenguaje.
- **Monitores:** reescribir como plugin V2 con una tarea en segundo plano iniciada en `setup` (y devolver una función de limpieza).
- **`userConfig`:** fija los valores a mano. Si el plugin los usaba como variables de entorno, defínelas en tu sistema o en `environment` del servidor MCP.

## Antes de abrir el pull request

- [x] Los comandos se han probado y indican la versión.
- [x] Las afirmaciones enlazan a una fuente primaria.
- [x] No hay claves, tokens ni datos personales.
- [ ] Solo he modificado este fichero. *(La Issue cubre los seis apartados del tema 8.)*

---

← [Instalación y primeros pasos](02-instalacion.md) · [Índice del tema](README.md) · [Uso en las fases del proceso](04-uso-en-el-proceso.md) →
