$H = @{ "User-Agent" = "AutoGeniusAI/1.0 (student project; contact: dev@example.com)" }
$queries = [ordered]@{
  "Ather 450X"     = "Ather 450X"
  "Tata Nexon"     = "Tata Nexon front"
  "Mahindra XUV700" = "Mahindra XUV700"
  "Mahindra XUV400" = "Mahindra XUV400"
  "TVS Apache"      = "TVS Apache RTR"
  "Yamaha MT-15"   = "Yamaha MT-15"
  "Kia Sonet"      = "Kia Sonet"
  "KTM Duke"       = "KTM Duke"
  "Ola S1"         = "Ola S1 scooter"
  "Maruti Swift"   = "Maruti Suzuki Swift 2022"
  "Tata Tiago"     = "Tata Tiago front"
  "Hyundai i20"    = "Hyundai i20 front"
  "Tata Punch"     = "Tata Punch"
  "Tata Harrier"   = "Tata Harrier front"
  "Toyota Fortuner" = "Toyota Fortuner front"
  "Mahindra Thar"  = "Mahindra Thar front"
  "Honda City"     = "Honda City India front"
  "Honda Amaze"    = "Honda Amaze front"
  "Renault Kwid"   = "Renault Kwid front"
  "Tata Safari"    = "Tata Safari 2021 front"
  "Maruti Ertiga"  = "Maruti Suzuki Ertiga front"
  "Maruti Alto"    = "Maruti Suzuki Alto K10"
  "Hyundai Verna"  = "Hyundai Verna front"
  "Skoda Slavia"   = "Skoda Slavia"
  "VW Polo"        = "Volkswagen Polo India front"
  "Kia Seltos"     = "Kia Seltos front"
  "MG Comet"       = "MG Comet EV"
  "Tata Altroz"    = "Tata Altroz front"
  "Maruti WagonR"  = "Maruti Suzuki Wagon R"
  "Mahindra Scorpio" = "Mahindra Scorpio N front"
  "Toyota Innova"  = "Toyota Innova Crysta front"
  "Hero Splendor"  = "Hero Splendor Plus"
  "Honda Shine"    = "Honda Shine"
  "Yamaha FZ"      = "Yamaha FZS"
  "TVS iQube"      = "TVS iQube"
  "Maruti Dzire"   = "Maruti Suzuki Dzire front"
  "Maruti Baleno"  = "Maruti Suzuki Baleno front"
  "Maruti Grand Vitara" = "Maruti Suzuki Grand Vitara front"
  "Toyota Glanza"  = "Toyota Glanza"
  "Hyundai Venue"  = "Hyundai Venue front"
  "Toyota Camry"   = "Toyota Camry hybrid front"
  "Renault Triber" = "Renault Triber front"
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
