#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PORT="${ACCIDENTAL_OVERLORD_PORT:-5174}"
TAILSCALE_IP="${ACCIDENTAL_OVERLORD_HOST:-$(tailscale ip -4 | head -n1)}"
SERVICE_DIR="${XDG_CONFIG_HOME:-$HOME/.config}/systemd/user"
SERVICE_FILE="$SERVICE_DIR/accidental-overlord.service"

if [[ -z "$TAILSCALE_IP" ]]; then
  echo "Could not determine Tailscale IPv4 address. Is Tailscale running?" >&2
  exit 1
fi

mkdir -p "$SERVICE_DIR"
cd "$ROOT"

npm ci
npm run build

cat > "$SERVICE_FILE" <<SERVICE
[Unit]
Description=Accidental Overlord Tailscale preview server
After=network-online.target

[Service]
Type=simple
WorkingDirectory=$ROOT
Environment=NODE_ENV=production
ExecStart=/usr/bin/npm run preview -- --host $TAILSCALE_IP --port $PORT
Restart=on-failure
RestartSec=3

[Install]
WantedBy=default.target
SERVICE

systemctl --user daemon-reload
systemctl --user enable --now accidental-overlord.service
systemctl --user restart accidental-overlord.service

echo "Accidental Overlord is starting on: http://$TAILSCALE_IP:$PORT/"
systemctl --user --no-pager --full status accidental-overlord.service || true
