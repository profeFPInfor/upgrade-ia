# Plugins de Claude Code para OpenCode: qué es y para qué sirve

> **Entorno objetivo:** OpenCode **2.0.x** (V2). La API de plugins de V2 está en beta y puede cambiar.
>
> Investigación: octubre de 2026; prueba en OpenCode 2.0.24: noviembre de 2026. Ambos ecosistemas cambian muy rápido: revisa las [fuentes](06-fuentes.md) antes de aplicar nada.

## Índice

- [En pocas palabras](#en-pocas-palabras)
- [Qué es un plugin de Claude Code](#qué-es-un-plugin-de-claude-code)
- [Estructura, manifiesto y variables](#estructura-manifiesto-y-variables)
  - [Variables y convenciones propias de Claude Code](#variables-y-convenciones-propias-de-claude-code)
- [Distribución: marketplaces e instalación](#distribución-marketplaces-e-instalación)
- [Catálogo y uso real de componentes](#catálogo-y-uso-real-de-componentes)
  - [Plugins oficiales más conocidos](#plugins-oficiales-más-conocidos)
  - [Qué componentes se usan en la práctica](#qué-componentes-se-usan-en-la-práctica)
- [Qué es un plugin de OpenCode](#qué-es-un-plugin-de-opencode)
- [Plugins de Claude Code frente a plugins de OpenCode](#plugins-de-claude-code-frente-a-plugins-de-opencode)

## En pocas palabras

**Volcar** un plugin de Claude Code a OpenCode es convertir sus piezas (skills, comandos, agentes, servidores MCP y hooks) al formato que entiende [OpenCode](../opencode/), la herramienta del taller. Así se aprovecha en OpenCode lo que otras personas ya han empaquetado para Claude Code.

| | |
|---|---|
| **Para qué sirve** | Reutilizar en OpenCode los plugins del marketplace oficial y de la comunidad sin reescribirlos desde cero, a mano o con el conversor de [Instalación y primeros pasos](02-instalacion.md). |
| **Para qué no sirve** | No instala un plugin de Claude Code «tal cual»: OpenCode no tiene un formato de paquete equivalente. Tampoco convierte lo que depende de herramientas exclusivas de Claude, ni todos los tipos de hooks (ver [Límites](05-limites-y-alternativas.md)). |
| **Quién lo mantiene** | Los plugins de Claude Code se publican en marketplaces; el oficial, `anthropics/claude-plugins-official`, lo mantiene Anthropic e incluye plugins de partners y de la comunidad. OpenCode es un proyecto de código abierto de Anomaly. El conversor y el adaptador de este tema son una aportación propia, con la licencia MIT del repositorio. |

## Qué es un plugin de Claude Code

Un plugin de Claude Code es un **directorio autocontenido que empaqueta varias piezas de configuración** para que se puedan compartir entre proyectos y equipos. No es código que se ejecuta "dentro" de Claude Code (como sí ocurre con los plugins de OpenCode), sino sobre todo **ficheros declarativos** (Markdown y JSON) más algunos scripts auxiliares.

Componentes que puede incluir un plugin:

| Componente | Qué hace | Formato |
|---|---|---|
| **Skills** | Instrucciones reutilizables que el modelo carga bajo demanda según la tarea; también generan atajos `/nombre` | Carpeta con `SKILL.md` (frontmatter YAML + Markdown) y ficheros de apoyo |
| **Commands** (slash commands) | Plantillas de prompt que el usuario lanza con `/comando` | Ficheros `.md` en `commands/`. Hoy se consideran formato *legacy*: Claude Code los ha unificado con las skills |
| **Agents** (subagentes) | Asistentes especializados con su propio prompt de sistema, herramientas y modelo | Ficheros `.md` con frontmatter en `agents/` |
| **Hooks** | Manejadores que se disparan en eventos del ciclo de vida (antes/después de usar una herramienta, al enviar un prompt, al iniciar sesión, al parar…) | `hooks/hooks.json` + scripts (shell, Python…) |
| **MCP servers** | Conectan el agente con herramientas y servicios externos mediante Model Context Protocol | `.mcp.json` |
| **LSP servers** | Inteligencia de código (diagnósticos, ir a definición, referencias) | `.lsp.json`, inline en `plugin.json` o en la entrada del marketplace |
| **Monitors** | Procesos en segundo plano que vigilan logs o estados externos y avisan al agente | `monitors/monitors.json` |
| **Output styles** | Cambian el estilo/tono de las respuestas | Directorio de estilos |

**Idea clave para la migración:** las skills, commands y agents son Markdown → se portan con poco esfuerzo. Los MCP son un estándar abierto → se portan cambiando el formato de configuración. Los hooks son scripts atados a eventos de Claude Code → necesitan un adaptador o reescritura.

## Estructura, manifiesto y variables

```text
mi-plugin/
├── .claude-plugin/
│   └── plugin.json      # Manifiesto. Solo el manifiesto va aquí dentro
├── skills/
│   └── mi-skill/
│       ├── SKILL.md
│       └── scripts/     # opcional
├── commands/            # slash commands (legacy)
├── agents/              # subagentes
├── hooks/
│   └── hooks.json
├── .mcp.json            # servidores MCP
├── .lsp.json            # servidores LSP
└── README.md
```

Ejemplo de `plugin.json`:

```json
{
  "name": "mi-plugin",
  "version": "1.0.0",
  "description": "Descripción breve",
  "author": { "name": "Autor" },
  "commands": "./custom/commands/",
  "agents": "./custom/agents/",
  "skills": "./custom/skills/",
  "hooks": "./hooks.json",
  "mcpServers": "./.mcp.json",
  "lspServers": "./.lsp.json",
  "userConfig": { "apiKey": { "type": "string", "title": "API key" } }
}
```

Las rutas personalizadas (`commands`, `agents`, `skills`…) son opcionales: si no aparecen, Claude Code busca las carpetas por defecto. Un plugin puede incluso no tener `plugin.json` (los *skill-bundles* del marketplace oficial se declaran directamente en `marketplace.json`).

### Variables y convenciones propias de Claude Code

Son lo primero que se rompe al llevar un plugin a otra herramienta:

| Elemento | Qué es | En OpenCode |
|---|---|---|
| `${CLAUDE_PLUGIN_ROOT}` | Ruta absoluta del plugin instalado. Muy usada en hooks, MCP y scripts | No existe: sustituir por la ruta real donde dejes los ficheros |
| `${CLAUDE_SKILL_DIR}` | Carpeta de la skill en ejecución | No existe: sustituir por la ruta de la skill instalada |
| `${CLAUDE_PLUGIN_DATA}` | Carpeta persistente de datos del plugin | No existe: crear una carpeta y usar su ruta |
| `userConfig` | Valores que Claude Code pide al instalar el plugin | No existe: fijarlos a mano (variables de entorno o editando ficheros) |
| `/plugin:comando`, `plugin:agente` | Espacio de nombres de los componentes de un plugin | `/plugin/comando` (subcarpeta) y el nombre del agente sin prefijo |
| `arguments: nombre` + `$nombre` | Argumentos con nombre en comandos | Solo hay posicionales: `$1`, `$2`… |
| `@fichero` en comandos | Incluye el contenido de un fichero | No se expande en plantillas de OpenCode |
| `allowed-tools` | Preautoriza herramientas | No existe: se controla con los permisos del agente |

## Distribución: marketplaces e instalación

- Los plugins se distribuyen mediante **marketplaces**: repositorios git con un `.claude-plugin/marketplace.json` que lista plugins (con su carpeta o un repositorio externo).
- Marketplace oficial: **`anthropics/claude-plugins-official`**, con `plugins/` (mantenidos por Anthropic) y `external_plugins/` (partners y comunidad).
- Instalación desde Claude Code:

```bash
/plugin marketplace add <owner/repo>
/plugin install <plugin>@<marketplace>
/plugin                 # interfaz: Discover, instalados, etc.
claude --plugin-dir ./mi-plugin   # cargar un plugin local para probarlo
```

- **Ámbitos**: `user` (`~/.claude/settings.json`), `project` (`.claude/settings.json`), `local` (`.claude/settings.local.json`) y `managed` (empresa).
- **Seguridad**: un plugin puede incluir scripts y servidores MCP arbitrarios. Hay que confiar en él antes de instalarlo… y antes de volcarlo a otra herramienta.

> 💡 Para volcar un plugin **no hace falta tener Claude Code**: basta con clonar el repositorio del marketplace o del plugin y trabajar sobre su carpeta.

## Catálogo y uso real de componentes

### Plugins oficiales más conocidos

| Plugin | Para qué sirve | Componentes |
|---|---|---|
| frontend-design | Guía de diseño visual para interfaces | Skill |
| feature-dev | Flujo guiado de desarrollo de funcionalidades | Comando + 3 agentes |
| code-review / pr-review-toolkit | Revisión de PR con varios agentes | Comando + agentes |
| commit-commands | Commit, push y PR en un comando | Comandos |
| security-guidance | Avisos de patrones inseguros | Hooks + scripts Python |
| explanatory / learning-output-style | Modos educativos | Hook `SessionStart` |
| `*-lsp` (typescript, pyright, gopls…) | Inteligencia de código | LSP declarado en el marketplace |
| Integraciones (playwright, github, linear…) | Servicios externos | Servidor MCP |

### Qué componentes se usan en la práctica

Recuento sobre las **54 carpetas de plugins** que tenía el repositorio oficial en octubre de 2026 (el número cambia: en diciembre de 2026 eran 43):

| Componente | Plugins que lo usan | Dificultad de volcado |
|---|---|---|
| Skills | 19 | 🟢 Trivial |
| Servidores MCP | 14 | 🟢 Fácil |
| Commands | 14 | 🟡 Fácil con ajustes |
| Agents | 9 | 🟡 Fácil con ajustes |
| Hooks | 7 | 🔴 Adaptador o reescritura |
| LSP | 12 (declarados en el marketplace) | ⚪ Innecesario en OpenCode |

**Conclusión:** la gran mayoría de plugins se componen de piezas fáciles de volcar. Los hooks son la excepción y conviene tratarlos aparte.

## Qué es un plugin de OpenCode

OpenCode (proyecto de código abierto de Anomaly) es un agente de programación con interfaz de terminal, escritorio, web y extensión de IDE. La versión 2.0 unifica todo sobre un único servidor local. A diferencia de Claude Code, **no tiene un formato de "paquete" que agrupe** skills + agentes + comandos + hooks: cada pieza se configura por separado.

> ⚠️ **La palabra "plugin" significa cosas distintas.** En Claude Code es un paquete de configuración; en OpenCode es **código JS/TS que se ejecuta dentro de OpenCode**. Por eso un plugin de Claude Code no se "instala" en OpenCode: se **descompone** y cada pieza va a su sitio.

Un plugin de OpenCode es un **módulo JavaScript o TypeScript que se ejecuta dentro del propio proceso de OpenCode**. No es un paquete de ficheros de configuración como en Claude Code, sino código con acceso a la configuración y al ciclo de vida de las sesiones. Un plugin puede:

- **Transformar** la configuración: agentes, catálogo de modelos, comandos, integraciones, referencias, skills y herramientas (añadir, cambiar o quitar).
- **Interceptar** operaciones en vivo: peticiones al modelo y ejecución de herramientas.
- **Llamar** a parte del cliente de OpenCode: crear sesiones, enviar mensajes, lanzar comandos, suscribirse a eventos.

Es, por tanto, bastante más potente que un plugin de Claude Code, pero también más frágil: depende de una API que en V2 todavía es beta ([la API de V2 está en movimiento](05-limites-y-alternativas.md#la-api-de-plugins-de-v2-está-en-movimiento)). Cómo se cargan y se escriben está en [Configuración](03-configuracion.md#plugins-de-opencode-cómo-se-cargan).

## Plugins de Claude Code frente a plugins de OpenCode

| Aspecto | Claude Code | OpenCode V2 |
|---|---|---|
| Qué es | Paquete de ficheros (Markdown, JSON, scripts) | Módulo JS/TS que se ejecuta dentro de OpenCode |
| Contenido | Skills, comandos, agentes, hooks, MCP, LSP… | Código que registra transformaciones y hooks |
| Hooks | Scripts externos por evento, con JSON por stdin y *exit codes* | Funciones JS dentro del proceso |
| Instalación | Marketplaces (`/plugin install`) | npm o ficheros en `plugins/` |
| Espacio de nombres | `plugin:componente` automático | Ninguno; `id` único por plugin |
| Estabilidad | Formato estable y documentado | API beta en V2 |
| Riesgo | Scripts y MCP arbitrarios | Código arbitrario con acceso a todo OpenCode |

En la práctica, al volcar un plugin de Claude Code **solo los hooks acaban convertidos en un plugin de OpenCode**. Skills, comandos, agentes y MCP tienen su propio sitio en la configuración y no necesitan código.

## Antes de abrir el pull request

- [x] Los comandos se han probado y indican la versión.
- [x] Las afirmaciones enlazan a una fuente primaria.
- [x] No hay claves, tokens ni datos personales.
- [ ] Solo he modificado este fichero. *(La Issue cubre los seis apartados del tema 8.)*

---

[Índice del tema](README.md) · [Instalación y primeros pasos](02-instalacion.md) →
