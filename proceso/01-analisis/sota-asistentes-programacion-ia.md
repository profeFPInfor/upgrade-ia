# Estado del arte: asistentes de programación con IA

> Análisis de la fase [01. Análisis y estado del arte](README.md). Datos consultados en las páginas oficiales el **13 de diciembre de 2026**. Los precios, cuotas y modelos de estas herramientas cambian cada pocas semanas: antes de decidir nada, comprueba la fuente enlazada.

## El problema

En el taller de DAM2 trabajamos con un **asistente de programación con IA**: un agente que lee el proyecto, propone cambios, ejecuta comandos y ayuda en todas las fases del [proceso](../README.md). Hay muchos y cada mes aparece uno nuevo, así que la pregunta es:

**¿Qué asistente conviene usar en clase y en casa para desarrollar software multiplataforma?**

El contexto que condiciona la respuesta:

- **Usuarios:** alumnado de 2º de DAM, con equipos Windows en el aula y sus propios equipos en casa.
- **Presupuesto:** cero. Lo que no sea gratuito para estudiantes queda fuera del uso general.
- **Datos:** trabajamos en repositorios públicos y a veces con datos de práctica; hay que saber qué hace cada herramienta con el código y los prompts.
- **Forma de trabajo:** Git y GitHub, con Issues y pull requests, como se explica en [Cómo trabajamos](../../docs/trabajoColaborativo/09-como-trabajamos.md).

## Alternativas estudiadas

| Herramienta | Quién la hace | Cómo se usa |
|-------------|---------------|-------------|
| [OpenCode](../../herramientas-ia/opencode/README.md) | Anomaly (proyecto de código abierto) | Terminal, aplicación de escritorio (beta) y web |
| Claude Code | Anthropic | Terminal, extensiones para VS Code y JetBrains, escritorio y web |
| GitHub Copilot | GitHub | Extensión para IDE (VS Code, Visual Studio, JetBrains, Eclipse, Xcode), CLI y agente en la nube que abre pull requests |
| [Google Antigravity](../../herramientas-ia/antigravity/README.md) | Google | IDE propio, aplicación para gestionar agentes, CLI (`agy`) y extensiones para otros IDE |

Se miraron también **Cursor** y **Gemini CLI**, pero se descartaron por los motivos de [este apartado](#alternativas-descartadas).

## Criterios de comparación

Cada criterio responde a una condición del contexto. El peso indica cuánto importa en clase (de 1 a 3).

| Criterio | Qué se mira | Peso |
|----------|-------------|------|
| Coste para el alumnado | Si se puede usar gratis o con una oferta para estudiantes | 3 |
| Privacidad controlable | Si se puede evitar que el código y los prompts se usen para entrenar modelos, o no enviarlos fuera del equipo | 3 |
| Funciona en Windows | Instalación oficial en Windows, sin trucos | 2 |
| Libertad de modelo | Si se puede elegir proveedor y modelo, incluidos modelos locales | 2 |
| Código abierto | Si se puede leer y auditar el código de la herramienta | 1 |
| Extensibilidad estándar | Soporte de MCP y de ficheros de instrucciones como `AGENTS.md` | 1 |

## Matriz comparativa

### Datos

| | OpenCode | Claude Code | GitHub Copilot | Google Antigravity |
|---|---|---|---|---|
| **Licencia** | MIT, código abierto | No consta como código abierto | Servicio cerrado; la extensión Copilot Chat de VS Code es MIT | No consta; se rige por los términos de Google |
| **Windows** | Sí, x64 y ARM64 (CLI en zip y escritorio en `.exe`) | Sí, Windows 10 1809 o posterior, instalación nativa sin permisos de administrador | Sí, a través de los IDE compatibles | Sí, Windows 10 y 11, x64 y ARM64 |
| **Modelos** | Más de 200 proveedores, incluidos modelos locales (Ollama, LM Studio) y modelos gratuitos sin cuenta | Modelos Claude, directamente o a través de Amazon Bedrock, Google Cloud o Microsoft Foundry | Varios fabricantes (Anthropic, OpenAI, Google, xAI…); en los planes Free y Student, solo selección automática | Familia Gemini 4 y, como modelos de terceros, Claude Sonnet 5.5 y Opus 5.5 |
| **Coste** | Herramienta gratuita; opcional OpenCode Go, 10 $/mes | No está en el plan gratuito de Claude; desde Pro, 17 $/mes en pago anual o 20 $/mes en pago mensual | Free (2000 completados al mes); **plan Student gratuito** para estudiantes verificados; Pro, 10 $/mes | Plan individual de 0 $ con cuota semanal; planes de pago a través de Google One |
| **Entrenamiento con tus datos** | Depende del proveedor que elijas; con un modelo local el código no sale del equipo | En planes personales, lo decide el usuario; si lo permite, los datos se guardan 5 años, y si no, 30 días | En Free, Pro y Pro+ GitHub puede usar prompts y código para entrenar; se puede desactivar en la configuración | Sin declaración explícita; la FAQ remite a los términos y permite desactivar la recogida de datos en *Settings* |
| **MCP** | Sí | Sí | Sí, en todos los planes | Sí |
| **Instrucciones del proyecto** | `AGENTS.md` (y `CLAUDE.md` como alternativa) | `CLAUDE.md` (y `AGENTS.md` como alternativa) | Instrucciones personalizadas | `AGENTS.md`, `GEMINI.md` o `.agents/rules/` |
| **Versión consultada** | v2.5.1 (9 dic 2026) | No consta | No aplica (servicio) | No consta |

### Valoración

Cada herramienta recibe de 0 a 2 puntos por criterio (0 = no lo cumple, 1 = en parte, 2 = sí), y se multiplican por el peso. El máximo es 24.

| Criterio (peso) | OpenCode | Claude Code | GitHub Copilot | Google Antigravity |
|---|---|---|---|---|
| Coste (3) | 2 | 0 | 2 | 2 |
| Privacidad (3) | 2 | 1 | 1 | 1 |
| Windows (2) | 2 | 2 | 2 | 2 |
| Libertad de modelo (2) | 2 | 1 | 1 | 1 |
| Código abierto (1) | 2 | 0 | 1 | 0 |
| Extensibilidad (1) | 2 | 2 | 1 | 2 |
| **Total** | **24** | **11** | **17** | **17** |

Por qué cada nota que no es evidente:

- **Privacidad de Claude Code, Copilot y Antigravity (1):** las tres permiten limitar el uso de los datos, pero el código siempre sale del equipo hacia el proveedor. Solo OpenCode con un modelo local evita enviarlo.
- **Libertad de modelo de Copilot (1):** hay muchos modelos, pero en los planes Free y Student no se elige: la selección es automática.
- **Código abierto de Copilot (1):** la extensión de chat de VS Code es MIT, pero el servicio que responde no lo es.
- **Extensibilidad de Copilot (1):** tiene MCP e instrucciones personalizadas, pero la documentación consultada no menciona `AGENTS.md`.

> **Qué no mide esta matriz.** No compara **la calidad del código** que genera cada herramienta: eso depende sobre todo del modelo que hay detrás, y no se ha hecho ninguna prueba práctica. Los criterios reflejan las prioridades de la clase (gratis, privacidad, Windows); con otras prioridades, el resultado cambiaría. Por ejemplo, Claude Code saca mala nota solo por el coste y la licencia.

```mermaid
flowchart TB
    A{"¿Hay presupuesto<br>para un plan de pago?"} -->|No| B{"¿El código o los datos<br>no deben salir del equipo?"}
    A -->|Sí| C["Cualquiera de las cuatro:<br>decide la calidad del modelo"]
    B -->|Sí| D["OpenCode con un<br>modelo local"]
    B -->|No| E["OpenCode con modelo gratuito,<br>Copilot Student o Antigravity"]
```

## Alternativas descartadas

- **Cursor:** al consultarlo, las páginas de precios y de documentación de `cursor.com` redirigen de forma permanente a `grok.com`, y el resto de la web avisa de que *Cursor is now Grok Build*. Con los precios y los modelos sin poder verificarse, no se puede valorar con rigor. Lo que sí consta: funciona en Windows, macOS y Linux, y su [política de privacidad](https://cursor.com/privacy) dice que no entrena con las entradas del usuario salvo acuerdo explícito.
- **Gemini CLI:** es de código abierto (Apache 2.0), pero su [README](https://github.com/google-gemini/gemini-cli) indica que el acceso gratuito individual **pasó a Antigravity CLI el 18 de junio de 2026** y que ahora se mantiene para entornos empresariales de Google Cloud. Para un alumno, la opción gratuita de Google es Antigravity, que ya está en la matriz.

Estos dos casos son, además, la mejor prueba del riesgo principal de este análisis: el mercado cambia tan rápido que **una herramienta puede cambiar de dueño o de modelo de negocio en pocos meses**.

## Viabilidad

- **Técnica:** las cuatro funcionan en Windows y con proyectos Git. OpenCode y Claude Code se usan desde la terminal, lo que exige soltura con ella; Copilot y Antigravity se integran en un IDE.
- **Económica:** OpenCode, Copilot Student y Antigravity tienen opción gratuita. Claude Code necesita un plan de pago, así que no sirve como herramienta común de la clase.
- **Legal y protección de datos:**
  - Lo que se escribe en un asistente se envía al proveedor del modelo, salvo que el modelo sea local. **No pegues datos personales de nadie** en un prompt: el Reglamento General de Protección de Datos ([RGPD](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32016R0679)) se aplica igual.
  - En los planes gratuitos, revisa y **desactiva el uso de tus datos para entrenar** cuando la herramienta lo permita (Copilot, Claude, Antigravity).
  - El código que genera la IA se publica en este repositorio con licencia [MIT](../../LICENSE.md): quien lo sube es responsable de revisarlo.

## Riesgos y supuestos

### Supuestos

- Los equipos del aula y los personales tienen Windows 10 u 11 y permiten instalar programas en el perfil del usuario.
- El alumnado puede verificarse como estudiante en GitHub para el plan Copilot Student.
- Hay conexión a internet estable en clase.

### Riesgos

| Riesgo | Probabilidad | Impacto | Cómo se reduce |
|--------|--------------|---------|----------------|
| Cambian el precio, las cuotas o el plan gratuito de una herramienta | Alta | Medio | Fechar cada dato y revisar la fuente antes de cada curso; no depender de una sola herramienta |
| Se agota la cuota gratuita a mitad de una sesión | Media | Medio | Tener una alternativa configurada (otro proveedor en OpenCode, o Copilot) |
| La IA inventa comandos, versiones o fuentes | Alta | Alto | Verificar todo antes de documentarlo, como pide la [guía de trabajo](../../docs/README.md#reglas-de-estilo) |
| Se envían datos personales o claves al proveedor | Media | Alto | No pegarlos nunca en un prompt; usar datos inventados; modelos locales para datos sensibles |
| Un modelo local es demasiado pesado para el equipo | Media | Bajo | Usar un modelo gratuito en la nube para tareas sin datos sensibles |

## Decisión y alcance

**Decisión: seguir adelante (go)** con esta combinación:

1. **OpenCode como herramienta principal.** Es la única que cumple todos los criterios de la clase: gratuita, de código abierto, con libertad total de modelo y la opción de que el código no salga del equipo. Coincide con la herramienta [elegida para el taller](../../herramientas-ia/README.md).
2. **GitHub Copilot (plan Student) como complemento** dentro del IDE, sobre todo para quien prefiera no trabajar en la terminal. Hay que desactivar el uso de datos para entrenamiento.
3. **Google Antigravity como alternativa a vigilar:** es gratuita y potente, pero no declara con claridad qué hace con los datos.
4. **Claude Code**, solo para quien ya tenga un plan de pago; no como herramienta común.

**Alcance inicial:** instalar OpenCode en un equipo de clase y configurarlo con un proveedor gratuito. Eso se documenta en los apartados de [OpenCode](../../herramientas-ia/opencode/README.md), cada uno con su propia Issue.

## Cómo se ha hecho este análisis

- **Análisis documental, sin pruebas prácticas:** los datos salen de las páginas oficiales de cada herramienta, consultadas el 13 de diciembre de 2026. Ninguna cifra de esta página se ha medido en clase.
- **Con ayuda de IA:** se usó un asistente para buscar y resumir las páginas oficiales. Los datos sorprendentes (la redirección de Cursor, el cambio de Gemini CLI, el plan Copilot Student y la licencia de OpenCode) se comprobaron después directamente en la fuente.
- **Lo que no consta, no se afirma:** cuando la documentación oficial no dice algo (por ejemplo, la licencia de Claude Code o de Antigravity), la matriz dice *No consta*.

## Fuentes

### OpenCode

- [Documentación oficial](https://opencode.ai/docs/)
- [Proveedores de modelos](https://opencode.ai/docs/providers/)
- [Reglas y `AGENTS.md`](https://opencode.ai/docs/rules/)
- [Repositorio y licencia](https://github.com/anomalyco/opencode)
- [OpenCode Go](https://opencode.ai/console/go)

### Claude Code

- [Visión general](https://code.claude.com/docs/en/overview)
- [Instalación y requisitos](https://code.claude.com/docs/en/setup)
- [Uso de datos](https://code.claude.com/docs/en/data-usage)
- [Planes y precios de Claude](https://claude.com/pricing)

### GitHub Copilot

- [Planes de Copilot](https://github.com/features/copilot/plans)
- [Planes en la documentación de GitHub](https://docs.github.com/en/copilot/about-github-copilot/plans-for-github-copilot)
- [Qué es GitHub Copilot](https://docs.github.com/en/copilot/about-github-copilot/what-is-github-copilot)
- [Extensión Copilot Chat para VS Code: repositorio y licencia](https://github.com/microsoft/vscode-copilot-chat)

### Google Antigravity

- [Documentación oficial](https://antigravity.google/docs)
- [Precios](https://antigravity.google/pricing/)
- [Preguntas frecuentes](https://antigravity.google/docs/faq/)
- [MCP](https://antigravity.google/docs/mcp/)
- [Reglas](https://antigravity.google/docs/rules/)

### Descartadas

- [Cursor: seguridad](https://cursor.com/security) y [privacidad](https://cursor.com/privacy)
- [Gemini CLI: repositorio](https://github.com/google-gemini/gemini-cli)

---

← [01. Análisis y estado del arte](README.md)
