# 4. En qué fases del proceso se usa y cómo

MCP encaja sobre todo en las fases de exploración, lectura de contexto y apoyo al desarrollo cuando necesitas que el asistente consulte documentación, archivos o repositorios sin copiar y pegar todo a mano.

## Flujo de uso habitual

1. El cliente descubre las herramientas (`tools`) y recursos (`resources`) disponibles en el servidor MCP.
2. Durante la tarea, el modelo propone consultar o ejecutar una herramienta concreta.
3. El cliente pide confirmación al usuario antes de acceder a los datos o realizar la acción.
4. Con el resultado devuelto, el asistente responde contextualizado sobre los datos reales obtenidos.

En mi prueba de revisión de configuración y comportamiento de conectores, pude comprobar cómo el flujo de permiso previo ayuda a mantener el control antes de que el modelo lea o use información externa.