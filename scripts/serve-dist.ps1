# 把已构建的 dist/ 用本地静态服务器跑起来（默认 http://127.0.0.1:5589/）
# 用法：在 PowerShell 里执行  .\serve-dist.ps1        （先执行 .\build.ps1 生成 dist）
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$dist = Join-Path $root 'dist'
if (-not (Test-Path $dist)) { throw 'dist 目录不存在，请先执行 .\build.ps1' }

$python = (Get-Command python -ErrorAction SilentlyContinue).Source
if (-not $python) { throw '找不到 Python，请安装 Python 3 后重试（也可用任意静态服务器托管 dist）' }
if (-not (Test-Path $python)) { throw '找不到 Python，请先安装 Python 3 后重试（也可以用任意静态服务器托管 dist）' }

Write-Host "静态服务器: http://127.0.0.1:5589/  (Ctrl+C 停止)" -ForegroundColor Cyan
& $python -m http.server 5589 --bind 127.0.0.1 --directory $dist
