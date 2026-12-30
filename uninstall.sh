#!/usr/bin/env sh
set -e

echo "🗑️  Desinstalando LB Script..."

# Desinstalar npm
if command -v npm >/dev/null 2>&1 && npm list -g lb-script >/dev/null 2>&1; then
  echo "   📦 Desinstalando versión npm..."
  npm uninstall -g lb-script
fi

# Desinstalar curl (Linux/macOS)
if [ -f "$HOME/.local/bin/lb-script" ]; then
  echo "   📦 Desinstalando versión curl (Linux/macOS)..."
  rm -rf "$HOME/.local/lib/lb-script" "$HOME/.local/bin/lb-script"
fi

# Desinstalar curl (Termux)
if [ -f "$PREFIX/bin/lb-script" ]; then
  echo "   📦 Desinstalando versión curl (Termux)..."
  rm -rf "$PREFIX/lib/lb-script" "$PREFIX/bin/lb-script"
fi

# Limpiar cache residual de instalaciones fallidas
if [ -d "$HOME/.cache/lb-script-install" ]; then
  echo "   🧹 Limpiando cache residual..."
  rm -rf "$HOME/.cache/lb-script-install"
fi

echo "✅ LB Script desinstalado correctamente"