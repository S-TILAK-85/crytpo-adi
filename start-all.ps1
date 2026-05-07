$repoRoot = $PSScriptRoot

& (Join-Path $repoRoot "start-backend.ps1")
& (Join-Path $repoRoot "start-frontend.ps1")
