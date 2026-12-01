# 启动本地开发服务器（带热更新），地址 http://127.0.0.1:5588/
# 用法：在 PowerShell 里执行  .\start-dev.ps1
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $root

# 1) 找 Node.js：优先用本机已配置的 node，其次用 DSH 自带的运行时
$node = (Get-Command node -ErrorAction SilentlyContinue).Source
if (-not $node) { throw '找不到 Node.js，请先安装 Node 18+ 并加入 PATH' }
if (-not (Test-Path $node)) { throw '找不到 Node.js，请先安装 Node 18+ 后重试' }

# 2) 把临时目录指到工程内，避免系统临时目录权限问题导致 esbuild 删不掉临时文件
$env:TEMP = Join-Path $root '.tmp'
$env:TMP = $env:TEMP
New-Item -ItemType Directory -Force -Path $env:TEMP | Out-Null

Write-Host "启动 Snavigation 开发服务器 ..." -ForegroundColor Cyan
Write-Host "Node: $node" -ForegroundColor DarkGray
& $node 'node_modules\vite\bin\vite.js' --config vite.local.config.js
