$repoRoot = $PSScriptRoot
$frontendDir = Join-Path $repoRoot "frontend"

if (!(Test-Path $frontendDir)) {
  Write-Error "Frontend folder not found: $frontendDir"
  exit 1
}

$command = "Set-Location `"$frontendDir`"; npm start"
Start-Process -FilePath "powershell" -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-Command", $command -WorkingDirectory $frontendDir
