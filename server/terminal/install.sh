#!/usr/bin/env bash
# Sets up the terminal bridge on Ubuntu/Debian. Safe to run again after an update.
# Usage (from this folder):  sudo ./install.sh <linux-user>
set -euo pipefail

USER_NAME="${1:-${SUDO_USER:-}}"
if [ -z "$USER_NAME" ] || [ "$USER_NAME" = "root" ]; then
  echo "Usage: sudo ./install.sh <your-linux-user>   (not root)"; exit 1
fi
id "$USER_NAME" >/dev/null
DIR="$(cd "$(dirname "$0")" && pwd)"

# Node.js 20+ (NodeSource) and the build tools node-pty needs
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi
apt-get install -y build-essential python3 debian-keyring debian-archive-keyring apt-transport-https curl

# Caddy (official apt repo)
if ! command -v caddy >/dev/null; then
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' > /etc/apt/sources.list.d/caddy-stable.list
  apt-get update && apt-get install -y caddy
fi
if ! grep -q 'term.mifarosa.com' /etc/caddy/Caddyfile; then
  printf '\n' >> /etc/caddy/Caddyfile
  cat "$DIR/Caddyfile" >> /etc/caddy/Caddyfile
fi
systemctl reload caddy || systemctl restart caddy

# Dependencies, owned by the shell user
chown -R "$USER_NAME": "$DIR"
sudo -u "$USER_NAME" bash -c "cd '$DIR' && npm ci --omit=dev"

# Config: created once with a fresh TOTP secret, never overwritten
if [ ! -f /etc/rosa-terminal.env ]; then
  SECRET_LINE="$(node "$DIR/index.js" --new-secret | head -1)"
  sed "s|^TOTP_SECRET=.*|$SECRET_LINE|" "$DIR/.env.example" > /etc/rosa-terminal.env
  echo "Created /etc/rosa-terminal.env with a new TOTP secret."
fi
chown root:"$USER_NAME" /etc/rosa-terminal.env
chmod 640 /etc/rosa-terminal.env

sed -e "s|__USER__|$USER_NAME|" -e "s|__DIR__|$DIR|g" "$DIR/rosa-terminal.service" > /etc/systemd/system/rosa-terminal.service
systemctl daemon-reload
systemctl enable --now rosa-terminal
systemctl restart rosa-terminal

if command -v ufw >/dev/null && ufw status | grep -q active; then ufw allow 80/tcp; ufw allow 443/tcp; fi

echo
echo "Done. Add this to your authenticator app (key):"
grep '^TOTP_SECRET=' /etc/rosa-terminal.env | cut -d= -f2
echo "Check: curl https://term.mifarosa.com/health"
