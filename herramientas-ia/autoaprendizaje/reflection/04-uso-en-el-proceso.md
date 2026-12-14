# Reflection: uso en las fases del proceso

## Contenido

La reflection sirve en cualquier fase en la que haya **algo objetivo con qué comparar** el resultado. Donde no lo hay, conviene usarla poco o nada.

## Uso por fase

| Fase | ¿Se usa? | Cómo |
|------|----------|------|
| [Análisis y estado del arte](../../../proceso/01-analisis/) | Sí | Un modelo redacta y otro, distinto, revisa y **comprueba los datos con búsquedas**. Ver el ejemplo 1. |
| [Requisitos](../../../proceso/02-requisitos/) | Con cuidado | Un crítico revisa los requisitos con una rúbrica (¿se puede probar?, ¿es ambiguo?, ¿contradice a otro?). La decisión final es de las personas. |
| [Diseño](../../../proceso/03-diseno/) | Sí | Implementar, hacer una captura, compararla con el diseño y corregir. Dos o tres vueltas suelen mejorar mucho el resultado ([Cherny, 2025](https://www.anthropic.com/research/claude-code-best-practices)). |
| [Enfoque y arquitectura](../../../proceso/04-enfoque-y-arquitectura/) | Con cuidado | Un segundo agente revisa una propuesta o un ADR buscando riesgos. Sin forma de comprobarlo, es una opinión más. |
| [Entorno y control de versiones](../../../proceso/05-entorno-y-control-de-versiones/) | Sí | Antes de un *commit* o un pull request, un subagente revisa el *diff* sin ver la conversación y lista problemas con fichero y línea. |
| [Implementación](../../../proceso/06-implementacion/) | Sí | El caso ideal: el agente itera hasta que pasan los tests. Ver el ejemplo 2. |
| [Pruebas](../../../proceso/07-pruebas/) | Sí | Tests primero (TDD): se escriben, se comprueba que fallan, se guardan y el agente itera sin tocarlos. |
| [Despliegue](../../../proceso/08-despliegue/) | No | No se deja a un bucle de IA corregir solo en producción. Sí sirve para revisar la configuración antes de desplegar. |
| [Mantenimiento y documentación](../../../proceso/09-mantenimiento-y-documentacion/) | Sí | Guardar las lecciones de cada fallo en un `.md` que el agente relee (la variante Reflexion), y revisar la documentación contra el código. |

### Ejemplo 1. Análisis: revisión cruzada entre dos modelos

En el trabajo del auditor de UI de la optativa, redacté la documentación de estándares y estado del arte con Claude y conseguí otro texto con Gemini. En vez de quedarme con uno, **crucé los dos**: cada texto sirvió de crítica del otro, y los datos dudosos se comprobaron con búsquedas.

En el texto de Gemini aparecieron, entre otros, estos fallos:

| Afirmación | Problema |
|---|---|
| La rejilla de 8 px se justifica porque 375 y 414 px son divisibles entre 8 | Falso: 375 / 8 = 46,875 y 414 / 8 = 51,75 |
| Los *design tokens* son un consorcio del W3C | Son un grupo comunitario (*Community Group*), no un estándar oficial |
| La rejilla de 8 px es «el estándar indiscutible» | Es una convención de la industria, no una norma |

Y el texto de Gemini mostró un fallo del mío: mezclaba UI con UX y accesibilidad, que eran de otros grupos. Ningún fallo se veía leyendo cada texto por separado: salieron al **cruzarlos y comprobar**.

### Ejemplo 2. Implementación: clasificador de productos con IA

En mi proyecto [TCG Radar](https://tcgradar.es/), un comparador de precios de Pokémon TCG, hice un clasificador de productos (tipo, idioma y set). Las reglas normales resuelven la mayoría de casos gratis; los dudosos pasan por un bucle de reflection:

```mermaid
flowchart LR
    R[Reglas<br/>caso dudoso] --> G[IA propone<br/>tipo y set]
    G --> V{Validador<br/>determinista}
    V -- Correcto --> A[Se acepta]
    V -- Falla --> C[Crítica concreta]
    C --> G
    V -- 3 intentos --> H[Revisión humana]
```

Lo probé con 20 productos reales y el modelo gratuito de OpenRouter. Resultado: 14 aceptados a la primera, 4 tras la crítica (2 o 3 intentos) y 2 errores por *timeout*. Lo más útil fue lo que salió mal, porque **el crítico también se equivoca**:

- La IA copiaba el **título entero** como «pista» del set y, como la pista aparecía literalmente en el título, el validador la daba por buena.
- Aceptó idiomas sin ninguna marca real: «Black Friday» → inglés, «Servicio envoltura» → español. Que un texto esté escrito en un idioma no significa que el producto sea de ese idioma.

Lo corregí exigiendo pistas cortas que sean un nombre del set elegido, y quitándole a la IA la decisión del idioma, porque las pistas válidas ya las encontraban las reglas. Al final, la reflexión sirvió sobre todo para **reparar respuestas con formato incorrecto**, y para enseñarme dónde no hacía falta la IA.

### Qué hay que verificar siempre

- **Que la verificación es real.** Tests, capturas, búsquedas o un validador. Si la crítica es solo la opinión del modelo, puede empeorar el resultado ([Huang et al., 2024](https://arxiv.org/abs/2310.01798)).
- **Que el validador no es demasiado blando.** Pruébalo con casos reales: en el ejemplo 2 aceptaba respuestas que no debía.
- **Que el código no está hecho solo para pasar los tests**, por ejemplo devolviendo valores fijos. Revísalo con otro agente o a mano.
- **Que no «corrige» lo que estaba bien.** Cada crítica tiene que citar una evidencia.
- **Que hay límite de vueltas** y que te quedas con la mejor versión, no con la última.
- **La decisión final es tuya.** La IA propone y verifica; la persona decide qué se queda.

## Antes de abrir el pull request

- [x] Los comandos se han probado y indican la versión.
- [x] Las afirmaciones enlazan a una fuente primaria.
- [x] No hay claves, tokens ni datos personales.
- [x] Solo he modificado los ficheros de la sección de Reflection.
