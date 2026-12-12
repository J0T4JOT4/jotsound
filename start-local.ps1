$ErrorActionPreference = 'Stop'
$port = 8000
$python = Get-Command py -ErrorAction SilentlyContinue
if (-not $python) { $python = Get-Command python -ErrorAction SilentlyContinue }
if (-not $python) { throw 'Instala Python para servir JOTSOUND en tu red local.' }

$ip = Get-NetIPConfiguration -ErrorAction SilentlyContinue |
  Where-Object { $_.NetAdapter.Status -eq 'Up' -and $_.IPv4DefaultGateway } |
  ForEach-Object { $_.IPv4Address.IPAddress } |
  Where-Object { $_ -match '^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)' } |
  Select-Object -First 1
if (-not $ip) { throw 'No encuentro una red IPv4 privada. Conecta la PC a una Wi-Fi privada de confianza.' }

Write-Host ''
Write-Host 'JOTSOUND está disponible en esta red.' -ForegroundColor Yellow
Write-Host "En tu teléfono abre: http://${ip}:${port}" -ForegroundColor Cyan
Write-Host 'Conecta el teléfono a la misma Wi-Fi de confianza y deja esta ventana abierta.'
Write-Host 'Pulsa Ctrl+C para detener el servidor.'
Write-Host ''
& $python.Source -m http.server $port --bind $ip --directory $PSScriptRoot

