# 🛡️ LB Script (v1.0.0)

**LB Script** es un lenguaje de configuración ligero, seguro y altamente personalizable, diseñado para generar HTML, Wikitext (MediaWiki), XML y SVG dinámicos a partir de una sintaxis limpia y legible.

## ✨ Características Principales

### 🔧 Personalización Bajo Reglas Estrictas
LB Script permite personalizar elementos del lenguaje mientras mantiene reglas estrictas de seguridad y compatibilidad:

- **Símbolo de bloque personalizable**: Cambia `@` por `#`, `%` u otro carácter de un solo byte
- **Keywords en múltiples idiomas**: Usa `config`, `konfig`, `cfg` o `ajustes` indistintamente
- **UTF-8 obligatorio**: Soporte nativo para tildes, ñ, π y caracteres Unicode en todo el lenguaje
- **JSON estricto**: Todos los datos deben ser JSON válido (sin excepciones)

**Ejemplo de personalización:**
```lbsc
@config { "simbolo": "#" }

#dato {
  "nombre": "Impostor",
  "color": "#ff0000"
}

#seccion "perfil" {
  ## {{ dato.nombre }}
}
```

### 🔒 Matemáticas Seguras
- Evaluador propio **sin `eval()`** (inmune a inyecciones de código)
- Soporte para `π`, tildes, ñ y caracteres Unicode en variables
- Asociatividad derecha en exponenciación (`2^3^2 = 512`, no `64`)
- **Modo Strict**: Bloquea funciones matemáticas avanzadas (`sqrt`, `sin`, etc.) para entornos de alta seguridad

### 🎨 Renderizado Múltiple
Genera **4 formatos distintos** desde el mismo archivo:
- **HTML**: Con soporte para Markdown ligero (negrita, cursiva, enlaces, encabezados)
- **Wikitext**: Compatible con MediaWiki (encabezados H2-H6, Regla del Punto preservada)
- **XML**: Markup puro con placeholders resueltos
- **SVG**: Gráficos vectoriales dinámicos con datos inyectados

### 📦 Sistema de Imports con Caché
- Divide proyectos grandes con `@import "archivo.lbsc"`
- **Caché inteligente**: Si importas el mismo archivo 3 veces, solo se lee del disco una vez
- **Detección de bucles**: Lanza error si detecta imports circulares (A → B → A)

### 💬 Comentarios Nativos
- Soporte para `//` (una línea) y `/* */` (bloque)
- Los comentarios se eliminan **antes** del parseo, sin interferir con strings JSON

### 🌐 Arrays y Fallbacks
- Accede a elementos de arrays: `{{ dato.habilidades[0] }}`
- Usa fallbacks con el operador `??`: `{{ dato.valor ?? "default" }}`
- Placeholders escapados: `{{{ dato.valor }}}` se renderiza literalmente como `{{ dato.valor }}`

### 🛡️ Seguridad y Validación
- **Validación de argumentos**: `sqrt()` sin argumentos lanza error claro
- **Detección de referencias circulares**: Límite de profundidad de 10 niveles
- **Sanitización de clases CSS**: Los nombres de sección se convierten en identificadores válidos
- **Strings JSON seguros**: Las llaves `{}` y símbolos `@` dentro de strings no rompen el parser

## 🚀 Instalación y Uso (CLI)

Requiere **Node.js 18+**. Clona el repositorio y ejecuta:

```bash
# Renderizar a HTML (por defecto)
node cli.js render ejemplo.lbsc

# Renderizar a Wikitext, XML o SVG
node cli.js render ejemplo.lbsc --format wikitext
node cli.js render ejemplo.lbsc --format svg --output icono.svg
node cli.js render ejemplo.lbsc --format xml --output config.xml

# Validar sintaxis sin generar salida
node cli.js validate ejemplo.lbsc

# Exportar AST y datos resueltos a JSON
node cli.js tojson ejemplo.lbsc --output datos.json --pretty
```

## 📖 Sintaxis Básica

### Ejemplo Completo
```lbsc
// Esto es un comentario
@config { "seguridad": "standard" }

@meta {
  "titulo": "Ficha de Personaje",
  "autor": "Leonel"
}

@dato {
  "nombre": "Impostor",
  "color": "#ff0000",
  "habilidades": ["Programar", "Debuggear", "Diseñar"],
  "mensaje": "Contacta a @soporte para ayuda {urgente}"
}

@mate {
  "vida": 100,
  "daño": 25,
  "resistencia": "= vida - daño",
  "multiplicador": 5,
  "vida_total": "= resistencia * multiplicador",
  "potencia": "= 2 ^ 3 ^ 2"
}

@i18n {
  "es": { "saludo": "Hola" },
  "en": { "saludo": "Hello" }
}

@estilo {
  .perfil { color: {{ dato.color }}; font-weight: bold; }
}

@seccion "perfil" {
  ## {{ dato.nombre }}
  
  {{ t("saludo") }}! Este personaje tiene una resistencia de **{{ mate.resistencia }}**.
  
  ### Habilidades
  - {{ dato.habilidades[0] }}
  - {{ dato.habilidades[1] }}
  - {{ dato.habilidades[2] }}
  
  [Ver perfil](https://ejemplo.com)
  Año: {{ anio() }}
  Mensaje: {{ dato.mensaje }}
  Valor por defecto: {{ dato.inexistente ?? "N/A" }}
}

@seccion "icono" {
<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100">
  <circle cx="50" cy="50" r="45" fill="{{ dato.color }}" />
  <text x="50" y="55" text-anchor="middle" fill="white">{{ dato.nombre }}</text>
</svg>
}
```

## 💻 Uso como Librería (API)

```javascript
import LBScript from './src/index.js';

const texto = `
@dato { "x": 10, "y": 20 }
@mate { "suma": "= x + y" }
@seccion { Resultado: {{ mate.suma }} }
`;

// Parsear y obtener AST + datos
const { ast, resolvedData, config } = LBScript.parse(texto);
console.log(resolvedData.mate.suma); // 30

// Renderizar directamente
const html = LBScript.renderToHTML(texto);
const svg = LBScript.renderToSVG(texto);
const xml = LBScript.renderToXML(texto);
const wikitext = LBScript.renderToWikitext(texto);

// Validar sin lanzar errores
const { ok, errors } = LBScript.validate(texto);
if (!ok) console.error('Errores:', errors);

// Exportar todo a JSON
const json = LBScript.toJSON(texto);
```

## 🧪 Tests Automatizados

LB Script incluye **44 tests automatizados** que verifican:
- Parseo y resolución de datos
- Renderizado a los 4 formatos
- Imports con caché y detección de bucles
- Modo strict y validación de funciones
- CLI completo (help, render, validate, tojson)

Ejecuta los tests:
```bash
node test.js        # Tests del núcleo (37/37)
node test-cli.js    # Tests del CLI (7/7)
```

## 📜 Licencia

Este proyecto está bajo la licencia [MIT](LICENSE).

## 🛠️ Desarrollado 100% en Android

LB Script fue desarrollado completamente en un **Redmi 15C** usando:
- **Acode** como editor de código
- **Termux** como entorno de ejecución
- **GitNex** para control de versiones
- **Node.js** como motor de ejecución

Esto demuestra que es posible crear software profesional de nivel production usando solo dispositivos móviles.