#!/usr/bin/env bash
# Testa a trava .githooks/pre-push com senhas falsas, em repositórios temporários.
# Os "envios" vão para uma pasta deste computador, nunca para a internet.
# As senhas falsas são montadas em pedaços para a trava não barrar este arquivo.

set -u
raiz=$(cd "$(dirname "$0")/.." && pwd) || exit 1
area=$(mktemp -d) || exit 1
trap 'rm -rf "$area"' EXIT
falhas=0
total=0
F='FalsaDeTeste123'

novo_projeto() {
  total=$((total + 1))
  dir="$area/$total"
  git init -q --bare "$dir/remoto.git" && git init -q "$dir/projeto" && cd "$dir/projeto" || exit 1
  git config user.name teste
  git config user.email teste@example.com
  git config commit.gpgsign false
  git config core.autocrlf false
  git config core.hooksPath "$raiz/.githooks"
  git remote add origin "$dir/remoto.git"
  salvar "leia.txt" "projeto limpo"
}

salvar() { # arquivo, conteúdo, mensagem opcional
  mkdir -p "$(dirname "$1")"
  printf '%s\n' "$2" > "$1"
  git add -A -f && git commit -q -m "${3:-commit de teste}" || exit 1
}

conferir() { # esperado (passa ou bloqueia), nome do caso
  local saida resultado
  if saida=$(git push -q origin HEAD:refs/heads/teste 2>&1); then resultado=passa; else resultado=bloqueia; fi
  # Exige a mensagem da trava, para um push que falhou por outro motivo não contar como bloqueio.
  if [ "$resultado" = bloqueia ] && [[ "$saida" != *"ENVIO BLOQUEADO"* ]]; then resultado="erro inesperado"; fi
  if [[ "$saida" == *"$F"* ]]; then resultado="mostrou a senha"; fi
  if [ "$resultado" = "$1" ]; then
    echo "ok     - $2"
  else
    falhas=$((falhas + 1))
    echo "FALHOU - $2 (esperado: $1; obtido: $resultado)"
    echo "$saida"
  fi
}

barrar() { # nome do caso, arquivo, conteúdo
  novo_projeto
  salvar "$2" "$3"
  conferir bloqueia "$1"
}

novo_projeto
conferir passa "projeto limpo"

novo_projeto
salvar "olhos.ino" 'const int totalFrames = 4; // passa para o próximo frame'
salvar "wifi.ino" 'WiFi.begin(ssid, password);'
conferir passa "código comum que só cita password"

novo_projeto
salvar "tarefa.md" 'Trocar "é um chaveiro" por "será um chaveiro" no texto'
conferir passa "texto com a palavra chaveiro entre aspas"

barrar "senha em variável C++" "a.ino" "const char* pass""word = \"$F\";"
barrar "senha em vetor" "a.ino" "char sen""ha[] = \"$F\";"
barrar "senha em define" "a.ino" "#define WIFI_PA""SS \"$F\""
barrar "senha direto no WiFi.begin" "a.ino" "WiFi.beg""in(\"casa\", \"$F\");"
barrar "senha em JSON" "a.json" "{\"tok""en\": \"$F\"}"
barrar "variável sem aspas" "config.txt" "DB_PASS""WORD=$F"
barrar "chave da AWS" "a.txt" "AKI""AABCDEFGHIJKLMNOP"
barrar "chave do GitHub" "a.txt" "gh""p_abcdefghijklmnopqrstuvwxyz0123456789"
barrar "chave de IA" "a.txt" "s""k-abcdefghijklmnopqrstuvwxyz"
barrar "chave privada" "a.txt" "-----BEGIN RSA PRIV""ATE KEY-----"
barrar "arquivo .env" ".env" "qualquer coisa"
barrar "pasta com espaço e acento" "Olhos PNG/ação.ino" "sen""ha = \"$F\""

novo_projeto
salvar "a.ino" "sen""ha = \"$F\""
salvar "a.ino" "limpo"
conferir bloqueia "senha apagada em commit posterior"

novo_projeto
salvar "a.txt" "limpo" "sen""ha: \"$F\""
conferir bloqueia "senha na mensagem do commit"

novo_projeto
conferir passa "primeiro envio limpo"
salvar "a.ino" "sen""ha = \"$F\""
conferir bloqueia "senha no segundo envio"

novo_projeto
git switch -q -c outra
salvar "a.ino" "sen""ha = \"$F\""
git switch -q -
salvar "b.txt" "limpo"
git merge -q --no-edit outra || exit 1
conferir bloqueia "senha que veio de um merge"

novo_projeto
export TMPDIR="$dir/nao-existe"
conferir bloqueia "falha da própria verificação"
unset TMPDIR

echo
if [ "$falhas" -gt 0 ]; then
  echo "$falhas teste(s) falharam."
  exit 1
fi
echo "Todos os testes passaram."
