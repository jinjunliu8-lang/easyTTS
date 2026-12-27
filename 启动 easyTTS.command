#!/bin/zsh
set -euo pipefail
cd -- "${0:A:h}"

if [[ ! -x .venv/bin/python || ! -s models/kokoro-v1.0.onnx || ! -s models/voices-v1.0.bin ]]; then
  export PATH="$PATH:$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin"
  if ! command -v uv >/dev/null; then
    print -u2 "请先安装 uv（https://docs.astral.sh/uv/getting-started/installation/）。"
    exit 1
  fi
  uv venv --allow-existing --python 3.12
  uv pip install --python .venv/bin/python 'kokoro-onnx==0.6.0'
  mkdir -p models
  for file in kokoro-v1.0.onnx voices-v1.0.bin; do
    [[ -s "models/$file" ]] && continue
    curl -fLsS --retry 2 -o "models/$file.part" \
      "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1/$file"
    mv -- "models/$file.part" "models/$file"
  done
fi

label="local.easytts.kokoro"
domain="gui/$(id -u)"
plist="$HOME/Library/LaunchAgents/$label.plist"
logdir="$HOME/Library/Logs/easyTTS"
mkdir -p -- "${plist:h}" "$logdir"
.venv/bin/python - "$plist" "$logdir" "$label" <<'PY'
import plistlib
import sys
from pathlib import Path

plist, logdir, label = sys.argv[1:]
root = Path.cwd()
settings = {
    "Label": label,
    "ProgramArguments": [str(root / ".venv/bin/python"), str(root / "server.py")],
    "WorkingDirectory": str(root),
    "RunAtLoad": True,
    "StandardOutPath": f"{logdir}/service.log",
    "StandardErrorPath": f"{logdir}/service.log",
}
target = Path(plist)
new = plistlib.dumps(settings)
if target.exists() and target.read_bytes() != new:
    raise SystemExit(f"已有 easyTTS 服务配置指向其他路径，请先检查 {plist}")
target.write_bytes(new)
PY

if ! launchctl print "$domain/$label" >/dev/null 2>&1; then
  launchctl bootstrap "$domain" "$plist"
else
  launchctl kickstart "$domain/$label"
fi

for attempt in {1..30}; do
  if curl -fsS --max-time 1 "http://127.0.0.1:8765/health" >/dev/null 2>&1; then
    print "easyTTS 已启动。加载扩展后，刷新 ChatGPT 网页即可使用。"
    exit 0
  fi
  sleep 1
done
print -u2 "easyTTS 未能启动。请检查日志 $logdir/service.log"
exit 1
