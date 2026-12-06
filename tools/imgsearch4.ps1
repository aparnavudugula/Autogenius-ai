$H = @{ "User-Agent" = "AutoGeniusAI/1.0 (student project; contact: dev@example.com)" }
$queries = [ordered]@{
  "Ather 450"  = "Ather 450"
  "Thar"       = "Mahindra Thar SUV"
  "Scorpio"    = "Mahindra Scorpio N"
  "Kia new"    = "Kia logo 2021"
  "Maruti logo" = "Maruti Suzuki logo"
  "Volkswagen logo" = "Volkswagen logo"
  "Skoda logo" = "Skoda Auto logo"
  "KTM logo"   = "KTM logo"
  "Ola logo"   = "Ola Electric logo"
  "Renault logo" = "Renault logo"
}
Start-Sleep 3
foreach ($k in $queries.Keys) {
  $q = [uri]::EscapeDataString($queries[$k])
  try {
    $r = Invoke-RestMethod "https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=$q&srnamespace=6&srlimit=3&format=json" -Headers $H -TimeoutSec 20
    $titles = $r.query.search.title
    Write-Output "$k => $($titles -join ' | ')"
  } catch { Write-Output "$k => FAIL" }
  Start-Sleep 2
}
