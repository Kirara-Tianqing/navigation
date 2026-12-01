# 构建生产版本到 dist/（纯静态文件，可直接丢到任意静态服务器）
# 用法：在 PowerShell 里执行  .\build.ps1
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $root

$node = (Get-Command node -ErrorAction SilentlyContinue).Source
if (-not $node) { throw '找不到 Node.js，请先安装 Node 18+ 并加入 PATH' }
if (-not (Test-Path $node)) { throw '找不到 Node.js，请先安装 Node 18+ 后重试' }

$env:TEMP = Join-Path $root '.tmp'
$env:TMP = $env:TEMP
New-Item -ItemType Directory -Force -Path $env:TEMP | Out-Null

Write-Host "构建中 ..." -ForegroundColor Cyan
& $node 'node_modules\vite\bin\vite.js' build --config vite.local.config.js
Write-Host "构建完成，产物在 dist\ 目录" -ForegroundColor Green
