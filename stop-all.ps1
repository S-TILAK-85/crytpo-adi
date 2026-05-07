$ports = @(5000, 3000)
$seen = @{}

$netTcp = Get-Command -Name Get-NetTCPConnection -ErrorAction SilentlyContinue

foreach ($port in $ports) {
  if ($netTcp) {
    $connections = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
    foreach ($conn in $connections) {
      $pid = $conn.OwningProcess
      if ($pid -and -not $seen[$pid]) {
        Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
        $seen[$pid] = $true
      }
    }
  } else {
    $lines = netstat -ano | Select-String ":$port "
    foreach ($line in $lines) {
      $parts = ($line -split "\s+") | Where-Object { $_ -ne "" }
      $pid = $parts[-1]
      if ($pid -match "^\d+$" -and -not $seen[$pid]) {
        Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
        $seen[$pid] = $true
      }
    }
  }
}

if ($seen.Count -eq 0) {
  Write-Host "No processes found on ports 5000 or 3000."
}
