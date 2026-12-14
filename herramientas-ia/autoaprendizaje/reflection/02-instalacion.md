# Reflection: instalación y primeros pasos

## Contenido

La reflection es un patrón, no un programa, así que no se instala. Lo que se instala aquí es un **ejemplo ejecutable** del bucle, [`ejemplo/reflection_loop.py`](ejemplo/reflection_loop.py), que lo hice para entenderlo y enseñarlo en clase.

El script pide a un LLM la función `letra_dni(numero)`, que calcula la letra del DNI español. Unos tests unitarios hacen de **verificación externa**: si fallan, un segundo *prompt* (el crítico) recibe el código **y la salida real de los tests**, y el generador corrige con esa crítica. Cada crítica se guarda en `reflexiones.md`, que hace de **memoria** para la siguiente ejecución.

### Requisitos

- **Python 3.10 o superior.** No necesita librerías externas.
- **Sin conexión** para el modo `--demo` (usa un LLM simulado con respuestas fijas).
- **Una clave de [OpenRouter](https://openrouter.ai/)** solo para el modo con IA real.

| Sistema | Versión de Python | Fecha |
|---|---|---|
| Linux | 3.13.18 | 10/12/2026 |
| Windows (PowerShell) | Python 3 | 28/10/2026 |

### Paso 1. Comprobar Python

```bash
python --version
```

Resultado esperado: `Python 3.10` o superior. En Linux y macOS puede ser `python3 --version`.

Si en Windows abre la Microsoft Store o dice que no se reconoce el comando, instálalo desde [python.org](https://www.python.org/downloads/) marcando **«Add python.exe to PATH»**, y abre una terminal nueva.

### Paso 2. Descargar el ejemplo

Desde la carpeta del repositorio:

```bash
cd herramientas-ia/autoaprendizaje/reflection/ejemplo
```

### Paso 3. Primer uso: ver el bucle

```bash
python reflection_loop.py --demo
```

Resultado esperado:

```text
--- Iteración 1: tests FALLAN ---
def letra_dni(numero):
    return 'TRWAGMYFPDXBNJZSQVHLCKE'[numero % 23]

Crítica:
1. No se valida el tipo: un str como '12345678' debería lanzar ValueError.
2. No se comprueban negativos ni números de más de 8 cifras.
3. Propuesta: validar con isinstance(numero, int) y 0 <= numero <= 99_999_999 antes de calcular.

--- Iteración 2: tests OK ---
def letra_dni(numero):
    if not isinstance(numero, int) or isinstance(numero, bool):
        raise ValueError('El número debe ser un entero')
    if not 0 <= numero <= 99_999_999:
        raise ValueError('El número debe tener como máximo 8 cifras y no ser negativo')
    return 'TRWAGMYFPDXBNJZSQVHLCKE'[numero % 23]
```

La primera versión calcula bien la letra, pero los tests fallan porque no valida la entrada. La crítica se basa en lo que dijeron los tests, y la segunda versión los pasa.

### Paso 4. Ver la memoria

Ejecuta **otra vez** el mismo comando:

```bash
python reflection_loop.py --demo
```

Resultado esperado:

```text
Memoria cargada: se usan las lecciones guardadas en reflexiones.md

--- Iteración 1: tests OK ---
```

Ahora acierta a la primera, porque ha leído la lección de `reflexiones.md`. Esa es la idea de Reflexion: aprender de un fallo anterior sin reentrenar el modelo.

Para repetir la demostración desde cero, borra la memoria:

```bash
# Linux y macOS
rm reflexiones.md
# Windows (PowerShell)
del reflexiones.md
```

> Con `--demo` no hay ninguna IA: las respuestas están escritas de antemano para enseñar el flujo. Por eso, mientras exista `reflexiones.md`, el resultado es siempre el mismo.

### Paso 5 (opcional). Con un modelo real

```bash
# Linux y macOS
export OPENROUTER_API_KEY="TU_CLAVE"
python reflection_loop.py
```

```powershell
# Windows (PowerShell)
$env:OPENROUTER_API_KEY="TU_CLAVE"
python reflection_loop.py
```

Sin la clave, el script se para con `Falta OPENROUTER_API_KEY. Usa --demo para probar sin API.` Con un modelo real, el resultado cambia en cada ejecución, porque los LLM no son deterministas. Los ajustes están en [Configuración](03-configuracion.md).

> **Seguridad:** el código que genera el LLM se ejecuta en un proceso aparte con un tiempo límite de 10 segundos, pero eso no es un *sandbox*. Úsalo solo en un equipo de pruebas o en un contenedor.

## Antes de abrir el pull request

- [x] Los comandos se han probado y indican la versión.
- [x] Las afirmaciones enlazan a una fuente primaria.
- [x] No hay claves, tokens ni datos personales.
- [x] Solo he modificado los ficheros de la sección de Reflection.
