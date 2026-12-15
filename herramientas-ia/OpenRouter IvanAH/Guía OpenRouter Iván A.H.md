# 02. Primera petición a OpenRouter

Una vez tenemos creada nuestra cuenta y la API Key, ya podemos probar a comunicarnos con OpenRouter.

Antes de hacerlo desde Java, vamos a realizar una petición sencilla para entender cómo funciona. Para ello utilizaremos una herramienta como Postman o simplemente la terminal.

## 1. ¿Qué vamos a hacer?

Vamos a enviar un mensaje a un modelo de inteligencia artificial y recibir una respuesta.

Para ello utilizaremos una API REST. Básicamente, enviaremos una petición HTTP a OpenRouter con unos datos en formato JSON. La petición incluirá el modelo que queremos utilizar y el mensaje que queremos enviar.

## 2. Datos de la petición

Para comunicarnos con OpenRouter necesitamos los siguientes datos:

| Elemento | Valor |
|---|---|
| Método HTTP | POST |
| URL | `https://openrouter.ai/api/v1/chat/completions` |
| Content-Type | `application/json` |
| Autorización | `Bearer` + nuestra API Key |

El método POST se utiliza porque vamos a enviar información al servidor.

Opcionalmente, se pueden añadir las cabeceras `HTTP-Referer` (la URL de tu sitio) y `X-Title` (el nombre de tu aplicación). Sirven para identificar tu app en los rankings de OpenRouter, pero **no son necesarias** para que la petición funcione.

## 3. Preparar el JSON

El contenido que enviamos en la petición tiene esta estructura:

```json
{
  "model": "openrouter/free",
  "messages": [
    {
      "role": "user",
      "content": "Hola, ¿puedes explicarme qué es Java?"
    }
  ]
}
```

Hay dos elementos que debemos entender:

- `model`: indica qué modelo queremos utilizar. En este ejemplo usamos `openrouter/free`, un *router* que **elige al azar un modelo gratuito** de los disponibles en ese momento.
- `messages`: contiene los mensajes de la conversación.

Dentro de `messages` encontramos dos campos:

- `role`: indica quién está escribiendo. En este caso, `user` representa al usuario.
- `content`: contiene el texto que queremos enviar.

> **Importante:** como `openrouter/free` selecciona el modelo de forma aleatoria, dos peticiones iguales pueden ser respondidas por modelos distintos. Por eso la calidad y el estilo de la respuesta pueden variar. El modelo que ha respondido realmente aparece en el campo `model` de la respuesta.

## 4. Realizar la petición

Podemos probar la API sin tener que escribir todavía código Java, usando Postman o la terminal.

### 4.1. Desde Postman

1. Creamos una petición nueva y seleccionamos el método **POST**.
2. Introducimos la URL de OpenRouter.
3. En la pestaña **Headers** añadimos:
   - `Content-Type`: `application/json`
   - `Authorization`: `Bearer TU_API_KEY`
4. En la pestaña **Body** seleccionamos **raw** y después **JSON**.
5. Pegamos el JSON del apartado anterior.
6. Pulsamos **Send**.

### 4.2. Desde la terminal con curl

Guardamos la clave en una variable de entorno para no escribirla directamente en el comando:

```bash
export OPENROUTER_API_KEY="TU_API_KEY"
```

Y lanzamos la petición:

```bash
curl https://openrouter.ai/api/v1/chat/completions \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "openrouter/free",
    "messages": [
      { "role": "user", "content": "Hola, ¿puedes explicarme qué es Java?" }
    ]
  }'
```

> **Seguridad:** debemos sustituir `TU_API_KEY` por nuestra clave real. No debemos compartirla ni subirla a GitHub.

## 5. Entender la respuesta

Si todo ha funcionado correctamente, OpenRouter nos devolverá una respuesta en formato JSON.

Su estructura puede ser parecida a esta:

```json
{
  "id": "gen-ejemplo",
  "model": "modelo-utilizado",
  "choices": [
    {
      "message": {
        "role": "assistant",
        "content": "Java es un lenguaje de programación..."
      }
    }
  ],
  "usage": {
    "prompt_tokens": 15,
    "completion_tokens": 40,
    "total_tokens": 55
  }
}
```

Los valores son de ejemplo, pero nos sirven para entender los campos principales:

| Campo | Descripción |
|---|---|
| `id` | Identificador de la petición. |
| `model` | Modelo que ha generado la respuesta. |
| `choices` | Lista con las respuestas generadas. |
| `message` | Mensaje devuelto por el modelo. |
| `content` | Texto que nos ha devuelto la IA. |
| `usage` | Información sobre los tokens utilizados. |

Normalmente, el texto que nos interesa recuperar se encuentra en `choices[0].message.content`.

## 6. ¿Qué ocurre si da error?

No todas las peticiones funcionan a la primera. Si recibimos un error, podemos revisar algunos aspectos:

| Código | Posible motivo |
|---|---|
| 400 | Los datos enviados no tienen el formato esperado. |
| 401 | La API Key no es correcta o no se ha enviado. |
| 402 | Puede haber un problema relacionado con los créditos o el acceso al modelo. |
| 404 | El modelo indicado no existe o no está disponible. |
| 429 | Se ha superado algún límite de peticiones. |
| 500 | Se ha producido un error en el servidor. |

Si aparece un error, lo primero es comprobar la URL, la API Key y el contenido del JSON.

> **Nota sobre el error 429:** los modelos gratuitos tienen límites de uso más estrictos. Si lo recibimos, basta con esperar un poco y volver a intentarlo.

## 7. Aspectos a tener en cuenta con los modelos gratuitos

- **Límites de uso:** las peticiones están limitadas, por lo que es normal encontrarse con algún error 429.
- **Modelo variable:** el modelo que responde puede cambiar entre peticiones.
- **Privacidad:** los proveedores de modelos gratuitos pueden registrar los mensajes y usarlos para mejorar sus modelos. No debemos enviar datos personales ni información sensible.

## 8. Conclusión

Con esta prueba ya hemos conseguido enviar un mensaje a un modelo de IA y recibir una respuesta utilizando OpenRouter.

También hemos visto cómo se estructura una petición HTTP, cómo se envían los datos en JSON y dónde se encuentra el texto que devuelve el modelo.

En el siguiente apartado haremos algo parecido, pero utilizando Java. Así podremos realizar estas peticiones desde una aplicación propia sin depender de Postman.