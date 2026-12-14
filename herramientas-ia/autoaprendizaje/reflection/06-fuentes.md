# Reflection: fuentes oficiales

## Contenido

La reflection no tiene fabricante ni documentación oficial: es un patrón descrito en artículos de investigación. Las fuentes primarias son esos artículos y las guías técnicas de quienes la usan.

### Artículos de investigación

| Fuente | Qué contiene | Consulta |
|---|---|---|
| Shinn et al. (2023). [*Reflexion: Language Agents with Verbal Reinforcement Learning*](https://arxiv.org/abs/2303.11366). NeurIPS 2023. | La variante con memoria: el agente resume cada fallo en texto y lo relee. 91 % en HumanEval. | 28/10/2026 |
| Madaan et al. (2023). [*Self-Refine: Iterative Refinement with Self-Feedback*](https://arxiv.org/abs/2303.17651). NeurIPS 2023. | Un solo modelo genera, critica y corrige. Resultados en 7 tareas y sus límites en matemáticas. | 28/10/2026 |
| Gou et al. (2024). [*CRITIC: Large Language Models Can Self-Correct with Tool-Interactive Critiquing*](https://arxiv.org/abs/2305.11738). ICLR 2024. | Autocorrección apoyada en herramientas externas (buscador, intérprete). | 28/10/2026 |
| Chen et al. (2024). [*Teaching Large Language Models to Self-Debug*](https://arxiv.org/abs/2304.05128). ICLR 2024. | Depuración con tests unitarios y explicando el propio código. | 28/10/2026 |
| Huang et al. (2024). [*Large Language Models Cannot Self-Correct Reasoning Yet*](https://arxiv.org/abs/2310.01798). ICLR 2024. | Sin ayuda externa, la autocorrección en razonamiento no mejora y a veces empeora. | 28/10/2026 |
| Tyen et al. (2023). [*LLMs cannot find reasoning errors, but can correct them!*](https://arxiv.org/abs/2311.08516) | Encontrar el error es más difícil que corregirlo. | 28/10/2026 |
| Panickssery, Bowman y Feng (2024). [*LLM Evaluators Recognize and Favor Their Own Generations*](https://arxiv.org/abs/2404.13076). NeurIPS 2024. | El sesgo de autopreferencia de los modelos evaluadores. | 28/10/2026 |
| DeepSeek-AI (2025). [*DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning*](https://arxiv.org/abs/2501.12948). | La autorreflexión aparece sola al entrenar con aprendizaje por refuerzo. | 28/10/2026 |
| Pan et al. (2024). [*Automatically Correcting Large Language Models*](https://aclanthology.org/2024.tacl-1.27). TACL. | Revisión general de las estrategias de autocorrección. | 28/10/2026 |

### Guías técnicas

| Fuente | Qué contiene | Consulta |
|---|---|---|
| Ng (2024a). [*Agentic Design Patterns Part 1*](https://www.deeplearning.ai/the-batch/how-agents-can-improve-llm-performance/). The Batch, 20/03/2024. | Los cuatro patrones agénticos y los datos de HumanEval (48,1 %, 67 % y 95,1 %). | 28/10/2026 |
| Ng (2024b). [*Agentic Design Patterns Part 2: Reflection*](https://www.deeplearning.ai/the-batch/agentic-design-patterns-part-2-reflection/). The Batch, 27/03/2024. | Explicación del patrón con un ejemplo de código y la versión con dos agentes. | 28/10/2026 |
| Schluntz y Zhang (2024). [*Building effective agents*](https://www.anthropic.com/research/building-effective-agents). Anthropic. | El patrón *evaluator-optimizer*, cuándo usarlo y el consejo de empezar por lo más simple. | 28/10/2026 |
| Cherny (2025). [*Claude Code: Best practices for agentic coding*](https://www.anthropic.com/research/claude-code-best-practices). Anthropic. | Iterar contra tests y capturas, y separar quien escribe de quien revisa. | 28/10/2026 |
| Rajasekaran (2026). [*Harness design for long-running application development*](https://www.anthropic.com/research/harness-design-long-running-apps). Anthropic. | Experimento con generador y evaluador: por qué separar papeles, costes y ajuste del evaluador. | 28/10/2026 |
| OpenRouter. [*Limits*](https://openrouter.ai/docs/api/reference/limits). | Límites de los modelos gratuitos y cómo tratar el error 429. | 10/12/2026 |
| OpenRouter. [*Free Models Router*](https://openrouter.ai/docs/guides/routing/routers/free-router.md). | El enrutador `openrouter/free`, que usa el ejemplo por defecto. | 28/10/2026 |
| LangChain. [`langgraph-reflection`](https://pypi.org/project/langgraph-reflection/). PyPI. | Librería con un bucle de agente principal y crítico. | 28/10/2026 |

### Fuentes secundarias

| Fuente | Qué contiene | Consulta |
|---|---|---|
| IBM (2024). [*IBM experts break down LLM benchmarks and best practices*](https://www.ibm.com/blog/llm-benchmarking-debate/). | El caso Reflection 70B y los resultados que no se reprodujeron. **No es una fuente primaria.** | 28/10/2026 |

### Lo que he probado yo

- [`ejemplo/reflection_loop.py`](ejemplo/reflection_loop.py): bucle de generar, verificar con tests, criticar y corregir, con memoria. Probado en Windows (28/10/2026) y en Linux con Python 3.13.18 (10/12/2026). Ver [Instalación](02-instalacion.md).
- Revisión cruzada entre dos modelos en la documentación del auditor de UI, y un clasificador con reflection probado con 20 productos reales y OpenRouter (29/10/2026). Ver [Uso en el proceso](04-uso-en-el-proceso.md).

## Antes de abrir el pull request

- [x] Los comandos se han probado y indican la versión.
- [x] Las afirmaciones enlazan a una fuente primaria.
- [x] No hay claves, tokens ni datos personales.
- [x] Solo he modificado los ficheros de la sección de Reflection.
