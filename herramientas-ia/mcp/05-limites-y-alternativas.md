# 5. Límites, costes y alternativas

## Límites y riesgos

* Seguridad y permisos: dar acceso a carpetas amplias, bases de datos o cuentas con demasiados permisos aumenta el riesgo si hay una instrucción malinterpretada o contenido no fiable (prompt injection en documentos externos).
* Dependencia del entorno: si un servidor MCP se ejecuta en local o depende de servicios externos, requiere que el entorno esté bien configurado y disponible.
* No sustituye el criterio propio: que una herramienta devuelva datos no garantiza que la interpretación del modelo sea correcta; hay que revisar siempre el resultado.

## Costes y alternativas

* Costes: el protocolo MCP es abierto; el coste económico viene dado por el modelo de IA que uses, la infraestructura o APIs externas conectadas y, en su caso, servicios de pago asociados.
* Alternativas: integraciones directas por API o function calling / tool use programado a medida dentro de una aplicación cuando solo necesitas una conexión puntual y no un estándar reutilizable entre varios clientes.