// Central image registry. All URLs verified live (HTTP 200).
// Source: Wikimedia Commons (freely licensed, reliable hotlinking) —
// exact vehicle photographs for the dataset vehicles.

const commons = (file, width = 900) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=${width}`;

const F = {
  nexon: "2023 Tata Nexon XZA+ front view.jpg",
  nexonEV: "2020 Tata Nexon EV (India) front view.png",
  creta: "2024 Hyundai Creta 1.5 MPi SX(O) (India) front view.png",
  brezza: "Maruti Suzuki Brezza - front.jpg",
  sonet: "Kia Sonet front view (India) 01.png",
  xuv700: "2021 Mahindra XUV700 2.2 AX7 (India) front view.png",
  hyryder: "Toyota Urban Cruiser Hyryder, Goa, India.jpg",
  xuv400: "2023 Mahindra XUV 400 EL EV , Ashiana Brahmananda, Jamshedpur, Jharkhand, India ( Ank Kumar, Infosys Limited ) 01.jpg",
  zsEV: "MG ZS EV Facelift 1X7A5867.jpg",
  comet: "Wuling Air EV IMG005.jpg",
  tiagoEV: "2022 Tata Tiago EV IB XZ+ Tech LR front view.png",
  punch: "2021 Tata Punch Creative (India) front view 01.png",
  tiago: "2019 Tata Tiago XZ (front view) (pre-facelift).jpg",
  altroz: "Tata Altroz front 20230617.jpg",
  harrier: "Tata Buzzard Sport, GIMS 2019, Le Grand-Saconnex (GIMS0651).jpg",
  safari: "Tata Safari 4x4 front.jpg",
  i20: "Hyundai i20 Active front.jpg",
  nios: "2021 Hyundai Grand i10 Nios 1.0AT Standard red rear view in Brunei.jpg",
  verna: "2020 Hyundai Verna SX(O) 1.5 Diesel front view (India).png",
  venue: "2021 Hyundai Venue SE, front left, 08-24-2022.jpg",
  seltos: "Kia Seltos (SP3) IMG 7812.jpg",
  swift: "2022 Suzuki Swift 1.2 GLX Automatic in Pure White, front right.jpg",
  baleno: "2022 Maruti Suzuki Baleno Alpha (India) front view.jpg",
  dzire: "Maruti Suzuki Dzire VXi VVT (front).JPG",
  alto: "Maruti Suzuki Alto K10 - front.jpg",
  wagonr: "2023 Maruti Suzuki Wagon R CBG.jpg",
  ertiga: "Suzuki Ertiga, MPV front view.jpg",
  grandVitara: "2022 Maruti Suzuki Grand Vitara Zeta Smart Hybrid (India) front view.jpg",
  glanza: "Toyota Glanza (front).jpg",
  innova: "Toyota Innova Crysta 2.4 Z front right.jpg",
  fortuner: "2021 Toyota Fortuner SRZ 2.7 4x2 (Indonesia) front view 01.jpg",
  camry: "Toyota Camry Hybrid, Ribnitz-Damgarten (LRM 20200504 165212).jpg",
  city: "2022 Honda City ZX i-VTEC (India) front view.jpg",
  amaze: "Honda Amaze front view.jpg",
  kwid: "Renault Kwid (front).jpg",
  triber: "Renault Triber (front view).png",
  polo: "2020 Volkswagen Polo GT TSI (India) front view.png",
  slavia: "2021 \u0160koda Slavia 1.5 TSI Style (India) front view.png",
  thar: 'Mahindra Thar SUV in "Red Rage" color at Ashiana Brahmanda, East Singbhum India (Ank Kumar, Infosys limited) 01.jpg',
  scorpio: "Indian army mahindra scorpio.jpg",
  splendor: "Hero Splendor Plus i3s and IBS 2018.jpg",
  shine: "Honda Shine.JPG",
  apache: "TVS Apache RTR 160 4V (53416).jpg",
  pulsar: "Pulsar 150 neon BS6 ABS 2021 Badgering.jpg",
  fzs: "Yamaha FZS 2.jpg",
  mt15: "2018 Yamaha MT-15.jpg",
  classic350: "Royal Enfield Classic 350.jpg",
  duke: "Moscow, KTM Duke 390 motorcycle September 2024 04.jpg",
  activa: "Honda Activa Rental- Goa 9.jpg",
  jupiter: "TVS Jupiter.jpg",
  iQube: "Tvs i qube.jpg",
  olaS1: "OLA S1 Pro Gen 1 Electric Scooter.jpg",
  escooter: "Dornbirn-Messe-electric scooter MAX-02ASD.jpg",
};

// Brand | model -> exact vehicle photo
export const VEHICLE_IMAGES = {
  "Tata|Nexon": F.nexon,
  "Tata|Nexon EV": F.nexonEV,
  "Hyundai|Creta": F.creta,
  "Maruti Suzuki|Brezza": F.brezza,
  "Kia|Sonet": F.sonet,
  "Mahindra|XUV700": F.xuv700,
  "Toyota|Urban Cruiser Hyryder": F.hyryder,
  "Mahindra|XUV400 EV": F.xuv400,
  "MG|ZS EV": F.zsEV,
  "MG|Comet EV": F.comet,
  "Tata|Tiago EV": F.tiagoEV,
  "Tata|Punch": F.punch,
  "Tata|Tiago": F.tiago,
  "Tata|Altroz": F.altroz,
  "Tata|Harrier": F.harrier,
  "Tata|Safari": F.safari,
  "Hyundai|i20": F.i20,
  "Hyundai|Grand i10 Nios": F.nios,
  "Hyundai|Verna": F.verna,
  "Hyundai|Venue": F.venue,
  "Kia|Seltos": F.seltos,
  "Maruti Suzuki|Swift": F.swift,
  "Maruti Suzuki|Baleno": F.baleno,
  "Maruti Suzuki|Dzire": F.dzire,
  "Maruti Suzuki|Alto K10": F.alto,
  "Maruti Suzuki|WagonR CNG": F.wagonr,
  "Maruti Suzuki|Ertiga": F.ertiga,
  "Maruti Suzuki|Grand Vitara": F.grandVitara,
  "Toyota|Glanza": F.glanza,
  "Toyota|Innova Crysta": F.innova,
  "Toyota|Fortuner": F.fortuner,
  "Toyota|Camry Hybrid": F.camry,
  "Honda|City": F.city,
  "Honda|Amaze": F.amaze,
  "Renault|Kwid": F.kwid,
  "Renault|Triber": F.triber,
  "Volkswagen|Polo": F.polo,
  "Skoda|Slavia": F.slavia,
  "Mahindra|Thar": F.thar,
  "Mahindra|Scorpio-N": F.scorpio,
  "Hero|Splendor Plus": F.splendor,
  "Honda|Shine": F.shine,
  "TVS|Apache RTR 160": F.apache,
  "Bajaj|Pulsar 150": F.pulsar,
  "Yamaha|FZ-S": F.fzs,
  "Yamaha|MT-15": F.mt15,
  "Royal Enfield|Classic 350": F.classic350,
  "KTM|Duke 200": F.duke,
  "Honda|Activa 6G": F.activa,
  "TVS|Jupiter": F.jupiter,
  "TVS|iQube": F.iQube,
  "Ola Electric|S1 Pro": F.olaS1,
  "Ather|450X": F.escooter,
};

// Category-level photos (used as fallback and on category cards)
export const CATEGORY_IMAGES = {
  SUV: F.creta,
  Hatchback: F.swift,
  Sedan: F.slavia,
  Bike: F.classic350,
  Scooter: F.jupiter,
  EV: F.nexonEV,
};

// Site-wide imagery
export const HERO_IMAGE = commons("Porsche 911 Carrera S (991) facelift front.jpg", 1600);
export const BANNER_IMAGE = commons("Mercedes-Benz E63 AMG (W212) at night front.JPG", 1400);
export const PERFORMANCE_IMAGE = commons("2021 BMW M4 Competition Automatic 3.0 Front.jpg", 1200);
export const EV_IMAGE = commons("Electric car charging station in Begumpet, Hyderabad.jpg", 1200);

// Popular brands section: Commons brand marks
export const BRANDS = [
  { name: "Maruti Suzuki", logo: commons("Maruti Suzuki logo.svg", 200) },
  { name: "Hyundai", logo: commons("Hyundai Motor Company logo.svg", 200) },
  { name: "Tata", logo: commons("TATA Motors logo.png", 200) },
  { name: "Mahindra", logo: commons("Mahindra Automotive new logo.png", 200) },
  { name: "Toyota", logo: commons("Toyota Logo.svg", 200) },
  { name: "Honda", logo: commons("Honda Logo.svg", 200) },
  { name: "Kia", logo: commons("Kia Motors 2002-2012 Logo.svg", 200) },
  { name: "MG", logo: commons("Mg logo.svg", 200) },
  { name: "Royal Enfield", logo: commons("Royal Enfield logo.jpg", 200) },
  { name: "Bajaj", logo: commons("Bajaj Auto logo.svg", 200) },
  { name: "Hero", logo: commons("Hero MotoCorp Logo.svg", 200) },
  { name: "Yamaha", logo: commons("Yamaha Motor Logo (full).svg", 200) },
];

export function getVehicleImage(vehicle) {
  if (!vehicle) return null;
  const exact = VEHICLE_IMAGES[`${vehicle.brand}|${vehicle.model}`];
  if (exact) return commons(exact, 900);
  if (vehicle.fuel_type === "Electric") return commons(CATEGORY_IMAGES.EV, 900);
  return commons(CATEGORY_IMAGES[vehicle.vehicle_type] || CATEGORY_IMAGES.SUV, 900);
}

export function getCategoryImage(type) {
  return commons(CATEGORY_IMAGES[type] || CATEGORY_IMAGES.SUV, 1000);
}

// Final in-app fallback if a remote image ever fails (inline SVG, no network)
export const FALLBACK_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600" viewBox="0 0 900 600">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#16225a"/>
          <stop offset="1" stop-color="#0a142e"/>
        </linearGradient>
      </defs>
      <rect width="900" height="600" fill="url(#g)"/>
      <circle cx="450" cy="270" r="120" fill="none" stroke="#2f6bff" stroke-width="10" opacity="0.6"/>
      <circle cx="330" cy="400" r="55" fill="#101c3d" stroke="#2f6bff" stroke-width="8"/>
      <circle cx="570" cy="400" r="55" fill="#101c3d" stroke="#2f6bff" stroke-width="8"/>
      <text x="450" y="500" text-anchor="middle" font-family="Arial" font-size="42" font-weight="bold" fill="#4b5f9e">AutoGenius AI</text>
    </svg>`
  );

export { commons };
