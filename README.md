# 🛡️ LB Script (v1.1.0)

**LB Script** es un motor de plantillas multi-formato ligero, seguro y altamente personalizable. Genera HTML, Wikitext (MediaWiki), XML, SVG y código Python dinámicos desde una sola fuente de datos, con servidor LAN, hooks y funciones integradas.

## ✨ Características Principales

### 🔧 Personalización Bajo Reglas Estrictas
LB Script permite personalizar elementos del lenguaje mientras mantiene reglas estrictas de seguridad y compatibilidad:
- **Símbolo de bloque personalizable**: Cambia `@` por `#`, `%` u otro carácter de un solo byte.
- **Keywords en múltiples idiomas**: Usa `config`, `konfig`, `cfg` o `ajustes` indistintamente.
- **UTF-8 obligatorio**: Soporte nativo para tildes, ñ, π y caracteres Unicode en todo el lenguaje.
- **JSON estricto**: Todos los datos deben ser JSON válido (sin excepciones).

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
- Evaluador propio **sin `eval()`** (inmune a inyecciones de código).
- Soporte para `π`, tildes, ñ y caracteres Unicode en variables.
- Asociatividad derecha en exponenciación (`2^3^2 = 512`, no `64`).
- **Modo Strict**: Bloquea funciones matemáticas avanzadas para entornos de alta seguridad.

### 🎨 Renderizado Múltiple (5 Formatos)
Genera **5 formatos distintos** desde el mismo archivo:
- **HTML**: Con soporte para Markdown ligero y **Temas CSS pre-hechos** (`dark`, `light`, `terminal`).
- **Wikitext**: Compatible con MediaWiki (encabezados H2-H6, Regla del Punto preservada).
- **XML**: Markup puro con placeholders resueltos.
- **SVG**: Gráficos vectoriales dinámicos con datos inyectados.
- **Python**: Código Python listo para usar (A1: código literal, A2: datos como diccionario).

### ⚙️ Funciones Integradas y Hooks
- **Funciones nativas**: `upper()`, `lower()`, `trim()`, `length()`, `join()`, `slice()` para manipular datos directamente en los placeholders.
- **Hooks post-renderizado**: Ejecuta comandos del sistema automáticamente después de generar un archivo (ej: `git add`, `xdg-open`).

### 📦 Sistema de Imports con Caché
- Divide proyectos grandes con `@import "archivo.lbsc"`.
- **Caché inteligente**: Si importas el mismo archivo 3 veces, solo se lee del disco una vez.
- **Detección de bucles**: Lanza error si detecta imports circulares (A → B → A).

### 🌐 Arrays, Fallbacks y Traducciones
- Accede a elementos de arrays: `{{ dato.habilidades[0] }}`.
- Usa fallbacks con el operador `??`: `{{ dato.valor ?? "default" }}`.
- Traducciones integradas con `@i18n` y `{{ t("clave") }}`.

---

## 🚀 Instalación

Requiere **Node.js 18+**. Elige tu método preferido:

### Método 1: npm (Recomendado)
```bash
npm install -g lb-script
```

### Método 2: curl (Alternativa segura)
Ideal para entornos sin npm, servidores o Android/Termux.
```bash
# 1. Descargar el script de instalación
curl -fsSL https://codeberg.org/leonelb2840-design/lb-script/raw/branch/main/install.sh -o install.sh

# 2. Otorgar permisos de ejecución (medida de seguridad intencional)
chmod +x install.sh

# 3. Ejecutar el instalador
./install.sh
```
> 🔒 **Nota de seguridad:** Requerir `chmod +x` es una medida intencional. Te obliga a confirmar que confías en el script (puedes auditarlo con `cat install.sh`) antes de permitir que tu sistema lo ejecute.

### Método 3: Código fuente
```bash
git clone https://codeberg.org/leonelb2840-design/lb-script.git
cd lb-script
chmod +x install.sh
./install.sh
```

---

## 🖥️ Uso (CLI)

```bash
# Renderizar a HTML (por defecto)
lb-script render ejemplo.lbsc

# Renderizar a otros formatos
lb-script render ejemplo.lbsc --format wikitext
lb-script render ejemplo.lbsc --format svg --output icono.svg
lb-script render ejemplo.lbsc --format python --output script.py

# Guardar en archivo y ejecutar hooks (si están configurados)
lb-script render ejemplo.lbsc --output pagina.html

# Iniciar servidor LAN con hot-reload
lb-script serve ejemplo.lbsc --port 3000

# Mostrar estadísticas y métricas del archivo
lb-script stats ejemplo.lbsc

# Validar sintaxis sin generar salida
lb-script validate ejemplo.lbsc

# Exportar AST y datos resueltos a JSON
lb-script tojson ejemplo.lbsc --output datos.json --pretty

# Exportar datos como diccionario Python
lb-script topython ejemplo.lbsc --output datos.py
```

---

## 📖 Sintaxis Básica (Ejemplo Completo v1.1.0)

```lbsc
// Esto es un comentario
@config { 
  "seguridad": "standard",
  "tema": "dark",
  "hooks": {
    "afterRender": "echo '✅ Archivo generado en {{ output }}'"
  }
}

@meta {
  "titulo": "Ficha de Personaje",
  "autor": "Leonel"
}

@dato {
  "nombre": "  Impostor  ",
  "color": "#ff0000",
  "habilidades": ["Programar", "Debuggear", "Diseñar"]
}

@mate {
  "vida": 100,
  "daño": 25,
  "resistencia": "= vida - daño",
  "vida_total": "= resistencia * 5",
  "potencia": "= 2 ^ 3 ^ 2"
}

@i18n {
  "es": { "saludo": "Hola" },
  "en": { "saludo": "Hello" }
}

@seccion "perfil" {
  ## {{ upper(trim(dato.nombre)) }}
  
  {{ t("saludo") }}! Este personaje tiene una resistencia de **{{ mate.resistencia }}** y una vida total de {{ mate.vida_total }}.
  
  ### Habilidades ({{ length(dato.habilidades) }})
  - {{ join(dato.habilidades, " | ") }}
  
  Año: {{ anio() }}
  Valor por defecto: {{ dato.inexistente ?? "N/A" }}
}
```

---

## 💻 Uso como Librería (API)

```javascript
import LBScript from 'lb-script';

const texto = `
@dato { "x": 10, "y": 20 }
@mate { "suma": "= x + y" }
@seccion { Resultado: {{ mate.suma }} }
`;

// Parsear y obtener AST + datos
const { ast, resolvedData, config } = LBScript.parse(texto);
console.log(resolvedData.mate.suma); // 30

// Renderizar directamente a cualquier formato
const html = LBScript.renderToHTML(texto);
const svg = LBScript.renderToSVG(texto);
const xml = LBScript.renderToXML(texto);
const wikitext = LBScript.renderToWikitext(texto);
const python = LBScript.renderToPython(texto);

// Validar sin lanzar errores
const { ok, errors } = LBScript.validate(texto);
if (!ok) console.error('Errores:', errors);

// Exportar todo a JSON
const json = LBScript.toJSON(texto);
```

---

## 🌐 Uso en Navegador (LBSC.js)

Incluye una versión optimizada para el navegador con `fetch` para imports, inyección en el DOM y auto-renderizado.

```html
<script type="module">
  import LBSC from 'https://cdn.jsdelivr.net/gh/leonelb2840-design/lb-script@main/lb-sc.js';
  
  // Cargar y renderizar automáticamente en el body
  await LBSC.autoRender();
</script>

<script type="text/lbsc">
@dato { "titulo": "Hola desde el navegador" }
@seccion { <h1>{{ dato.titulo }}</h1> }
</script>
```

---

## 🧪 Tests Automatizados

LB Script incluye **59 tests automatizados unificados** que verifican:
- Parseo y resolución de datos
- Renderizado a los 5 formatos (incluyendo Python)
- Imports con caché y detección de bucles
- Servidor LAN y Hooks post-renderizado
- Funciones integradas y Temas CSS
- CLI completo (render, validate, tojson, topython, serve, stats)

Ejecuta los tests:
```bash
node test.js
```

---

## 📜 Licencia

Este proyecto está bajo la licencia [MIT](LICENSE).

---

## 🛠️ Desarrollado 100% en Android

LB Script fue desarrollado completamente en un **Redmi 15C** usando:
- **Acode** como editor de código principal
- **Termux** como entorno de ejecución
- **GitNex** para control de versiones
- **Node.js** como motor de ejecución

Esto demuestra que es posible crear software profesional de nivel *production* usando solo dispositivos móviles y herramientas FOSS.