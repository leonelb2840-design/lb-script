#!/usr/bin/env sh
set -e

# ==========================================
# 🛡️ LB Script Installer v1.1.0
# Compatible con Linux, macOS y Android (Termux)
# ==========================================

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

echo "${CYAN}🛡️  LB Script Installer v1.1.0${NC}"
echo "========================================"
echo ""

# 1. Verificar Node.js
if ! command -v node >/dev/null 2>&1; then
  echo "${RED}❌ Error: Node.js no está instalado.${NC}"
  echo "${YELLOW}   LB Script requiere Node.js >= 18.0.0${NC}"
  echo "   • Web: https://nodejs.org/"
  echo "   • Termux: pkg install nodejs"
  exit 1
fi

# Verificar versión de Node (extrae el número mayor)
NODE_MAJOR=$(node -v | sed 's/v//' | cut -d. -f1)
if [ "$NODE_MAJOR" -lt 18 ]; then
  echo "${RED}❌ Error: Node.js >= 18.0.0 requerido (tienes v$(node -v))${NC}"
  exit 1
fi
echo "${GREEN}✅ Node.js $(node -v) detectado${NC}"

# 2. Detección de instalaciones previas y conflictos
CONFLICTO=""
if [ -f "$HOME/.local/bin/lb-script" ] || [ -f "${PREFIX:-}/bin/lb-script" ]; then
  CONFLICTO="curl"
  echo "${YELLOW}⚠️  Detectada instalación previa por curl${NC}"
fi

if command -v npm >/dev/null 2>&1; then
  if npm list -g lb-script >/dev/null 2>&1; then
    CONFLICTO="npm"
    echo "${YELLOW}⚠️  Detectada instalación previa por npm${NC}"
  fi
fi

# Manejo de conflictos (Interactivo o Forzado)
FORCE=false
for arg in "$@"; do
  if [ "$arg" = "--force" ] || [ "$arg" = "-f" ]; then FORCE=true; fi
done

if [ -n "$CONFLICTO" ] && [ "$FORCE" = false ]; then
  # Si es interactivo (terminal real), preguntar. Si es pipe (curl|sh), forzar.
  if [ -t 0 ]; then
    echo "${YELLOW}¿Deseas desinstalar la versión anterior? (s/n) [s]:${NC}"
    read -r respuesta
    respuesta=${respuesta:-s}
  else
    respuesta="s"
    echo "${YELLOW}⚠️  Instalación no interactiva. Sobrescribiendo versión anterior...${NC}"
  fi

  if [ "$respuesta" = "s" ] || [ "$respuesta" = "S" ]; then
    if [ "$CONFLICTO" = "npm" ]; then
      echo "${CYAN}🗑️  Desinstalando versión npm...${NC}"
      npm uninstall -g lb-script 2>/dev/null || true
    fi
    echo "${CYAN}🗑️  Limpiando archivos binarios previos...${NC}"
    rm -f "$HOME/.local/bin/lb-script" "${PREFIX:-}/bin/lb-script" 2>/dev/null || true
    rm -rf "$HOME/.local/lib/lb-script" "${PREFIX:-}/lib/lb-script" 2>/dev/null || true
    echo "${GREEN}✅ Limpieza completada${NC}"
  fi
fi

# 3. Detectar SO y rutas de instalación
if [ -d "/data/data/com.termux" ]; then
  INSTALL_DIR="${PREFIX}/lib/lb-script"
  BIN_DIR="${PREFIX}/bin"
  echo "${CYAN}📱 Detectado: Android/Termux${NC}"
elif [ "$(uname)" = "Darwin" ]; then
  INSTALL_DIR="$HOME/.local/lib/lb-script"
  BIN_DIR="$HOME/.local/bin"
  echo "${CYAN}🍎 Detectado: macOS${NC}"
else
  INSTALL_DIR="$HOME/.local/lib/lb-script"
  BIN_DIR="$HOME/.local/bin"
  echo "${CYAN}🐧 Detectado: Linux${NC}"
fi

# Verificar que BIN_DIR esté en PATH (solo Linux/macOS)
if [ "$BIN_DIR" != "${PREFIX}/bin" ]; then
  case ":$PATH:" in
    *":$BIN_DIR:"*) ;;
    *)
      echo "${YELLOW}⚠️  Advertencia: $BIN_DIR no está en tu PATH.${NC}"
      echo "   Añade 'export PATH=\"$BIN_DIR:\$PATH\"' a tu ~/.bashrc o ~/.zshrc"
      ;;
  esac
fi

# 4. Crear directorios
mkdir -p "$INSTALL_DIR"
mkdir -p "$BIN_DIR"

# 5. Descargar el repositorio
REPO_URL="https://codeberg.org/leonelb2840-design/lb-script"
ARCHIVE_URL="$REPO_URL/archive/v1.1.0.tar.gz"

echo "${CYAN}📦 Descargando LB Script v1.1.0...${NC}"

if command -v curl >/dev/null 2>&1; then
  curl -fsSL "$ARCHIVE_URL" -o /tmp/lb-script.tar.gz
elif command -v wget >/dev/null 2>&1; then
  wget -q "$ARCHIVE_URL" -O /tmp/lb-script.tar.gz
else
  echo "${RED}❌ Error: curl o wget requerido para la descarga${NC}"
  exit 1
fi

# 6. Extraer e instalar
echo "${CYAN}📂 Extrayendo e instalando...${NC}"
tar -xzf /tmp/lb-script.tar.gz -C /tmp/

# Limpiar destino anterior y copiar nuevos archivos
rm -rf "$INSTALL_DIR"/*
# Codeberg extrae en lb-script-1.1.0/
cp -r /tmp/lb-script-1.1.0/* "$INSTALL_DIR/"

# Limpieza de temporales
rm -rf /tmp/lb-script.tar.gz /tmp/lb-script-1.1.0

# 7. Crear enlace simbólico y permisos
ln -sf "$INSTALL_DIR/cli.js" "$BIN_DIR/lb-script"
chmod +x "$INSTALL_DIR/cli.js"

# 8. Verificación final
echo ""
echo "${GREEN}========================================${NC}"
echo "${GREEN}✅ LB Script v1.1.0 instalado correctamente${NC}"
echo "${GREEN}========================================${NC}"
echo ""
echo "   📍 Código: $INSTALL_DIR"
echo "   🔗 Binario: $BIN_DIR/lb-script"
echo ""
echo "${CYAN}🚀 Prueba rápida:${NC}"
echo "   lb-script --help"
echo ""
echo "${YELLOW}📚 Documentación: $REPO_URL/wiki${NC}"