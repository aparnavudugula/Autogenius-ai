$H = @{ "User-Agent" = "AutoGeniusAI/1.0 (student project; contact: dev@example.com)" }
$queries = [ordered]@{
  "Ather 450X"   = "Ather scooter electric"
  "Maruti Swift"  = "Suzuki Swift 2022 front"
  "Tata Harrier" = "Tata Harrier"
  "Maruti Ertiga" = "Suzuki Ertiga front"
  "Mahindra Thar" = "Mahindra Thar 2020"
  "Scorpio N"     = "Mahindra Scorpio N"
  "Grand i10"     = "Hyundai Grand i10 Nios"
  "Maruti Fronx-style Brezza" = "Maruti Suzuki Vitara Brezza"
  "Dzire sedan"  = "Maruti Suzuki Dzire"
  "Innova"       = "Toyota Innova"
  "Tata Safari"  = "Tata Safari 2021"
}
Start-Sleep 3
foreach ($k in $queries.Keys) {
  $q = [uri]::EscapeDataString($queries[$k])
  try {
    $r = Invoke-RestMethod "https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=$q&srnamespace=6&srlimit=4&format=json" -Headers $H -TimeoutSec 20
    $titles = $r.query.search.title
    Write-Output "$k => $($titles -join ' | ')"
  } catch { Write-Output "$k => FAIL: $($_.Exception.Message)" }
  Start-Sleep 2
}
