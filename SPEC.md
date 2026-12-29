# LB Script Compact - Especificación Técnica (v1.0.0)

## 1. Filosofía
LB Script Compact (`.lbsc`) es un formato de texto plano y DSL (Lenguaje de Dominio Específico) diseñado para ser democrático, legible y **altamente personalizable (bajo reglas estrictas de legibilidad)**. Combina datos (JSON), cálculos matemáticos seguros, contenido estructurado (Markdown/Wikitext) y estilos (CSS) en un solo archivo autocontenido.

## 2. Sintaxis Base y Bloques
Los archivos `.lbsc` se componen de bloques iniciados por un símbolo (por defecto `@`).

### Bloques Nativos
- `@config`: Configuración global (idioma, seguridad, alias de sintaxis). Formato: JSON.
- `@meta`: Metadatos del archivo (autor, tags, descripción). No se renderiza. Formato: JSON.
- `@mate`: Cálculos matemáticos con referencias cruzadas. Formato: JSON + expresiones `= `.
- `@dato`: Valores simples Key-Value. Formato: JSON.
- `@i18n`: Diccionario de traducciones. Formato: JSON anidado.
- `@seccion`: Contenido formateado (Markdown o Wikitext).
- `@estilo`: CSS encapsulado.

### Ejemplo de Estructura
```text
@config { "idioma": "es", "seguridad": "standard" }
@meta { "autor": "Leonel", "version": "1.0" }
@mate { "precio": 100, "total": "= precio * 1.16" }
@seccion "factura" {
  Total a pagar: {{ mate.total }}
}
```

## 3. Reglas de Legibilidad y Personalización
## 3. Reglas de Legibilidad y Personalización
La personalización es **libre pero acotada**. El usuario puede cambiar la sintaxis en `@config` siempre que cumpla estas reglas para evitar código incomprensible:
1. **Símbolo de bloque:** Un solo carácter no alfanumérico (ej. `@`, `#`, `!`, `~`, `$`).
2. **Placeholders:** Pares simétricos de 1-2 caracteres (ej. `{{ }}`, `<< >>`, `[[]]`).
3. **Operador de expresión:** Debe terminar con espacio (ej. `= `, `calc `).
4. **Regla del Punto (Compatibilidad Wikitext):** Los placeholders de LB Script **deben contener un punto** (ej. `{{ mate.total }}`). Si no tiene punto (ej. `{{ Infobox }}`), el parser lo ignora y lo deja intacto para MediaWiki.

## 4. Motor Matemático (`@mate`)
- **Seguridad:** Prohibido `eval()`. Se usa un parser seguro (Shunting-yard).
- **Operadores:** `+ - * / ^ ( )`, comparaciones (`> < ==`), lógica (`AND OR`).
- **Funciones:** `sqrt`, `pow`, `min`, `max`, `sin`, `cos`, `round`.
- **Constantes:** `PI`, `E`.
- **Referencias:** `{{ mate.key }}` o `{{ dato.key }}`. Máximo 10 niveles de profundidad.
- **Errores:** División por cero, referencias circulares o keys inexistentes lanzan errores controlados.

## 5. Placeholders y Funciones Dinámicas
- **Datos:** `{{ bloque.key }}`
- **Fallback:** `{{ bloque.key ?? "valor_por_defecto" }}`
- **Traducción:** `{{ t("clave_i18n") }}`
- **Fecha/Hora:** `{{ fecha() }}`, `{{ hora() }}`, `{{ anio() }}`

## 6. Límites y Seguridad
- **Tamaño máximo:** 4 MB por archivo.
- **Advertencia:** Si el archivo pesa entre 2 MB y 4 MB, el parser devuelve un `warning`.
- **Niveles de Seguridad (en `@config`):**
  - `strict`: Solo aritmética básica.
  - `standard`: Aritmética + funciones matemáticas.
  - `extended`: + Funciones externas registradas por el host.
- **Sanitización:** El HTML generado en `@seccion` pasa por un filtro anti-XSS básico.

## 7. API Pública (Librería JS)
```javascript
LBScript.parse(texto)           // -> Objeto AST
LBScript.render(texto, opciones) // -> String HTML / DOM
LBScript.toWikitext(texto)      // -> String Wikitext
LBScript.toJSON(texto)          // -> Objeto JSON puro
LBScript.validate(texto)        // -> { ok: boolean, errores: [] }
```

## 8. Casos de Uso
- PWAs (como Among Creators Pack).
- Datos de niveles y diálogos en Godot.
- Plantillas de estadísticas para Wikis (MediaWiki).
- Configuración viva de componentes UI.