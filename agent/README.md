# ServerHub Agent

Lightweight Go agent that runs on a managed Linux server and reports heartbeat + metrics to the ServerHub API. Single static binary — no Node.js runtime required.

## Requirements

- An agent token generated from the ServerHub web UI (Servers → select server → Agent Tokens → Generate)

## Download a Prebuilt Binary (No Go, No Repo)

The ServerHub API ships with the agent cross-compiled for every supported target, so a fresh host only needs `curl` (Windows: PowerShell):

```bash
curl -fsSL "http://<your-serverhub-host>:4000/server-hub/api/agent/download?os=linux&arch=amd64" -o serverhub-agent
chmod +x serverhub-agent
./serverhub-agent -token="<your-token>" -url="http://<your-serverhub-host>:4000"
```

`os` is one of `linux`, `darwin`, `windows`; `arch` is one of `amd64` (default), `arm64`, or `arm` (Linux only). Windows binaries carry an `.exe` suffix:

```powershell
Invoke-WebRequest "http://<your-serverhub-host>:4000/server-hub/api/agent/download?os=windows&arch=amd64" -OutFile serverhub-agent.exe
.\serverhub-agent.exe -token="<your-token>" -url="http://<your-serverhub-host>:4000"
```

Requesting an unsupported pair returns `400` with the list of valid targets; a supported pair that the image was built without returns `404`.

## Quick Install on Linux (1-Step Auto-Service)

Run the included [`install.sh`](./install.sh) script on your Linux server. It automatically copies the binary to `/usr/local/bin`, generates the `systemd` unit, enables auto-start on reboot, and launches the service immediately:

```bash
sudo ./install.sh -token="<your-token>" -url="http://<your-serverhub-host>:4000"
```

## Windows Installer (Inno Setup)

Build `serverhub-agent.exe` and compile [`setup.iss`](./setup.iss) with Inno Setup 6 (`ISCC.exe`) to produce `agent/dist/ServerHubAgentSetup.exe`:

```powershell
cd agent
go build -ldflags="-s -w" -o serverhub-agent.exe .
& "$env:LOCALAPPDATA\Programs\Inno Setup 6\ISCC.exe" setup.iss
```

Run `ServerHubAgentSetup.exe` interactively (it prompts for your ServerHub URL and Agent Token), or silently:

```powershell
.\dist\ServerHubAgentSetup.exe /VERYSILENT /URL="http://<your-serverhub-host>:4000" /TOKEN="<your-token>"
```

The installer saves configuration to `C:\Program Files\ServerHub Agent\.env`, registers an auto-start `ServerHubAgent` Scheduled Task running as `SYSTEM`, starts it immediately, and adds an uninstaller in Windows Apps & Features.

---

## Manual Install & Build

```bash
# On the managed server
git clone https://github.com/Sri20112001/server-hub.git /opt/serverhub-agent
cd /opt/serverhub-agent/agent
go build -o serverhub-agent .
```

Or via Docker:

```bash
docker build -t serverhub-agent ./agent
```

Pre-built cross-compile examples:

```bash
GOOS=linux GOARCH=amd64 go build -o serverhub-agent .
GOOS=linux GOARCH=arm64 go build -o serverhub-agent .
```

## Run

### Using Command-line Flags (Windows / Linux / macOS)

```bash
# Direct run with Go
go run . -token="<your-token>" -url="http://<your-serverhub-host>:6540"

# Or with compiled binary
./serverhub-agent -token="<your-token>" -url="http://<your-serverhub-host>:6540"
```

### Windows (Command Prompt - CMD)

```cmd
set AGENT_TOKEN=<your-token>
set SERVERHUB_URL=http://localhost:6540
serverhub-agent.exe
```
Or with `go run`:
```cmd
set AGENT_TOKEN=<your-token>&& set SERVERHUB_URL=http://localhost:6540&& go run .
```

### Windows (PowerShell)

```powershell
$env:AGENT_TOKEN = "<your-token>"
$env:SERVERHUB_URL = "http://localhost:6540"
.\serverhub-agent.exe
```

### Linux / macOS / Bash

```bash
AGENT_TOKEN="<your-token>" SERVERHUB_URL="http://<your-serverhub-host>:6540" ./serverhub-agent
```

### Using `.env` file

Create an `agent/.env` file:
```ini
AGENT_TOKEN=<your-token>
SERVERHUB_URL=http://localhost:6540
```
Then simply execute:
```bash
go run .
# or
./serverhub-agent
```

## Environment variables

| Variable             | Required | Default | Description                          |
|----------------------|----------|---------|--------------------------------------|
| `AGENT_TOKEN`        | Yes      | —       | Token from ServerHub web UI          |
| `SERVERHUB_URL`      | Yes      | —       | Base URL of the ServerHub API        |
| `METRICS_INTERVAL`   | No       | 60      | Seconds between metric reports       |
| `HEARTBEAT_INTERVAL` | No       | 30      | Seconds between heartbeats           |
| `HTTP_TIMEOUT_SEC`   | No       | 10      | Per-request timeout in seconds       |

## Run as a systemd service

```ini
# /etc/systemd/system/serverhub-agent.service
[Unit]
Description=ServerHub Agent
After=network.target

[Service]
Type=simple
WorkingDirectory=/opt/serverhub-agent/agent
ExecStart=/opt/serverhub-agent/agent/serverhub-agent
Restart=always
RestartSec=10
Environment=AGENT_TOKEN=<your-token>
Environment=SERVERHUB_URL=http://<your-serverhub-host>:4000

[Install]
WantedBy=multi-user.target
```

```bash
systemctl daemon-reload
systemctl enable --now serverhub-agent
```

## Notes

- `uptimeSec` reports **host** uptime (the previous Node.js agent reported the agent process uptime).
- Metrics are collected with [gopsutil](https://github.com/shirou/gopsutil) (`cpu`, `mem`, `disk`, `net`, `load`, `host`) and POSTed to `/server-hub/api/agent/heartbeat` and `/server-hub/api/agent/metrics` with `Authorization: Bearer <token>`.
- Live reload during development: `air` (see `.air.toml`).
