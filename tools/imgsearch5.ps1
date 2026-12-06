$H = @{ "User-Agent" = "AutoGeniusAI/1.0 (student project; contact: dev@example.com)" }
$queries = [ordered]@{
  "Porsche"   = "Porsche 911 Carrera front 2021"
  "Mercedes"  = "Mercedes-Benz AMG front night"
  "BMW M"     = "BMW M4 front"
  "EV charge" = "electric car charging station"
  "e-scooter" = "electric scooter side"
  "motorcycle hero" = "motorcycle sunset road"
  "Ather alt" = "Ather 450 scooter India"
}
Start-Sleep 3
foreach ($k in $queries.Keys) {
  $q = [uri]::EscapeDataString($queries[$k])
  try {
    $r = Invoke-RestMethod "https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=$q&srnamespace=6&srlimit=4&format=json" -Headers $H -TimeoutSec 20
    $titles = $r.query.search.title
    Write-Output "$k => $($titles -join ' | ')"
  } catch { Write-Output "$k => FAIL" }
  Start-Sleep 2
}
