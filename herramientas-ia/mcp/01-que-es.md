# 1. Qué es y para qué sirve

El **Model Context Protocol (MCP)** es un protocolo abierto que estandariza cómo un cliente o asistente de inteligencia artificial se conecta con herramientas externas y fuentes de datos (archivos, repositorios, bases de datos o APIs).

## Problema que resuelve

Antes de un estándar común, conectar distintos modelos o editores de IA con diferentes servicios implicaba escribir integraciones a medida en cada caso. MCP actúa como una interfaz común (similar a un estándar de conexión único): un cliente compatible con MCP puede comunicarse con distintos **servidores MCP** que exponen capacidades concretas mediante mensajes estructurados.

## Conceptos básicos

* **Host / Cliente MCP:** la aplicación o entorno donde interactúas con la IA.
* **Servidor MCP:** el componente que conecta con un recurso o herramienta y expone lo que puede hacer.
* **Tools:** acciones o funciones que el modelo puede pedir ejecutar.
* **Resources:** información o contexto de lectura que se puede consultar.
* **Prompts:** plantillas reutilizables para tareas frecuentes.