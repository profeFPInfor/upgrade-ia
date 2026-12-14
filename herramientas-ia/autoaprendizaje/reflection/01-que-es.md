# Reflection: qué es y para qué sirve

## Contenido

### Qué es

La *reflection* (reflexión) es un patrón de diseño de agentes de IA en el que el modelo **no da por buena su primera respuesta**: la genera, la revisa (o la revisa otro modelo), detecta fallos y la corrige. El ciclo se repite hasta cumplir unos criterios o hasta llegar a un número máximo de vueltas.

Andrew Ng la presentó en 2024 como uno de los **cuatro patrones agénticos**, junto con el uso de herramientas, la planificación y la colaboración entre varios agentes ([Ng, 2024a](https://www.deeplearning.ai/the-batch/how-agents-can-improve-llm-performance/)). La describe como automatizar lo que hacemos a mano cuando le decimos a un chat «esto está mal, mejóralo» ([Ng, 2024b](https://www.deeplearning.ai/the-batch/agentic-design-patterns-part-2-reflection/)).

```mermaid
flowchart LR
    A[Tarea] --> B[Generar]
    B --> C{Verificar<br/>tests, rúbrica, capturas}
    C -- Cumple --> F[Entregar]
    C -- No cumple --> D[Criticar<br/>qué falla y por qué]
    D --> E[Corregir]
    E --> C
    C -- Límite de vueltas --> G[Revisión humana]
```

### Las piezas del bucle

| Pieza | Función |
|---|---|
| **Generador** | Produce la primera versión y las correcciones. |
| **Verificador** | Comprueba de forma objetiva si el resultado cumple: tests, compilador, capturas, búsquedas, validación de un esquema. Es la pieza que más valor aporta. |
| **Crítico** | Explica qué falla y cómo arreglarlo. La crítica concreta funciona mejor que la genérica ([Madaan et al., 2023](https://arxiv.org/abs/2303.17651)). |
| **Criterio de parada** | «Cumple los criterios» o «se ha llegado al máximo de vueltas». |
| **Memoria** (opcional) | Guarda las lecciones de cada fallo para los siguientes intentos. |

### Variantes

| Variante | Quién critica | Idea clave |
|---|---|---|
| Autorreflexión (Self-Refine) | El mismo modelo | Generar, criticarse y corregir con el mismo LLM ([Madaan et al., 2023](https://arxiv.org/abs/2303.17651)). |
| Reflexión con herramientas (CRITIC, Self-Debugging) | El modelo, apoyado en herramientas | La crítica se basa en tests, ejecución o búsquedas ([Gou et al., 2024](https://arxiv.org/abs/2305.11738); [Chen et al., 2024](https://arxiv.org/abs/2304.05128)). |
| Generador + evaluador | Otro agente u otro modelo | Separar quien hace de quien juzga. Anthropic lo llama *evaluator-optimizer* ([Schluntz y Zhang, 2024](https://www.anthropic.com/research/building-effective-agents)). |
| Reflexion (con memoria) | El mismo modelo | Cada fallo se resume en texto y se relee en el siguiente intento: «aprendizaje por refuerzo verbal», sin reentrenar el modelo ([Shinn et al., 2023](https://arxiv.org/abs/2303.11366)). |

La última variante es la que conecta con el **autoaprendizaje** del tema 6: el agente mejora sin cambiar sus pesos, solo acumulando lecciones escritas.

### Para qué sirve

- **Código que se puede probar.** Es el caso ideal: los tests dicen exactamente qué falla. Reflexion llegó al 91 % en HumanEval frente al 80 % de GPT-4 respondiendo directamente ([Shinn et al., 2023](https://arxiv.org/abs/2303.11366)).
- **Interfaces**, comparando con capturas de pantalla.
- **Documentación con datos y fuentes**, si el crítico comprueba los datos con búsquedas.
- **Textos con criterios claros** (estilo, traducción), con una rúbrica.

### Para qué no sirve

- **Para corregir sin nada con qué comparar.** Sin verificación externa, la autocorrección en tareas de razonamiento no mejora y a veces empeora ([Huang et al., 2024](https://arxiv.org/abs/2310.01798)).
- **Para preguntas simples** o datos que el modelo ya sabe: solo añade coste y espera.
- **Para tareas en las que no se sabe qué es «bueno»**: sin criterios, el crítico da vueltas sin rumbo.

> **Regla práctica:** una reflection vale lo que vale su verificación. Si la crítica no se apoya en algo comprobable, el bucle puede girar sin mejorar nada.

### Quién la crea y cómo se usa

No es un producto ni tiene fabricante: es un **patrón**, descrito en artículos de investigación ([Self-Refine](https://arxiv.org/abs/2303.17651), [Reflexion](https://arxiv.org/abs/2303.11366)). Se aplica:

- **A mano**, en cualquier chat, con dos o tres mensajes (ver [Uso en el proceso](04-uso-en-el-proceso.md)).
- **Con agentes de programación** (Claude Code, OpenCode, Antigravity), que ya trabajan en bucle cuando tienen tests o capturas contra los que iterar.
- **Programándola**, como en el [ejemplo de esta sección](ejemplo/reflection_loop.py), o con librerías como [`langgraph-reflection`](https://pypi.org/project/langgraph-reflection/).

### No confundir con

| Término | Qué es |
|---|---|
| *Reflection* de Java (`java.lang.reflect`) | API para inspeccionar clases y métodos en tiempo de ejecución. Solo comparte el nombre. |
| *Chain of thought* | El modelo razona **antes** de responder. La reflection actúa **después**, sobre una respuesta ya hecha. Se pueden combinar. |
| Reflection 70B | Modelo de 2024 cuyos resultados no se pudieron reproducir. Ver [Límites](05-limites-y-alternativas.md). |

## Antes de abrir el pull request

- [x] Los comandos se han probado y indican la versión.
- [x] Las afirmaciones enlazan a una fuente primaria.
- [x] No hay claves, tokens ni datos personales.
- [x] Solo he modificado los ficheros de la sección de Reflection.
