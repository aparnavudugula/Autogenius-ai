$f1 = "2021 " + [char]0x160 + "koda Slavia 1.5 TSI Style (India) front view.png"
$f2 = 'Mahindra Thar SUV in "Red Rage" color at Ashiana Brahmanda, East Singbhum India (Ank Kumar, Infosys limited) 01.jpg'
$f3 = "2023 Mahindra XUV 400 EL EV , Ashiana Brahmananda, Jamshedpur, Jharkhand, India ( Ank Kumar, Infosys Limited ) 01.jpg"
$f4 = "OLA S1 Pro Gen 1 Electric Scooter.jpg"
$f5 = "Toyota Urban Cruiser Hyryder, Goa, India.jpg"
$f6 = "2019 Tata Tiago XZ (front view) (pre-facelift).jpg"
$f7 = "Maruti Suzuki Dzire VXi VVT (front).JPG"
$tests = @($f1, $f2, $f3, $f4, $f5, $f6, $f7)
Write-Output "count: $($tests.Count)"
foreach ($f in $tests) {
  $u = "https://commons.wikimedia.org/wiki/Special:FilePath/" + [uri]::EscapeDataString($f) + "?width=900"
  try {
    $r = Invoke-WebRequest -Method Head -UseBasicParsing $u -TimeoutSec 25
    Write-Output "OK $($r.StatusCode) | $f"
  } catch { Write-Output "BAD | $f" }
}
