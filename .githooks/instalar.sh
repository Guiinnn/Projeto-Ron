#!/usr/bin/env bash
# Instala a trava contra senhas no repositório da pasta atual.
# Copia para .git/hooks porque essa pasta vale em qualquer branch, até nas que não têm a trava.

set -u
origem="$(cd "$(dirname "$0")" && pwd)/pre-push" || exit 1

if [ "$(git config --local core.hooksPath)" = ".githooks" ]; then
  git config --local --unset core.hooksPath || exit 1
fi
if [ -n "$(git config core.hooksPath)" ]; then
  echo "NÃO INSTALADA: o Git já usa outra pasta de hooks ($(git config core.hooksPath))." >&2
  exit 1
fi

pasta=$(git rev-parse --git-path hooks) || exit 1
destino="$pasta/pre-push"
if [ -e "$destino" ] && ! grep -q "trava-contra-senhas" "$destino"; then
  echo "NÃO INSTALADA: já existe outro pre-push em $destino." >&2
  exit 1
fi
mkdir -p "$pasta" && cp "$origem" "$destino" && chmod +x "$destino" && cmp -s "$origem" "$destino" || {
  echo "NÃO INSTALADA: falha ao copiar." >&2
  exit 1
}
echo "Trava contra senhas instalada."
