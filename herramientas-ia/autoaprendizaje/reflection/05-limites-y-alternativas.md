# Reflection: límites, costes y alternativas

## Contenido

### Costes y cuotas

La reflection no tiene precio propio: cuesta lo que cuesten las llamadas al modelo. **Cada vuelta es una llamada más** (generar y criticar), así que un bucle de 3 vueltas puede multiplicar el coste y el tiempo de una respuesta normal.

Con los modelos gratuitos de OpenRouter (identificador terminado en `:free`), los límites son, según su documentación, consultada el 10/12/2026 ([OpenRouter, *Limits*](https://openrouter.ai/docs/api/reference/limits)):

| Cuenta | Peticiones por minuto | Peticiones por día |
|---|---|---|
| Menos de 10 créditos comprados | 20 | 50 |
| 10 créditos o más comprados | 20 | 1.000 |

El límite diario cuenta **todas las peticiones a modelos `:free` de la cuenta**, así que cambiar de un modelo gratuito a otro no da más peticiones al día. Con 50 peticiones diarias y hasta 6 llamadas por producto (3 vueltas de generar y criticar), solo caben unos 8 productos al día en el peor caso.

En mi prueba con el clasificador de TCG Radar ([Uso en el proceso](04-uso-en-el-proceso.md), ejemplo 2) cada producto tardó **unos 48 segundos** con el modelo gratuito. Para unos 1.300 productos dudosos serían unas 17 horas: para producción haría falta un modelo de pago rápido o lotes pequeños.

Cuando se supera un límite, la API devuelve el error **429**. La documentación recomienda reintentar con esperas crecientes y respetar la cabecera `Retry-After` ([OpenRouter, *Limits*](https://openrouter.ai/docs/api/reference/limits)).

### Qué no hace bien

| Límite | Detalle |
|---|---|
| **Sin verificación externa no se corrige** | En tareas de razonamiento, los modelos no conseguían corregirse solos y a veces empeoraban ([Huang et al., 2024](https://arxiv.org/abs/2310.01798)). En matemáticas, Self-Refine casi no mejoró: el modelo daba casi siempre su solución por buena ([Madaan et al., 2023](https://arxiv.org/abs/2303.17651)). |
| **Se da la razón a sí mismo** | Los LLM que evalúan puntúan mejor sus propios textos que los de otros, aunque las personas los vean igual de buenos ([Panickssery et al., 2024](https://arxiv.org/abs/2404.13076)). |
| **Le cuesta encontrar el error** | Los modelos encuentran mal sus errores de razonamiento, pero los corrigen bien si se les dice dónde están ([Tyen et al., 2023](https://arxiv.org/abs/2311.08516)). Por eso funcionan tan bien los tests. |
| **El evaluador también falla** | En un experimento de Anthropic, el agente revisor detectaba fallos reales y luego se convencía de que no eran importantes. Hizo falta ajustarlo varias veces ([Rajasekaran, 2026](https://www.anthropic.com/research/harness-design-long-running-apps)). Me pasó lo mismo con mi validador: era demasiado blando. |
| **Coste y tiempo** | En ese mismo experimento, la versión con generador y evaluador tardó unas 6 horas y costó unos 200 dólares, frente a 20 minutos y 9 dólares de un solo agente; la versión simple, eso sí, no funcionaba ([Rajasekaran, 2026](https://www.anthropic.com/research/harness-design-long-running-apps)). |
| **Sobreajuste a los tests** | El código puede pasar los tests sin resolver el problema real. |
| **Bucles sin fin** | Si el crítico nunca queda satisfecho, el bucle no termina. Siempre hace falta un límite de vueltas. |
| **Cifras sin reproducir** | En 2024 se presentó Reflection 70B, un modelo que prometía superar a los mejores gracias a la «reflexión». Nadie consiguió reproducir sus resultados ([IBM, 2024](https://www.ibm.com/blog/llm-benchmarking-debate/)). |

### Cuándo usarla y cuándo no

| Situación | ¿Reflection? |
|---|---|
| Código con tests | Sí: es el caso ideal. |
| Interfaz a partir de un diseño | Sí, comparando capturas. |
| Documentación con datos y fuentes | Sí, si el crítico comprueba con búsquedas. |
| Lógica o matemáticas sin forma de comprobarlo | Con cuidado: puede empeorar. |
| Preguntas simples | No: solo añade coste. |
| Tareas sin criterios de calidad | No: el crítico da vueltas sin rumbo. |

Anthropic aconseja empezar por **la solución más simple** y añadir pasos como este solo cuando mejoran el resultado de forma demostrable ([Schluntz y Zhang, 2024](https://www.anthropic.com/research/building-effective-agents)).

### Alternativas

| Alternativa | En qué se diferencia | Cuándo elegirla |
|---|---|---|
| **Una sola pasada + tests** | Sin crítico de IA: se genera, se pasan los tests y, si fallan, se corrige a mano. Más barato y más predecible. | Cuando los fallos son pocos o la tarea es sencilla. |
| **Reglas deterministas primero** | Código normal resuelve los casos claros gratis y solo los dudosos van a la IA. En mi clasificador, las reglas dejaron para la IA solo el 12 % de los productos. | Cuando los datos siguen patrones (títulos, formatos, horarios). |
| **Revisión humana** (por parejas o en el pull request) | Una persona revisa con criterio y contexto que el modelo no tiene, pero es más lenta. | Decisiones importantes y cambios difíciles de deshacer. |
| **Modelos de razonamiento** | Revisan su respuesta por dentro antes de contestar (en DeepSeek-R1 este comportamiento apareció solo durante el entrenamiento, [DeepSeek-AI, 2025](https://arxiv.org/abs/2501.12948)). No pueden ejecutar tus tests si no les das la herramienta. | Problemas de razonamiento, combinados con verificación externa. |
| **Frameworks** como [`langgraph-reflection`](https://pypi.org/project/langgraph-reflection/) | Dan el bucle de agente principal y crítico ya hecho, pero ocultan lo que pasa por debajo. | Proyectos grandes que ya usan LangGraph. Para aprender, mejor llamar directamente a la API. |

## Antes de abrir el pull request

- [x] Los comandos se han probado y indican la versión.
- [x] Las afirmaciones enlazan a una fuente primaria.
- [x] No hay claves, tokens ni datos personales.
- [x] Solo he modificado los ficheros de la sección de Reflection.
