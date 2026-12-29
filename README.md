# LB Script Compact (`.lbsc`)

**Un lenguaje de datos democrático, personalizable y legible.**

LB Script Compact es un formato de texto plano diseñado para romper las barreras de la programación tradicional. Permite combinar datos, cálculos matemáticos seguros, contenido (Markdown/Wikitext) y estilos en un solo archivo, con una sintaxis que **tú puedes adaptar a tu idioma y gustos**.

## ✨ Características Principales
- 🌍 **Interlingüe:** Palabras clave basadas en raíces latinas/griegas (`config`, `konfig`, `cfg`, `ajustes`).
- 🎨 **Sintaxis Adaptable:** Personaliza símbolos (`@`, `#`, `!`) y palabras clave a tu idioma, **respetando reglas de legibilidad** para mantener el código legible.
- 🧮 **Matemáticas Seguras:** Evaluador propio sin `eval()`. Soporta referencias cruzadas.
- 📝 **Salida Dual:** Renderiza a HTML (para web/PWA) o Wikitext (para MediaWiki).
- 🛡️ **Ligero y Seguro:** Límite de 4MB, sin bucles infinitos, sin acceso al DOM.

## 🚀 Ejemplo Rápido

```text
@config { "idioma": "es" }

@mate {
  "vida_base": 100,
  "daño": 25,
  "resistencia": "= vida_base - daño"
}

@seccion "personaje" {
  ## Impostor
  Vida restante: **{{ mate.resistencia }}**
}
```

## 📦 Instalación y Uso
*(Próximamente disponible vía npm y CDN)*

```javascript
import { LBScript } from './src/index.js';

const html = LBScript.render(archivo_lbsc);
document.getElementById('app').innerHTML = html;
```

## 🤝 Contribuir
Este proyecto es 100% FOSS (Licencia MIT). 
- Repo principal: [Codeberg](https://codeberg.org/leonelb2840-design/lb-script)
- Mirror: [GitHub](https://github.com/leonelb2840-design/lb-script)

## 📄 Licencia
Distribuido bajo la licencia MIT. Ver `LICENSE` para más detalles.