# Kiosk launcher (Windows) — PowerShell 脚本，启动 Edge/Chrome --kiosk --app。
#
# 使用:   powershell -ExecutionPolicy Bypass -File .\scripts\kiosk-win.ps1 [URL]
param(
  [string]$Url = $env:KIOSK_URL
)

if ([string]::IsNullOrWhiteSpace($Url)) { $Url = "http://localhost:3000" }

$profile = Join-Path $env:TEMP "honors-kiosk-profile"
New-Item -ItemType Directory -Force -Path $profile | Out-Null

$candidates = @(
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "$env:ProgramFiles (x86)\Google\Chrome\Application\chrome.exe",
  "$env:ProgramFiles (x86)\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe"
)

$browser = $null
foreach ($c in $candidates) {
  if (Test-Path $c) { $browser = $c; break }
}

if (-not $browser) { Write-Error "未找到 Chrome / Edge。"; exit 1 }

$argsList = @(
  "--kiosk",
  "--app=$Url",
  "--user-data-dir=$profile",
  "--no-first-run",
  "--no-default-browser-check",
  "--disable-features=TranslateUI",
  "--autoplay-policy=no-user-gesture-required",
  "--start-fullscreen"
)

Start-Process -FilePath $browser -ArgumentList $argsList
