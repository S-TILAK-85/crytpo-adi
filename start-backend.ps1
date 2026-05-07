$repoRoot = $PSScriptRoot
$backendDir = Join-Path $repoRoot "backend"
$parentDir = Split-Path $repoRoot -Parent

if (!(Test-Path $backendDir)) {
  Write-Error "Backend folder not found: $backendDir"
  exit 1
}

$pythonCandidates = @(
  (Join-Path $repoRoot ".venv\Scripts\python.exe")
  (Join-Path $repoRoot "venv\Scripts\python.exe")
  (Join-Path $parentDir ".venv\Scripts\python.exe")
)

$pythonExe = $pythonCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $pythonExe) {
  Write-Error "Python venv not found. Create one at .venv or venv."
  exit 1
}

$command = "Set-Location `"$backendDir`"; & `"$pythonExe`" app.py"
Start-Process -FilePath "powershell" -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-Command", $command -WorkingDirectory $backendDir
