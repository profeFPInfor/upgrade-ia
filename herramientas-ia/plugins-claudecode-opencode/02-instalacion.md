# Plugins de Claude Code para OpenCode: instalación y primeros pasos

> **Entorno objetivo:** OpenCode **2.0.x** (V2). La API de plugins de V2 está en beta y puede cambiar.
>
> Investigación: octubre de 2026; prueba en OpenCode 2.0.24: noviembre de 2026. Ambos ecosistemas cambian muy rápido: revisa las [fuentes](06-fuentes.md) antes de aplicar nada.

## Índice

- [Requisitos](#requisitos)
- [Procedimiento general de volcado](#procedimiento-general-de-volcado)
- [Instalar el conversor](#instalar-el-conversor)
- [Primer uso: volcar un plugin](#primer-uso-volcar-un-plugin)
- [Comprobar que funciona](#comprobar-que-funciona)
- [Qué hace el conversor](#qué-hace-el-conversor)
- [Versión probada y hasta dónde se ha probado](#versión-probada-y-hasta-dónde-se-ha-probado)
- [Anexo A — claude2opencode.py](#anexo-a--claude2opencodepy)
- [Anexo B — hooks-adapter.template.js](#anexo-b--hooks-adaptertemplatejs)

## Requisitos

| Necesitas | Para qué |
|---|---|
| **OpenCode 2.0.x** (V2) | Donde acaban las piezas volcadas. Probado con la app de escritorio 2.0.24 en Windows |
| **Python 3.8 o superior** | Ejecutar el conversor. No necesita dependencias (si tienes PyYAML lo usa, con el mismo resultado) |
| **git** | Descargar el marketplace o el plugin |
| Lo que pidan los scripts del plugin | Solo si tiene hooks o MCP: `bash`, `python3`, `node`, `uvx`, `docker`… En Windows, los hooks que empiezan por `bash` o `sh` necesitan Git Bash |

**No hace falta tener Claude Code** ni cuenta de Anthropic: basta con clonar el repositorio del marketplace o del plugin y trabajar sobre su carpeta.

En Windows, `~` es `%USERPROFILE%`: la carpeta global de OpenCode es `%USERPROFILE%\.config\opencode`.

## Procedimiento general de volcado

```text
1. Obtener  →  2. Evaluar  →  3. Convertir  →  4. Instalar  →  5. Configurar  →  6. Verificar
```

1. **Obtener el plugin.** Clona el repositorio del marketplace o del plugin (`git clone …`). Si lo tienes instalado en Claude Code, sus ficheros también están en la caché de plugins dentro de `~/.claude/plugins/`.
2. **Evaluarlo** con la lista de [cómo evaluar un plugin](05-limites-y-alternativas.md#cómo-evaluar-un-plugin-antes-de-volcarlo).
3. **Convertir** cada componente con las [recetas de conversión](03-configuracion.md#recetas-de-conversión-por-componente), a mano o con el [conversor](#primer-uso-volcar-un-plugin).
4. **Instalar** en uno de estos destinos:
   - Global: `~/.config/opencode/` → disponible en todos los proyectos.
   - Proyecto: `<proyecto>/.opencode/` → solo en ese proyecto (y se puede versionar con git).
5. **Configurar** lo que no se instala copiando ficheros: servidores MCP, permisos, variables de entorno que antes pedía `userConfig`.
6. **Verificar** con las pruebas de [comprobar que funciona](#comprobar-que-funciona).

Estructura final en el destino:

```text
~/.config/opencode/                (o <proyecto>/.opencode/)
├── skills/<skill>/SKILL.md
├── commands/<plugin>/<comando>.md   → /<plugin>/<comando>
├── agents/<agente>.md
├── plugins/claude-hooks-<plugin>.js  (solo si había hooks)
├── claude-plugins/<plugin>/          copia del original: scripts, datos, informe
└── opencode.jsonc                    MCP y permisos
```

La carpeta `claude-plugins/` no la lee OpenCode: solo sirve para que los scripts referenciados por `${CLAUDE_PLUGIN_ROOT}` tengan una ruta fija.

## Instalar el conversor

El **[anexo A](#anexo-a--claude2opencodepy)** contiene `claude2opencode.py`, un conversor que aplica todas las [recetas de conversión](03-configuracion.md#recetas-de-conversión-por-componente). El **[anexo B](#anexo-b--hooks-adaptertemplatejs)** contiene el adaptador de hooks que el conversor copia cuando el plugin tiene hooks.

1. Copia el código del anexo A en `claude2opencode.py` y el del anexo B en `hooks-adapter.template.js`, **en la misma carpeta**.
   Guárdalos en **UTF-8**: si el editor los guarda en ANSI (codificación de Windows), Python no puede leer el conversor.
2. Comprueba Python:

```bash
python --version      # Python 3.8 o superior
```

## Primer uso: volcar un plugin

Ejemplo comprobable con `commit-commands`, el plugin oficial que hace commit, push y pull request con un comando:

```bash
git clone --depth 1 https://github.com/anthropics/claude-plugins-official
python claude2opencode.py claude-plugins-official/plugins/commit-commands
```

**Resultado esperado:**

- El conversor imprime un informe con tres apartados: lo convertido, los avisos y lo que queda **pendiente a mano**. También lo guarda en `~/.config/opencode/claude-plugins/commit-commands/CONVERSION.md`.
- Los comandos quedan en `~/.config/opencode/commands/commit-commands/`.
- Al abrir OpenCode y escribir `/` aparecen `/commit-commands/commit`, `/commit-commands/commit-push-pr` y `/commit-commands/clean_gone`.

Por defecto el volcado es **global** (todos los proyectos). Para un solo proyecto:

```bash
python claude2opencode.py ruta/al/plugin --dest ruta/al/proyecto/.opencode
```

Si el informe deja algo **pendiente a mano** (por ejemplo, registrar servidores MCP con los comandos `opencode mcp add` que propone), hazlo antes de probar.

Para volcar un marketplace entero, basta con un bucle (en Linux, macOS o Git Bash):

```bash
git clone --depth 1 https://github.com/anthropics/claude-plugins-official
for p in claude-plugins-official/plugins/*; do python claude2opencode.py "$p"; done
```

## Comprobar que funciona

| Prueba | Resultado esperado |
|---|---|
| Escribir `/` en el cuadro de mensaje | Aparecen los comandos `/<plugin>/…` y las skills |
| Escribir `@` | Aparecen los subagentes convertidos |
| `opencode mcp list` | Los servidores MCP aparecen como `connected` (o piden autenticación) |
| Pedir una tarea que encaje con una skill | El agente la carga por su cuenta |
| Con hooks: abrir OpenCode con `CLAUDE_HOOKS_DEBUG=1` | El registro muestra `hook registrado: …` y la salida de cada script |
| Con hooks: provocar el caso que el hook debe bloquear | La herramienta falla con el mensaje del hook |

## Qué hace el conversor

| Componente | Acción |
|---|---|
| Skills | Copia, sustituye variables, ajusta `slash`/`autoinvoke`, avisa de lo que no tiene efecto |
| Commands | Convierte frontmatter, argumentos con nombre, prefijos `/plugin:`; avisa de `@fichero` y de menciones a *Task* |
| Agents | Convierte `tools` en reglas `deny`, modelo, color, `maxTurns`; avisa de colisiones |
| MCP | Genera `mcp.jsonc` y los comandos `opencode mcp add` equivalentes |
| Hooks | Genera `plugins/claude-hooks-<plugin>.js` con el adaptador; informa de eventos no soportados |
| LSP, monitores, `userConfig`, módulos propios | Los lista como pendientes |

## Versión probada y hasta dónde se ha probado

- **Volcado real:** `commit-commands` en la app de escritorio de **OpenCode 2.0.24** en Windows (noviembre de 2026): los comandos aparecen y se ejecutan. Para que `/commit-commands/commit-push-pr` pueda abrir el pull request hace falta la CLI de GitHub (`gh`) instalada y con la sesión iniciada (`gh auth login`).
- El conversor se ha ejecutado sobre **las 54 carpetas de plugins del marketplace oficial** sin errores, con y sin PyYAML instalado (mismo resultado). Todo el frontmatter generado es YAML válido y no queda ningún `${CLAUDE_PLUGIN_ROOT}` sin sustituir en los `.md` ni en los adaptadores; los scripts y ejemplos que traen las skills se copian sin tocar.
- El adaptador de hooks se ha probado con un **contexto simulado** de OpenCode: bloqueo con *exit code* 2, `matcher`, campo `if`, contexto añadido tras editar, `UserPromptSubmit` y `SessionStart` (incluido el hook real de `explanatory-output-style`).
- El resto de plugins **no se ha probado dentro de OpenCode**: después de cada volcado, sigue [comprobar que funciona](#comprobar-que-funciona).
- No convierte plugins de LSP declarados solo en `marketplace.json`, ni hooks `Stop`/`PreCompact`/etc.

## Anexo A — `claude2opencode.py`

Guárdalo como `claude2opencode.py` en la misma carpeta que el anexo B.

```python
#!/usr/bin/env python3
"""claude2opencode.py - Vuelca un plugin de Claude Code a OpenCode V2.

Uso:
    python claude2opencode.py <carpeta-del-plugin> [--dest DESTINO]

DESTINO por defecto: ~/.config/opencode (instalacion global).
Para un solo proyecto: --dest <proyecto>/.opencode

Genera, dentro de DESTINO:
    skills/<skill>/                    skills (casi sin cambios)
    commands/<plugin>/<comando>.md     comandos  -> /<plugin>/<comando>
    agents/<agente>.md                 subagentes
    plugins/claude-hooks-<plugin>.js   adaptador de hooks (si el plugin tiene hooks)
    claude-plugins/<plugin>/           copia del plugin original (scripts, datos...)
                                       + CONVERSION.md (informe) + mcp.jsonc (si hay MCP)

Solo usa la biblioteca estandar de Python 3.8+. Si PyYAML esta instalado, lo usa.
"""
import argparse
import json
import re
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
TEMPLATE = HERE / "hooks-adapter.template.js"

# Herramienta de Claude Code -> accion de permiso de OpenCode V2 que se puede denegar
ACTIONS = {
    "edit": {"Edit", "Write", "MultiEdit", "NotebookEdit"},
    "shell": {"Bash"},
    "webfetch": {"WebFetch"},
    "websearch": {"WebSearch"},
    "subagent": {"Task", "Agent"},
}
MODEL_ALIASES = {"inherit", "sonnet", "opus", "haiku", "default"}
COLORS = {
    "red": "error", "green": "success", "yellow": "warning", "orange": "warning",
    "blue": "info", "cyan": "info", "purple": "accent", "pink": "accent",
    "magenta": "accent", "gray": "secondary", "grey": "secondary",
}
SUPPORTED_HOOKS = {"PreToolUse", "PostToolUse", "UserPromptSubmit", "SessionStart"}


# ---------------------------------------------------------------- frontmatter
def unquote(v):
    v = v.strip()
    if len(v) >= 2 and v[0] == v[-1] == '"':
        try:
            return json.loads(v)
        except ValueError:
            return v[1:-1]
    if len(v) >= 2 and v[0] == v[-1] == "'":
        return v[1:-1].replace("''", "'")
    return v


def mini_yaml(raw):
    """Parser minimo para el frontmatter habitual (claves planas, listas, bloques | y >)."""
    data, lines, i = {}, raw.splitlines(), 0
    while i < len(lines):
        m = re.match(r"^([A-Za-z0-9_-]+):\s*(.*)$", lines[i])
        i += 1
        if not m:
            continue
        key, val = m.group(1), m.group(2).strip()
        if val[:1] in ("|", ">") and val.rstrip("+-") in ("|", ">"):
            block = []
            while i < len(lines) and (lines[i][:1] in (" ", "\t") or not lines[i].strip()):
                block.append(lines[i])
                i += 1
            ind = min((len(b) - len(b.lstrip()) for b in block if b.strip()), default=0)
            data[key] = ("\n" if val[0] == "|" else " ").join(b[ind:] for b in block).strip()
        elif val == "":
            items = []
            while i < len(lines) and re.match(r"^\s+-\s", lines[i]):
                items.append(unquote(lines[i].strip()[2:]))
                i += 1
            data[key] = items
        elif val.startswith("[") and val.endswith("]"):
            data[key] = [unquote(x) for x in val[1:-1].split(",") if x.strip()]
        else:
            while i < len(lines) and lines[i][:1] in (" ", "\t") and lines[i].strip():
                val += " " + lines[i].strip()
                i += 1
            data[key] = unquote(val)
    return data


def split_fm(text):
    m = re.match(r"^---\r?\n(.*?)\r?\n---[ \t]*\r?\n?(.*)$", text, re.S)
    if not m:
        return None, {}, text
    raw, body = m.groups()
    try:
        import yaml  # opcional

        data = yaml.safe_load(raw)
        if isinstance(data, dict):
            return raw, data, body
    except Exception:
        pass
    return raw, mini_yaml(raw), body


def dump_fm(d):
    out = ["---"]
    for k, v in d.items():
        if isinstance(v, list):
            out.append(f"{k}:")
            for it in v:
                if isinstance(it, dict):
                    for n, (kk, vv) in enumerate(it.items()):
                        out.append(f"  {'- ' if n == 0 else '  '}{kk}: {json.dumps(vv, ensure_ascii=False)}")
                else:
                    out.append(f"  - {json.dumps(it, ensure_ascii=False)}")
        else:
            out.append(f"{k}: {json.dumps(v, ensure_ascii=False)}")
    out.append("---")
    return "\n".join(out) + "\n"


# ---------------------------------------------------------------- conversor
class Converter:
    def __init__(self, src, dest):
        self.src = src.resolve()
        self.dest = dest.expanduser().resolve()
        manifest = self.src / ".claude-plugin" / "plugin.json"
        self.manifest = json.loads(manifest.read_text(encoding="utf-8")) if manifest.exists() else {}
        self.name = self.manifest.get("name") or self.src.name
        self.root = self.dest / "claude-plugins" / self.name
        self.data = self.dest / "claude-plugins" / f"{self.name}-data"
        self.report = {"ok": [], "warn": [], "manual": []}
        self.agent_names, self.skill_names = [], []

    # -- utilidades
    def ok(self, msg):
        self.report["ok"].append(msg)

    def warn(self, msg):
        self.report["warn"].append(msg)

    def manual(self, msg):
        self.report["manual"].append(msg)

    def component_paths(self, key, default):
        """Rutas de un componente: carpeta por defecto + las declaradas en plugin.json."""
        found = []
        if (self.src / default).exists():
            found.append(self.src / default)
        val = self.manifest.get(key)
        for p in ([val] if isinstance(val, str) else val if isinstance(val, list) else []):
            path = (self.src / p).resolve()
            if path.exists() and path not in found:
                found.append(path)
        return found

    def rewrite(self, text, skill_dir=None):
        text = text.replace("${CLAUDE_PLUGIN_ROOT}", self.root.as_posix())
        text = text.replace("${CLAUDE_PLUGIN_DATA}", self.data.as_posix())
        if skill_dir is not None:
            text = text.replace("${CLAUDE_SKILL_DIR}", skill_dir.as_posix())
        n = re.escape(self.name)
        text = re.sub(rf"/{n}:([A-Za-z0-9_.-]+)", rf"/{self.name}/\1", text)  # /plugin:cmd -> /plugin/cmd
        text = re.sub(rf"(?<![\w/]){n}:([A-Za-z0-9_.-]+)", r"\1", text)  # plugin:agente -> agente
        return text

    # -- pasos
    def copy_root(self):
        if self.root.exists():
            shutil.rmtree(self.root)
        shutil.copytree(self.src, self.root, ignore=shutil.ignore_patterns(".git"))
        self.data.mkdir(parents=True, exist_ok=True)

    def skills(self):
        for base in self.component_paths("skills", "skills"):
            dirs = [base] if (base / "SKILL.md").exists() else [d for d in sorted(base.iterdir()) if (d / "SKILL.md").exists()]
            for d in dirs:
                target = self.dest / "skills" / d.name
                if target.exists():
                    self.warn(f"La skill `{d.name}` ya existia en destino y se ha reemplazado")
                    shutil.rmtree(target)
                shutil.copytree(d, target)
                for f in target.rglob("*.md"):
                    f.write_text(self.rewrite(f.read_text(encoding="utf-8"), target), encoding="utf-8")
                self.patch_skill(target / "SKILL.md")
                self.skill_names.append(d.name)
                self.ok(f"Skill `{d.name}` -> `skills/{d.name}/`")

    def patch_skill(self, path):
        text = path.read_text(encoding="utf-8")
        raw, fm, body = split_fm(text)
        if raw is None:
            self.warn(f"`{path.parent.name}/SKILL.md` no tiene frontmatter: OpenCode no la anunciara al modelo")
            return
        extra = []
        if str(fm.get("user-invocable", "")).lower() == "false":
            extra.append("slash: false")
        if str(fm.get("disable-model-invocation", "")).lower() == "true":
            if "metadata" in fm:
                self.warn(f"Skill `{path.parent.name}`: anade a mano `opencode/autoinvoke: \"false\"` en `metadata`")
            else:
                extra.append('metadata:\n  opencode/autoinvoke: "false"')
        if not fm.get("description"):
            self.warn(f"Skill `{path.parent.name}` sin `description`: OpenCode V2 no la anunciara al modelo")
        for k in ("allowed-tools", "disallowed-tools", "tools"):
            if k in fm:
                self.warn(f"Skill `{path.parent.name}`: `{k}` no tiene efecto en OpenCode (usa permisos del agente)")
        if extra:
            path.write_text(f"---\n{raw}\n" + "\n".join(extra) + f"\n---\n{body}", encoding="utf-8")

    def commands(self):
        for base in self.component_paths("commands", "commands"):
            files = [base] if base.is_file() else sorted(base.rglob("*.md"))
            for f in files:
                rel = f.name if base.is_file() else f.relative_to(base).as_posix()
                raw, fm, body = split_fm(f.read_text(encoding="utf-8"))
                out = {}
                if fm.get("description"):
                    out["description"] = str(fm["description"])
                model = str(fm.get("model", "")).strip()
                if model and "/" in model:
                    out["model"] = model
                elif model:
                    self.warn(f"Comando `{rel}`: modelo `{model}` eliminado (usa `proveedor/modelo` si quieres fijarlo)")
                args = fm.get("arguments")
                if args:
                    names = args if isinstance(args, list) else re.split(r"[,\s]+", str(args).strip())
                    for idx, an in enumerate([a for a in names if a], 1):
                        body = re.sub(rf"\${re.escape(str(an))}(?![A-Za-z0-9_])", f"${idx}", body)
                    self.warn(f"Comando `{rel}`: argumentos con nombre {names} pasados a $1, $2... (el ultimo recoge el resto)")
                if "allowed-tools" in fm:
                    self.warn(f"Comando `{rel}`: `allowed-tools` eliminado (en OpenCode lo controlan los permisos del agente)")
                if re.search(r"(?<![\w`'\"/])@[\w${}.-]*[/.][\w${}./-]+", body):
                    self.warn(f"Comando `{rel}`: usa referencias `@fichero`, que OpenCode no expande en plantillas")
                if re.search(r"\bTask tool\b|\bTask\(|subagent_type", body):
                    self.warn(f"Comando `{rel}`: menciona la herramienta Task; en OpenCode es la herramienta `subagent`")
                target = self.dest / "commands" / self.name / rel
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text(dump_fm(out) + "\n" + self.rewrite(body).lstrip("\n"), encoding="utf-8")
                self.ok(f"Comando `{rel}` -> `/{self.name}/{rel[:-3]}`")

    def agents(self):
        for base in self.component_paths("agents", "agents"):
            files = [base] if base.is_file() else sorted(base.rglob("*.md"))
            for f in files:
                raw, fm, body = split_fm(f.read_text(encoding="utf-8"))
                name = str(fm.get("name") or f.stem)
                out = {"description": str(fm.get("description", "")).strip(), "mode": "subagent"}
                model = str(fm.get("model", "")).strip()
                if model and "/" in model:
                    out["model"] = model
                elif model and model not in MODEL_ALIASES:
                    self.warn(f"Agente `{name}`: modelo `{model}` eliminado (hereda el de la sesion)")
                color = str(fm.get("color", "")).strip().lower()
                if color:
                    out["color"] = color if color.startswith("#") else COLORS.get(color, "accent")
                if str(fm.get("maxTurns", "")).isdigit():
                    out["steps"] = int(fm["maxTurns"])
                tools = fm.get("tools")
                if tools:
                    listed = tools if isinstance(tools, list) else str(tools).split(",")
                    listed = {re.sub(r"\(.*$", "", str(t)).strip() for t in listed}
                    deny = [a for a, names in ACTIONS.items() if not (listed & names)]
                    if deny:
                        out["permissions"] = [{"action": a, "resource": "*", "effect": "deny"} for a in deny]
                for k in ("effort", "initialPrompt", "permissionMode", "hooks", "mcpServers", "skills", "disallowedTools"):
                    if k in fm:
                        self.warn(f"Agente `{name}`: campo `{k}` sin equivalente, eliminado")
                target = self.dest / "agents" / f"{name}.md"
                if target.exists():
                    self.warn(f"El agente `{name}` ya existia en destino y se ha reemplazado")
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text(dump_fm(out) + "\n" + self.rewrite(body).lstrip("\n"), encoding="utf-8")
                self.agent_names.append(name)
                self.ok(f"Agente `{name}` -> `agents/{name}.md`" + (f" (deniega: {', '.join(d['action'] for d in out.get('permissions', []))})" if out.get("permissions") else ""))

    def load_json_component(self, key, default_file):
        val = self.manifest.get(key)
        if isinstance(val, dict):
            return val
        path = self.src / (val if isinstance(val, str) else default_file)
        if path.exists():
            return json.loads(path.read_text(encoding="utf-8"))
        return None

    def mcp(self):
        cfg = self.load_json_component("mcpServers", ".mcp.json")
        if not cfg:
            return
        servers = cfg.get("mcpServers", cfg)
        out, cli = {}, []
        scope = "" if self.dest.name == ".opencode" else " --global"

        def env_ref(s):
            s = self.rewrite(str(s))
            return re.sub(r"\$\{([A-Za-z_][A-Za-z0-9_]*)\}", r"{env:\1}", s)

        for sname, s in servers.items():
            kind = s.get("type", "stdio" if "command" in s else "http")
            if kind == "stdio":
                cmd = [env_ref(s["command"])] + [env_ref(a) for a in s.get("args", [])]
                entry = {"type": "local", "command": cmd}
                if s.get("env"):
                    entry["environment"] = {k: env_ref(v) for k, v in s["env"].items()}
                if s.get("cwd"):
                    entry["cwd"] = env_ref(s["cwd"])
                envs = "".join(f" --env '{k}={v}'" for k, v in entry.get("environment", {}).items())
                cli.append(f"opencode mcp add {sname}{scope}{envs} -- " + " ".join(json.dumps(c) if " " in c else c for c in cmd))
            else:
                entry = {"type": "remote", "url": env_ref(s["url"])}
                if s.get("headers"):
                    entry["headers"] = {k: env_ref(v) for k, v in s["headers"].items()}
                if kind == "sse":
                    self.warn(f"MCP `{sname}` usa SSE; OpenCode V2 solo habla Streamable HTTP. Comprueba si el servidor ofrece una URL /mcp")
                hdrs = "".join(f" --header '{k}={v}'" for k, v in entry.get("headers", {}).items())
                cli.append(f"opencode mcp add {sname}{scope} --url '{entry['url']}'{hdrs}")
            out[sname] = entry
        snippet = {"$schema": "https://opencode.ai/config.json", "mcp": {"servers": out}}
        (self.root / "mcp.jsonc").write_text(
            "// Fusiona este bloque en tu opencode.jsonc o usa los comandos `opencode mcp add` de CONVERSION.md\n"
            + json.dumps(snippet, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        self.manual(f"Registrar {len(out)} servidor(es) MCP: ver `mcp.jsonc` o los comandos de abajo")
        for c in cli:
            self.manual(f"`{c}`")

    def hooks(self):
        hooks_file = self.load_json_component("hooks", "hooks/hooks.json")
        if not hooks_file:
            return
        hooks = hooks_file.get("hooks", hooks_file)
        for ev in hooks:
            if ev not in SUPPORTED_HOOKS:
                self.manual(f"Hook `{ev}` sin equivalente en el adaptador: revisar a mano o descartar")
        usable = {k: v for k, v in hooks.items() if k in SUPPORTED_HOOKS}
        for groups in usable.values():
            for g in groups:
                for h in g.get("hooks", []):
                    if h.get("type", "command") != "command":
                        self.manual(f"Hook de tipo `{h.get('type')}` no soportado: reescribir a mano")
                    if "command" in h:
                        h["command"] = h["command"].replace("${CLAUDE_PLUGIN_ROOT}", self.root.as_posix())
                        h["command"] = h["command"].replace("${CLAUDE_PLUGIN_DATA}", self.data.as_posix())
                        if re.match(r"\s*(bash|sh)\b", h["command"]):
                            self.warn("Hay hooks que se lanzan con `bash`/`sh`: en Windows necesitan Git Bash en el PATH")
        if "modules" in hooks_file:
            self.manual("El plugin carga modulos propios de Claude Code (`modules`): no se pueden volcar")
        if not usable:
            return
        if not TEMPLATE.exists():
            self.manual(f"Falta `{TEMPLATE.name}` junto al script: no se ha generado el adaptador de hooks")
            return
        js = TEMPLATE.read_text(encoding="utf-8")
        js = js.replace("__PLUGIN_NAME_JSON__", json.dumps(self.name)).replace("__PLUGIN_NAME__", self.name)
        js = js.replace("__PLUGIN_ROOT_JSON__", json.dumps(self.root.as_posix()))
        js = js.replace("__HOOKS_JSON__", json.dumps(usable, indent=2, ensure_ascii=False))
        target = self.dest / "plugins" / f"claude-hooks-{self.name}.js"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(js, encoding="utf-8")
        self.ok(f"Hooks {sorted(usable)} -> `plugins/{target.name}` (adaptador, API beta de V2)")

    def misc(self):
        if self.load_json_component("lspServers", ".lsp.json"):
            self.manual("Servidores LSP: OpenCode trae LSP integrado; normalmente no hace falta nada")
        for key, label in (("outputStyles", "Output styles"), ("monitors", "Monitors")):
            if self.manifest.get(key) or (self.src / key.replace("outputStyles", "output-styles")).exists():
                self.manual(f"{label}: sin equivalente directo (output style -> agente primario con ese prompt)")
        if self.manifest.get("userConfig"):
            keys = ", ".join(self.manifest["userConfig"])
            self.manual(f"`userConfig` ({keys}): los valores que pide Claude Code al instalar no existen en OpenCode")

    def write_report(self):
        lines = [f"# Conversion de `{self.name}` a OpenCode V2", "", f"Origen: `{self.src}`", f"Destino: `{self.dest}`", ""]
        for key, title in (("ok", "Convertido"), ("warn", "Avisos"), ("manual", "Pendiente / a mano")):
            items = list(dict.fromkeys(self.report[key]))
            if items:
                lines += [f"## {title}", ""] + [f"- {i}" for i in items] + [""]
        (self.root / "CONVERSION.md").write_text("\n".join(lines), encoding="utf-8")
        return "\n".join(lines)

    def run(self):
        self.copy_root()
        self.skills()
        self.commands()
        self.agents()
        self.mcp()
        self.hooks()
        self.misc()
        return self.write_report()


def main():
    ap = argparse.ArgumentParser(description="Vuelca un plugin de Claude Code a OpenCode V2")
    ap.add_argument("plugin", type=Path, help="carpeta del plugin (la que contiene .claude-plugin/)")
    ap.add_argument("--dest", type=Path, default=Path.home() / ".config" / "opencode",
                    help="destino: ~/.config/opencode (global, por defecto) o <proyecto>/.opencode")
    args = ap.parse_args()
    if not args.plugin.is_dir():
        sys.exit(f"No existe la carpeta: {args.plugin}")
    print(Converter(args.plugin, args.dest).run())


if __name__ == "__main__":
    main()
```

## Anexo B — `hooks-adapter.template.js`

Guárdalo como `hooks-adapter.template.js` junto a `claude2opencode.py`. El conversor rellena los marcadores `__…__` para cada plugin y lo deja en `plugins/claude-hooks-<plugin>.js`.

```js
// Adaptador de hooks de Claude Code -> OpenCode V2. Generado por claude2opencode.py.
// Plugin de origen: __PLUGIN_NAME__
//
// Ejecuta los scripts de hooks ORIGINALES del plugin con el mismo protocolo que
// Claude Code (JSON por stdin, exit code 2 = bloquear, hookSpecificOutput...).
// Eventos soportados: PreToolUse, PostToolUse, UserPromptSubmit, SessionStart.
// El resto (Stop, PreCompact, Notification...) se ignora.
// Depuración: define la variable de entorno CLAUDE_HOOKS_DEBUG=1 antes de abrir OpenCode.
import { spawn } from "node:child_process"

const PLUGIN = __PLUGIN_NAME_JSON__
const ROOT = __PLUGIN_ROOT_JSON__
const HOOKS = __HOOKS_JSON__
const DEBUG = !!process.env.CLAUDE_HOOKS_DEBUG
const log = (...a) => DEBUG && console.error(`[claude-hooks:${PLUGIN}]`, ...a)

// Nombres de herramienta de OpenCode -> Claude Code (los hooks filtran por estos)
const TOOL_NAMES = {
  bash: "Bash", shell: "Bash", read: "Read", write: "Write", edit: "Edit",
  multiedit: "MultiEdit", patch: "Edit", apply_patch: "Edit", glob: "Glob",
  grep: "Grep", list: "LS", ls: "LS", webfetch: "WebFetch", websearch: "WebSearch",
  task: "Task", subagent: "Task", skill: "Skill", todowrite: "TodoWrite",
  question: "AskUserQuestion",
}
const claudeTool = (name) => TOOL_NAMES[String(name).toLowerCase()] ?? String(name)

// filePath -> file_path, oldString -> old_string... (Claude Code usa snake_case)
const snake = (obj) =>
  obj && typeof obj === "object" && !Array.isArray(obj)
    ? Object.fromEntries(Object.entries(obj).map(([k, v]) => [k.replace(/[A-Z]/g, (c) => "_" + c.toLowerCase()), v]))
    : obj

const globRe = (p) =>
  new RegExp("^" + p.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$", "s")

// Campo "if" de Claude Code, p. ej. "Bash(git push *)"
function passesIf(rule, tool, input) {
  if (!rule) return true
  const m = /^([\w-]+)(?:\((.*)\))?$/s.exec(String(rule).trim())
  if (!m) return true
  if (m[1] !== tool) return false
  if (m[2] === undefined) return true
  const target = input?.command ?? input?.file_path ?? input?.path ?? input?.url ?? ""
  return globRe(m[2]).test(String(target))
}

function matches(group, tool) {
  const mt = group.matcher
  if (!mt || mt === "*" || tool === undefined) return true
  try {
    return new RegExp("^(?:" + mt + ")$").test(tool)
  } catch {
    return mt === tool
  }
}

function run(command, payload, timeoutSec) {
  return new Promise((resolve) => {
    let stdout = ""
    let stderr = ""
    const child = spawn(command, {
      shell: true,
      cwd: payload.cwd,
      env: { ...process.env, CLAUDE_PLUGIN_ROOT: ROOT, CLAUDE_PROJECT_DIR: payload.cwd },
    })
    const timer = setTimeout(() => child.kill(), (timeoutSec ?? 60) * 1000)
    child.stdout.on("data", (d) => (stdout += d))
    child.stderr.on("data", (d) => (stderr += d))
    child.on("error", (e) => {
      clearTimeout(timer)
      resolve({ code: -1, stdout, stderr: String(e) })
    })
    child.on("close", (code) => {
      clearTimeout(timer)
      resolve({ code, stdout, stderr })
    })
    child.stdin.on("error", () => {})
    child.stdin.end(JSON.stringify(payload))
  })
}

// Ejecuta los hooks de un evento. Devuelve { block, reason, context[] }
async function fire(event, payload, tool, input) {
  const out = { block: false, reason: "", context: [] }
  for (const group of HOOKS[event] ?? []) {
    if (!matches(group, tool)) continue
    for (const h of group.hooks ?? []) {
      if (h.type && h.type !== "command") continue
      if (!passesIf(h.if, tool, input)) continue
      const pending = run(h.command, payload, h.timeout)
      if (h.async || h.asyncRewake) continue // en segundo plano, sin esperar resultado
      const r = await pending
      log(event, tool ?? "", "-> exit", r.code, r.stderr.trim().slice(0, 200))
      if (r.code === 2) {
        out.block = true
        out.reason += r.stderr.trim() + "\n"
        continue
      }
      if (r.code !== 0) continue
      let json
      try {
        json = JSON.parse(r.stdout)
      } catch {}
      if (json && typeof json === "object") {
        const hs = json.hookSpecificOutput ?? {}
        if (json.decision === "block" || hs.permissionDecision === "deny") {
          out.block = true
          out.reason += (json.reason ?? hs.permissionDecisionReason ?? "") + "\n"
        }
        if (hs.additionalContext) out.context.push(String(hs.additionalContext))
      } else if (r.stdout.trim() && (event === "SessionStart" || event === "UserPromptSubmit")) {
        out.context.push(r.stdout.trim())
      }
    }
  }
  return out
}

export default {
  id: "claude-hooks." + PLUGIN,
  setup: async (ctx) => {
    const cwd = () => ctx.location?.directory ?? process.cwd()
    const base = (sessionID, name) => ({ session_id: sessionID, cwd: cwd(), hook_event_name: name, transcript_path: "" })
    const marker = `<hook-context plugin="${PLUGIN}">`
    const sessionStart = new Map()

    const hook = async (domain, name, cb) => {
      try {
        await domain.hook(name, cb)
        log("hook registrado:", name)
        return true
      } catch (e) {
        log("hook no disponible:", name, String(e))
        return false
      }
    }

    if (HOOKS.PreToolUse)
      await hook(ctx.tool, "execute.before", async (e) => {
        const tool = claudeTool(e.tool)
        const input = snake(e.input)
        const r = await fire("PreToolUse", { ...base(e.sessionID, "PreToolUse"), tool_name: tool, tool_input: input }, tool, input)
        if (r.block) throw new Error(`[${PLUGIN}] ${r.reason.trim() || "Acción bloqueada por un hook"}`)
      })

    if (HOOKS.PostToolUse)
      await hook(ctx.tool, "execute.after", async (e) => {
        if (e.status && e.status !== "completed") return
        const tool = claudeTool(e.tool)
        const input = snake(e.input)
        const r = await fire(
          "PostToolUse",
          { ...base(e.sessionID, "PostToolUse"), tool_name: tool, tool_input: input, tool_response: e.result ?? e.output },
          tool,
          input,
        )
        const note = [r.reason, ...r.context].map((s) => s.trim()).filter(Boolean).join("\n")
        if (!note) return
        const text = `\n\n${marker}\n${note}\n</hook-context>`
        if (e.result && typeof e.result === "object") {
          const c = e.result.content
          e.result = { ...e.result, content: Array.isArray(c) ? [...c, { type: "text", text }] : (c ?? "") + text }
        } else if (typeof e.output === "string") {
          e.output += text
        }
      })

    if (HOOKS.UserPromptSubmit)
      await hook(ctx.session, "prompt", async (e) => {
        if (!e.prompt || typeof e.prompt.text !== "string") return
        const r = await fire("UserPromptSubmit", { ...base(e.sessionID, "UserPromptSubmit"), prompt: e.prompt.text })
        if (r.block) throw new Error(`[${PLUGIN}] ${r.reason.trim() || "Mensaje bloqueado por un hook"}`)
        if (r.context.length) e.prompt.text += `\n\n${marker}\n${r.context.join("\n\n")}\n</hook-context>`
      })

    if (HOOKS.SessionStart) {
      // El nombre del hook de contexto cambia entre versiones de V2 ("context" o "request")
      const inject = async (e) => {
        if (!Array.isArray(e.system)) return
        if (e.system.some((p) => typeof p?.text === "string" && p.text.startsWith(marker))) return
        if (!sessionStart.has(e.sessionID)) {
          const r = await fire("SessionStart", { ...base(e.sessionID, "SessionStart"), source: "startup" })
          sessionStart.set(e.sessionID, r.context.join("\n\n"))
        }
        const text = sessionStart.get(e.sessionID)
        if (text) e.system.push({ type: "text", text: `${marker}\n${text}\n</hook-context>` })
      }
      await hook(ctx.session, "context", inject)
      await hook(ctx.session, "request", inject)
    }

    const unsupported = Object.keys(HOOKS).filter(
      (k) => !["PreToolUse", "PostToolUse", "UserPromptSubmit", "SessionStart"].includes(k),
    )
    if (unsupported.length) log("eventos sin equivalente (ignorados):", unsupported.join(", "))
  },
}
```

## Antes de abrir el pull request

- [x] Los comandos se han probado y indican la versión.
- [x] Las afirmaciones enlazan a una fuente primaria.
- [x] No hay claves, tokens ni datos personales.
- [ ] Solo he modificado este fichero. *(La Issue cubre los seis apartados del tema 8.)*

---

← [Qué es y para qué sirve](01-que-es.md) · [Índice del tema](README.md) · [Configuración](03-configuracion.md) →
