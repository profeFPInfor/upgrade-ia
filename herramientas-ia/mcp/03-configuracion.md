# 3. Configuración

Los clientes MCP suelen configurarse mediante un bloque JSON donde se declaran los servidores disponibles (`mcpServers`), el comando de arranque y los argumentos o variables de entorno.

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/ruta/permitida/carpeta-trabajo"
      ]
    }
  }
}
```
