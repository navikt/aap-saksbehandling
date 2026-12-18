#!/usr/bin/env bash
# Førstegangsoppsett: mise (via brew), node/pnpm og pnpm-auth mot GitHub Packages (@navikt).
#
# Tokenet lagres aldri på disk. pnpm kjører et lite skript (tokenHelper) som henter det
# fra en sikker kilde du velger, for eksempel `pass`, 1Password CLI eller macOS Keychain.
#
# Bruk:
#   TOKEN_COMMAND='pass show api/github_token' ./scripts/bruk-mise-med-tokenhelper.sh
#   TOKEN_COMMAND='op read op://Private/GitHub/token' ./scripts/bruk-mise-med-tokenhelper.sh
#   TOKEN_COMMAND='security find-generic-password -s github_token -w' ./scripts/bruk-mise-med-tokenhelper.sh
set -euo pipefail

REGISTRY_HOST="npm.pkg.github.com"
HELPER_PATH="$HOME/.local/bin/gh-npm-token"

if [ -z "${TOKEN_COMMAND:-}" ]; then
  cat <<'MSG'
Angi kommandoen som skriver GitHub-tokenet (PAT med read:packages) til stdout.
Bruk en sikker kilde, ikke skriv tokenet selv her. Eksempler:
  pass show api/github_token
  op read op://Private/GitHub/token
  security find-generic-password -s github_token -w
MSG
  read -r -p "TOKEN_COMMAND: " TOKEN_COMMAND
fi
[ -n "$TOKEN_COMMAND" ] || { echo "Mangler TOKEN_COMMAND" >&2; exit 1; }

if ! command -v brew >/dev/null 2>&1; then
  echo "brew mangler. Installer Homebrew først" >&2
  exit 1
fi
command -v mise >/dev/null 2>&1 || brew install mise

mise install

# Samme stedsregler som pnpm bruker for <pnpm config>
if [ -n "${PNPM_CONFIG_HOME:-}" ]; then
  PNPM_CONFIG_DIR="$PNPM_CONFIG_HOME"
elif [ -n "${XDG_CONFIG_HOME:-}" ]; then
  PNPM_CONFIG_DIR="$XDG_CONFIG_HOME/pnpm"
elif [ "$(uname -s)" = "Darwin" ]; then
  PNPM_CONFIG_DIR="$HOME/Library/Preferences/pnpm"
else
  PNPM_CONFIG_DIR="$HOME/.config/pnpm"
fi
AUTH_INI="$PNPM_CONFIG_DIR/auth.ini"
HELPER_LINE="//$REGISTRY_HOST:tokenHelper=$HELPER_PATH"

mkdir -p "$(dirname "$HELPER_PATH")" "$PNPM_CONFIG_DIR"

umask 077
{
  echo '#!/bin/sh'
  echo "exec $TOKEN_COMMAND"
} > "$HELPER_PATH"
chmod 700 "$HELPER_PATH"

touch "$AUTH_INI"
chmod 600 "$AUTH_INI"
if grep -qF "//$REGISTRY_HOST:tokenHelper=" "$AUTH_INI"; then
  echo "tokenHelper for $REGISTRY_HOST finnes allerede i $AUTH_INI, endrer ikke."
else
  # Sikrer linjeskift hvis eksisterende fil mangler det på slutten
  if [ -s "$AUTH_INI" ] && [ -n "$(tail -c1 "$AUTH_INI")" ]; then
    echo >> "$AUTH_INI"
  fi
  echo "$HELPER_LINE" >> "$AUTH_INI"
fi

# Aktiver mise i shellen slik at pnpm og node følger mise.toml utenfor mise exec
case "$(basename "${SHELL:-}")" in
  zsh) SHELL_NAME=zsh; RC_FILE="${ZDOTDIR:-$HOME}/.zshrc" ;;
  bash)
    SHELL_NAME=bash
    # macOS Terminal starter login-shell, som leser .bash_profile og ikke .bashrc
    if [ "$(uname -s)" = "Darwin" ]; then
      if [ -f "$HOME/.bash_profile" ] || [ ! -f "$HOME/.profile" ]; then
        RC_FILE="$HOME/.bash_profile"
      else
        RC_FILE="$HOME/.profile"
      fi
    else
      RC_FILE="$HOME/.bashrc"
    fi ;;
  *) SHELL_NAME=""; RC_FILE="" ;;
esac
if [ -z "$SHELL_NAME" ]; then
  echo "Ukjent shell. Se https://mise.jdx.dev/getting-started.html for mise activate."
elif grep -qF "mise activate" "$RC_FILE" 2>/dev/null; then
  echo "mise activate finnes allerede i $RC_FILE."
else
  ACTIVATE_LINE="eval \"\$(mise activate $SHELL_NAME)\""
  read -r -p "Legge til '$ACTIVATE_LINE' i $RC_FILE? [y/N] " ANSWER
  case "$ANSWER" in
    y|Y|yes|YES) printf '\n%s\n' "$ACTIVATE_LINE" >> "$RC_FILE"; echo "Lagt til. Åpne en ny terminal." ;;
    *) echo "Hoppet over. Bruk 'mise exec -- pnpm ...' eller legg til linjen selv." ;;
  esac
fi

echo "Skript: $HELPER_PATH"
echo "Auth:   $AUTH_INI"
echo "Kjører pnpm install for å verifisere token."
mise exec -- pnpm install
