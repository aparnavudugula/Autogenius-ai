$H = @{ "User-Agent" = "AutoGeniusAI/1.0 (student project)" }
$commons = @(
  "2023 Tata Nexon XZA+ front view.jpg",
  "2020 Tata Nexon EV (India) front view.png",
  "2024 Hyundai Creta 1.5 MPi SX(O) (India) front view.png",
  "Maruti Suzuki Brezza - front.jpg",
  "Kia Sonet front view (India) 01.png",
  "2021 Mahindra XUV700 2.2 AX7 (India) front view.png",
  "Toyota Urban Cruiser Hyryder, Goa, India.jpg",
  "2023 Mahindra XUV 400 EL EV , Ashiana Brahmananda, Jamshedpur, Jharkhand, India ( Ank Kumar, Infosys Limited ) 01.jpg",
  "MG ZS EV Facelift 1X7A5867.jpg",
  "Wuling Air EV IMG005.jpg",
  "2022 Tata Tiago EV IB XZ+ Tech LR front view.png",
  "2021 Tata Punch Creative (India) front view 01.png",
  "2019 Tata Tiago XZ (front view) (pre-facelift).jpg",
  "Tata Altroz front 20230617.jpg",
  "Tata Buzzard Sport, GIMS 2019, Le Grand-Saconnex (GIMS0651).jpg",
  "Tata Safari 4x4 front.jpg",
  "Hyundai i20 Active front.jpg",
  "2021 Hyundai Grand i10 Nios 1.0AT Standard red rear view in Brunei.jpg",
  "2020 Hyundai Verna SX(O) 1.5 Diesel front view (India).png",
  "2021 Hyundai Venue SE, front left, 08-24-2022.jpg",
  "Kia Seltos (SP3) IMG 7812.jpg",
  "2022 Suzuki Swift 1.2 GLX Automatic in Pure White, front right.jpg",
  "2022 Maruti Suzuki Baleno Alpha (India) front view.jpg",
  "Maruti Suzuki Dzire VXi VVT (front).JPG",
  "Maruti Suzuki Alto K10 - front.jpg",
  "2023 Maruti Suzuki Wagon R CBG.jpg",
  "Suzuki Ertiga, MPV front view.jpg",
  "2022 Maruti Suzuki Grand Vitara Zeta Smart Hybrid (India) front view.jpg",
  "Toyota Glanza (front).jpg",
  "Toyota Innova Crysta 2.4 Z front right.jpg",
  "2021 Toyota Fortuner SRZ 2.7 4x2 (Indonesia) front view 01.jpg",
  "Toyota Camry Hybrid, Ribnitz-Damgarten (LRM 20200504 165212).jpg",
  "2022 Honda City ZX i-VTEC (India) front view.jpg",
  "Honda Amaze front view.jpg",
  "Renault Kwid (front).jpg",
  "Renault Triber (front view).png",
  "2020 Volkswagen Polo GT TSI (India) front view.png",
  "2021 \u0160koda Slavia 1.5 TSI Style (India) front view.png",
  "Mahindra Thar SUV in `"Red Rage`" color at Ashiana Brahmanda, East Singbhum India (Ank Kumar, Infosys limited) 01.jpg",
  "Indian army mahindra scorpio.jpg",
  "Hero Splendor Plus i3s and IBS 2018.jpg",
  "Honda Shine.JPG",
  "TVS Apache RTR 160 4V (53416).jpg",
  "Pulsar 150 neon BS6 ABS 2021 Badgering.jpg",
  "Yamaha FZS 2.jpg",
  "2018 Yamaha MT-15.jpg",
  "Royal Enfield Classic 350.jpg",
  "Moscow, KTM Duke 390 motorcycle September 2024 04.jpg",
  "Honda Activa Rental- Goa 9.jpg",
  "TVS Jupiter.jpg",
  "Tvs i qube.jpg",
  "OLA S1 Pro Gen 1 Electric Scooter.jpg",
  # brand logos
  "Maruti Suzuki logo.svg",
  "Hyundai Motor Company logo.svg",
  "TATA Motors logo.png",
  "Mahindra Automotive new logo.png",
  "Toyota Logo.svg",
  "Honda Logo.svg",
  "Kia Motors 2002-2012 Logo.svg",
  "Mg logo.svg",
  "Royal Enfield logo.jpg",
  "Bajaj Auto logo.svg",
  "Hero MotoCorp Logo.svg",
  "Yamaha Motor Logo (full).svg",
  "OLA Electric logo.svg"
)
foreach ($f in $commons) {
  $u = "https://commons.wikimedia.org/wiki/Special:FilePath/" + [uri]::EscapeDataString($f) + "?width=900"
  try {
    $r = Invoke-WebRequest -Method Head -UseBasicParsing $u -Headers $H -TimeoutSec 25
    Write-Output "OK($($r.StatusCode)) $f"
  } catch { Write-Output "BAD $f : $($_.Exception.Message)" }
  Start-Sleep -Milliseconds 400
}
$unsplash = @(
  "photo-1503376780353-7e6692767b70",
  "photo-1552519507-da3b142c6e3d",
  "photo-1618843479313-40f8afb4b4d2",
  "photo-1603584173870-7f23fdae1b7a",
  "photo-1560958089-b8a1929cea89",
  "photo-1593941707882-a5bba14938c7",
  "photo-1558981403-cd2d2a0b0e2e",
  "photo-1558980664-25066f10d80b",
  "photo-1571613316887-6f8d5cbf7ef7",
  "photo-1533473359331-0135ef1c367c",
  "photo-1549317661-bd32c8ce0db2",
  "photo-1542282088-fe8426682b8f",
  "photo-1606664517132-8de78a9c1f62",
  "photo-1519641471654-76ce0107ad1b",
  "photo-1521560765768-31ab520775a8",
  "photo-1571068316344-75bc76f77890",
  "photo-1583121274602-3e2820c69888",
  "photo-1555215695-3004980ad54e"
)
foreach ($p in $unsplash) {
  $u = "https://images.unsplash.com/$p?w=1200&q=80"
  try {
    $r = Invoke-WebRequest -Method Head -UseBasicParsing $u -TimeoutSec 25
    Write-Output "OK($($r.StatusCode)) unsplash $p"
  } catch { Write-Output "BAD unsplash $p" }
}
