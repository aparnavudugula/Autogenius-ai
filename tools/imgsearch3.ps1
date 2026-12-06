$H = @{ "User-Agent" = "AutoGeniusAI/1.0 (student project; contact: dev@example.com)" }
$queries = [ordered]@{
  "Ather"   = "Ather Energy"
  "Thar"    = "Mahindra Thar LX"
  "Scorpio" = "Mahindra Scorpio N 2022 India"
  "Toyota emblem" = "Toyota car emblem"
  "Hyundai logo" = "Hyundai Motor Company logo"
  "Suzuki logo" = "Suzuki Motor Corporation logo"
  "Honda logo"  = "Honda Motor Company logo"
  "Tata logo"   = "Tata Motors logo"
  "Mahindra logo" = "Mahindra logo"
  "Kia logo"    = "Kia Motors logo"
  "Yamaha logo" = "Yamaha Motor Company logo"
  "Royal Enfield logo" = "Royal Enfield logo"
  "Bajaj logo" = "Bajaj Auto logo"
  "TVS logo"   = "TVS Motor Company logo"
  "Hero logo"  = "Hero MotoCorp logo"
  "MG logo"    = "MG Motor logo"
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
