import { replacePlaceholders } from './src/core/placeholder-replacer.js';

const resolvedData = {
  dato: { nombre: "Impostor", color: "rojo" },
  mate: { vida: 100 }
};

const ast = {
  i18n: { es: { saludo: "Hola" } }
};

const config = { idioma: "es" };

const texto = `
# {{ dato.nombre }}
Vida: {{ mate.vida }}
Color: {{ dato.color ?? "desconocido" }}
Saludo: {{ t("saludo") }}
Año: {{ anio() }}
Plantilla MediaWiki: {{ Infobox Personaje | vida = {{ mate.vida }} }}
Escapado: {{{ dato.nombre }}}
`;

console.log(replacePlaceholders(texto, resolvedData, ast, config));