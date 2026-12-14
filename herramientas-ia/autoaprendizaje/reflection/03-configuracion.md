# Reflection: configuración

## Contenido

Hay dos sitios donde se configura una reflection: en un **script propio** (como el ejemplo de esta sección) y en las **instrucciones de un agente de programación**.

### En el ejemplo `reflection_loop.py`

| Qué | Dónde | Valor por defecto |
|---|---|---|
| Clave de OpenRouter | Variable de entorno `OPENROUTER_API_KEY` | Ninguno: sin ella solo funciona `--demo` |
| Modelo | Variable de entorno `MODELO` | `openrouter/free`, el enrutador de modelos gratuitos |
| Máximo de vueltas | Constante `MAX_ITERACIONES` | `3` |
| Fichero de memoria | Constante `MEMORIA` | `reflexiones.md`, en la carpeta desde la que se ejecuta |
| Tarea | Constante `TAREA` | La función `letra_dni` |
| Verificación | Constante `TESTS` | Cuatro tests de `unittest` |
| *Prompt* del crítico | Función `criticar()` | «Eres un crítico de código exigente…» |

Configuración mínima para usarlo con un modelo real:

```bash
export OPENROUTER_API_KEY="TU_CLAVE"
export MODELO="openrouter/free"
python reflection_loop.py
```

`openrouter/free` elige en cada petición uno de los modelos gratuitos disponibles ([OpenRouter](https://openrouter.ai/docs/guides/routing/routers/free-router.md)). Es cómodo, pero **para medir conviene fijar un modelo** (los que terminan en `:free`): si cada vuelta la responde un modelo distinto, no se sabe si un fallo es del *prompt* o del modelo.

> **Sin claves en el código ni en los ejemplos.** La clave va en una variable de entorno o en un fichero `.env` que no se sube al repositorio.

### Qué ajustar en cualquier reflection

| Ajuste | Recomendación |
|---|---|
| **Verificación** | Lo primero que hay que tener: tests, compilador, capturas, una búsqueda o un esquema que validar. |
| **Crítica** | Concreta, numerada y con propuesta de solución. Pásale la evidencia (la salida de los tests), no solo el código. |
| **Separación** | El crítico, en otro contexto o con otro modelo, para que no se dé la razón a sí mismo ([Panickssery et al., 2024](https://arxiv.org/abs/2404.13076)). |
| **Máximo de vueltas** | Empezar con 3. Las mejoras son decrecientes ([Madaan et al., 2023](https://arxiv.org/abs/2303.17651)). |
| **Mejor versión** | Guardar la mejor, no solo la última: a veces una versión intermedia es mejor ([Rajasekaran, 2026](https://www.anthropic.com/research/harness-design-long-running-apps)). |

### *Prompt* de crítico para usar a mano

```text
Actúa como revisor exigente. Revisa el siguiente [código / texto] para la tarea: [tarea].

Evalúa estos criterios del 1 al 5 y justifica cada nota:
1. Corrección: ¿hace lo que se pide? ¿Hay errores?
2. Casos límite: ¿qué entradas lo rompen?
3. Claridad: ¿se entiende sin explicaciones?

Después, lista los problemas en orden de gravedad: dónde está, por qué es un problema
y cómo arreglarlo. No reescribas el [código / texto]. Si algo está bien, dilo; no inventes problemas.
```

Y para corregir, en la conversación original:

```text
Un revisor ha encontrado estos problemas en tu versión:
[pegar la crítica]

Corrige solo lo que sea un problema real. Si no estás de acuerdo con algún punto,
explica por qué. Devuelve la versión completa corregida.
```

La última frase deja al generador **rechazar críticas erróneas** en vez de obedecer a ciegas.

### En un agente de programación (`AGENTS.md` o `CLAUDE.md`)

Los agentes como Claude Code u OpenCode leen un fichero de instrucciones del proyecto. Estas reglas convierten su forma de trabajar en una reflection con verificación y memoria:

```markdown
## Verificación (obligatorio)
- Antes de dar una tarea por terminada, ejecuta `mvn test` y comprueba que no falla ningún test.
- Si tocas la interfaz, haz una captura y compárala con el diseño de `docs/diseno/`.
- No modifiques los tests para que pasen. Si un test parece incorrecto, avísame.

## Revisión
- Para cambios grandes, pide a un subagente revisor que lea el diff sin ver
  esta conversación y que liste problemas concretos con fichero y línea.

## Lecciones aprendidas
- Cuando un error te cueste más de un intento, añade una línea a `docs/lecciones.md`
  con la causa y cómo evitarlo. Léelo al empezar cada sesión.
```

La guía de buenas prácticas de Claude Code recomienda justo esto: darle al agente un objetivo contra el que iterar (tests, un diseño, un resultado esperado) y que un agente escriba y otro revise ([Cherny, 2025](https://www.anthropic.com/research/claude-code-best-practices)).

## Antes de abrir el pull request

- [x] Los comandos se han probado y indican la versión.
- [x] Las afirmaciones enlazan a una fuente primaria.
- [x] No hay claves, tokens ni datos personales.
- [x] Solo he modificado los ficheros de la sección de Reflection.
