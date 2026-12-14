import { assetUrl } from '../utils/assetUrl';

export const JOURNEY_STAGES = [
  {
    id: 'hero',
    t: 0.0,
    label: '01 · Arrival',
    title: 'Jaipur — The Royal Dimension',
    subtitle: 'Pink Sandstone Crown',
    description:
      'Founded in 1727 by Maharaja Sawai Jai Singh II on Shilpa Shastra principles, Jaipur rises in terracotta sandstone and ivory lime plaster.',
    align: 'center'
  },
  {
    id: 'gateway',
    t: 0.22,
    label: '02 · Pol Gateway',
    title: 'The Royal Pol & Processional Arch',
    subtitle: 'Threshold of Kings',
    description:
      'Monumental scalloped Mehrab arches, chhajja eaves, and brass-studded teak doors built wide enough for caparisoned royal elephants.',
    align: 'left'
  },
  {
    id: 'courtyard',
    t: 0.42,
    label: '03 · Charbagh',
    title: 'The Grand Charbagh Courtyard',
    subtitle: 'Symmetry & Reflection',
    description:
      'Fluted sandstone colonnades frame a mirror-still reflecting pool, cooling desert air before it enters the private pavilions.',
    align: 'right'
  },
  {
    id: 'jharokha',
    t: 0.62,
    label: '04 · Jharokha',
    title: 'Jharokhas & Lattice Breezeway',
    subtitle: 'Architecture of Wind',
    description:
      'Overhanging bangaldar canopies and geometric stone jali screens channel the Venturi breeze while sheltering the zenana from view.',
    align: 'left'
  },
  {
    id: 'darbar',
    t: 0.8,
    label: '05 · Darbar Hall',
    title: 'The Gilded Darbar & Mirror Hall',
    subtitle: 'Light as Material',
    description:
      'Polished Makrana marble, arasta floral frescoes, and crystal chandeliers turn a single oil flame into a constellation.',
    align: 'right'
  },
  {
    id: 'night',
    t: 0.98,
    label: '06 · Nocturne',
    title: 'Starlit Terrace & Chhatris',
    subtitle: 'The Palace at Night',
    description:
      'Amber diyas glow behind 953 jharokhas beneath the Aravalli sky. Drag anywhere to orbit and inspect the illuminated stonework.',
    align: 'left'
  }
];

export const HOTSPOTS = [
  {
    id: 'hs-pol',
    position: [4.2, 5.2, -16],
    title: 'Cusped Mehrab Arch',
    tag: 'Arch Morphology · 1727',
    detail:
      'Nine-foil scalloped intrados carved in Karauli pink sandstone, transferring lateral thrust into octagonal corner pilasters.'
  },
  {
    id: 'hs-pool',
    position: [-2.8, 1.3, -38],
    title: 'Evaporative Charbagh Basin',
    tag: 'Passive Cooling · Hydro-Architecture',
    detail:
      'Shallow Makrana marble water channels lower ambient courtyard temperatures by 4–6 °C through desert evaporative cooling.'
  },
  {
    id: 'hs-jali',
    position: [6.0, 4.4, -62],
    title: 'Venturi Jali & Jharokha',
    tag: 'Aerodynamic Screen · 1799',
    detail:
      'Narrow lattice apertures accelerate incoming gusts via the Venturi effect, cooling inner chambers without mechanical aid.'
  },
  {
    id: 'hs-darbar',
    position: [-4.5, 4.6, -88],
    title: 'Arasta Fresco & Makrana Floor',
    tag: 'Royal Craft · Pietra Dura',
    detail:
      'Lime-burnished araish plaster painted with mineral pigments meets hand-inlaid marble calibrated to reflect chandelier light.'
  }
];

export const MAIN_WELCOME = {
  rajasthani: 'खम्मा घणी हुकुम! पधारो म्हारे जयपुर के शाही महल में',
  english: 'Khamma Ghani Hukum — The Royal Guard welcomes you into the Sandstone Palace.'
};

const RAW_MONUMENTS = [
  {
    id: 'hawa',
    name: 'Hawa Mahal',
    subtitle: 'Palace of Winds',
    year: '1799',
    architect: 'Lal Chand Ustad',
    patron: 'Maharaja Sawai Pratap Singh',
    welcome: {
      rajasthani: 'खम्मा घणी सा! पधारो हवा महल — झरोखों की पवन नगरी में',
      english: 'Khamma Ghani Sa — Step behind the 953 breeze-catching jharokhas of Hawa Mahal.'
    },
    greetings: {
      entry: {
        rajasthani: 'खम्मा घणी सा! पधारो हवा महल के भीतरी आँगन में',
        english: 'Royal Courtyard Guard: Welcome into the hidden western courtyard of Hawa Mahal.'
      },
      inner: {
        rajasthani: 'हुकुम! आगे झरोखों की ठंडी बयार और शरद मंदिर पधारें',
        english: 'Zenana Sentry: Ascend toward the stained-glass jharokha gallery and Sharad Mandir.'
      }
    },
    cardImage: '/assets/hq_hawa.jpg',
    cardPosition: 'center 42%',
    summary:
      'A five-storey pyramidal crown of 953 carved sandstone jharokhas engineered as an aerodynamic wind-screen for the royal zenana.',
    stats: [
      { label: 'Jharokhas', value: '953' },
      { label: 'Elevation', value: '15.2 m' },
      { label: 'Footprint', value: '1,420 m²' }
    ],
    proptechSpec: 'KARAULI PINK SANDSTONE · PASSIVE -8°C VENTURI',
    zones: [
      {
        tag: 'COURTYARD ENTRY · 1799',
        title: 'Sireh Deori Courtyard',
        caption: 'Hawa Mahal has no grand street entrance; royal processions entered discreetly from the City Palace courtyard behind.',
        importance: 'Preserved strict royal zenana privacy while linking directly to the Maharaja’s palace complex.'
      },
      {
        tag: 'PALANQUIN RAMP',
        title: 'Sloped Ascent Without Stairs',
        caption: 'Instead of steep steps, broad red-ochre ramps wind upward so royal palanquins could glide smoothly between floors.',
        importance: 'Step-free circulation engineered specifically for ceremonial palkis and effortless air movement.'
      },
      {
        tag: 'VENTURI CLIMATE ENGINEERING',
        title: 'Stained-Glass Jharokha Gallery',
        caption: 'Hundreds of semi-octagonal bays with ruby, emerald, and amber glass accelerate desert breezes through narrow lattice slots.',
        importance: 'Natural Venturi cooling drops indoor temperatures by up to 8 °C during peak Jaipur summers.'
      },
      {
        tag: 'CROWN PAVILION',
        title: 'Sharad & Vichitra Mandirs',
        caption: 'Open marble-paved rooftop terraces crowned with gilded finials look out toward Jantar Mantar and Nahargarh.',
        importance: 'Autumn festival retreats designed as Krishna’s mukut (crown) against the Jaipur skyline.'
      },
      {
        tag: '3D ARCHITECTURAL FINALE · VENTURI MODEL',
        title: 'Crown of 953 Wind Chambers',
        caption: 'Observe the five ascending Mandirs in 3D cross-section as desert air accelerates through the jali screens and cools the interior.',
        importance: 'Zero-energy bioclimatic engineering: narrow tapered openings convert hot gusts into a cool indoor microclimate.'
      }
    ],
    timeline: [
      { year: '1799', title: 'Royal Commission', note: 'Sawai Pratap Singh & Lal Chand Ustad raise the five-storey pink sandstone crown.' },
      { year: '5 Tiers', title: 'Ascending Mandirs', note: 'Sharad, Ratan, Vichitra, Prakash, and Hawa Mandirs stepped back without stairs.' },
      { year: 'Venturi', title: 'Passive Air Conditioning', note: '953 jharokha lattices accelerate wind velocity to cool chambers by up to 8 °C.' }
    ],
    gallery: ['/assets/hq_hawa.jpg', '/assets/ex_hawa_courtyard.jpg', '/assets/plate_hawadet.jpg'],
    preloadTextures: [
      '/assets/pano_hawa.jpg',
      '/assets/hq_hawa.jpg',
      '/assets/ex_hawa_courtyard.jpg',
      '/assets/plate_hawadet.jpg'
    ]
  },
  {
    id: 'amber',
    name: 'Amber Fort',
    subtitle: 'The Hilltop Citadel',
    year: '1592',
    architect: 'Raja Man Singh I & Mirza Raja Jai Singh',
    patron: 'Kachwaha Rajput Dynasty',
    welcome: {
      rajasthani: 'खम्मा घणी! आमेर के अजेय दुर्ग और शीश महल में आपका स्वागत है',
      english: 'Khamma Ghani — Ascend the Aravalli ramparts into the mirrored halls of Sheesh Mahal.'
    },
    greetings: {
      entry: {
        rajasthani: 'खम्मा घणी! सूरज पोल और आमेर की प्राचीर पर आपका स्वागत है',
        english: 'Rampart Sentry: Welcome to the fortified Aravalli ascent above Maota Lake.'
      },
      inner: {
        rajasthani: 'हुकुम! गणेश पोल से पधारें — आगे दिव्य शीश महल है',
        english: 'Ganesh Pol Guard: Pass beneath the frescoed portal into the Maharaja’s mirrored hall.'
      }
    },
    cardImage: '/assets/hq_amber.jpg',
    cardPosition: 'center 50%',
    summary:
      'Rising from the Aravalli ridge above Maota Lake, Amber blends austere defensive ramparts with the dazzling mirror vaults of Sheesh Mahal.',
    stats: [
      { label: 'Begun', value: '1592' },
      { label: 'Campus', value: '4.0 Ha' },
      { label: 'UNESCO', value: '2013' }
    ],
    proptechSpec: 'MAKRANA MARBLE & RED SANDSTONE · 4 CHOWKS',
    zones: [
      {
        tag: 'DEFENSIVE CITADEL · 1592',
        title: 'Suraj Pol & Maota Ramparts',
        caption: 'Fortified sandstone battlements and kangura merlons march up the Aravalli ridge above emerald Maota Lake.',
        importance: 'Strategic hilltop command post protecting the Kachwaha capital before Jaipur was founded on the plains.'
      },
      {
        tag: 'PUBLIC AUDIENCE HALL',
        title: 'Diwan-i-Aam Colonnade',
        caption: 'Open pillared hall where double rows of red-sandstone and cream-marble shafts support carved elephant-bracket capitals.',
        importance: 'Earliest architectural fusion of Rajput carved stone brackets with Mughal hypostyle symmetry.'
      },
      {
        tag: 'ROYAL THRESHOLD',
        title: 'Ganesh Pol Painted Portal',
        caption: 'A three-storey triumphal archway painted with mineral pigments, flanking niches, and upper Suhag Mandir jali screens.',
        importance: 'Marked the boundary between public administration and the King’s private residential palaces.'
      },
      {
        tag: 'OPTICAL MARVEL',
        title: 'Sheesh Mahal (Mirror Palace)',
        caption: 'Thousands of convex Belgian glass mirrors set in sculpted stucco turn a single candle flame into a starry firmament.',
        importance: 'Allowed royal chambers to glow softly at night without smoking oil torches staining the ceiling.'
      },
      {
        tag: '3D HERITAGE FINALE · MIRROR CONSTELLATION',
        title: 'Citadel & Starlight Refraction',
        caption: 'A single brass diya flame rises beneath concentric 3D mirror rings above the Aravalli ridge relief, scattering light across the vault.',
        importance: 'Synthesized Rajput hilltop defense with delicate Mughal-Persian optical craftsmanship for 135 years before Jaipur’s founding.'
      }
    ],
    timeline: [
      { year: '1592', title: 'Fortress Begun', note: 'Raja Man Singh I initiates the Aravalli stone citadel above Maota Lake.' },
      { year: '1640', title: 'Mirza Raja Additions', note: 'Ganesh Pol frescoes and the convex-mirror Sheesh Mahal vault are perfected.' },
      { year: '2013', title: 'UNESCO Heritage', note: 'Inscribed among the Hill Forts of Rajasthan for military & palatial synthesis.' }
    ],
    gallery: [
      '/assets/hq_amber_palace.jpg',
      '/assets/ex_amber_diwan.jpg',
      '/assets/plate_ganesh.jpg',
      '/assets/plate_amerfort.jpg'
    ],
    preloadTextures: [
      '/assets/pano_amber.jpg',
      '/assets/pano_sheesh.jpg',
      '/assets/hq_amber_palace.jpg',
      '/assets/ex_amber_diwan.jpg',
      '/assets/plate_ganesh.jpg'
    ]
  },
  {
    id: 'city',
    name: 'City Palace',
    subtitle: 'Heart of Royal Jaipur',
    year: '1727',
    architect: 'Vidyadhar Bhattacharya & Sir Samuel Swinton Jacob',
    patron: 'Maharaja Sawai Jai Singh II',
    welcome: {
      rajasthani: 'खम्मा घणी हुकुम! पधारो चन्द्र महल व प्रीतम निवास चौक में',
      english: 'Khamma Ghani Hukum — Enter the seasonal gateways and royal Diwan-i-Khas of City Palace.'
    },
    greetings: {
      entry: {
        rajasthani: 'खम्मा घणी हुकुम! प्रीतम निवास चौक के शाही द्वारों में पधारें',
        english: 'Chowk Dwarpal: Welcome to the inner courtyard of the Four Seasons.'
      },
      inner: {
        rajasthani: 'सादर स्वागत हुकुम! आगे दीवान-ए-खास और सात मंज़िला चन्द्र महल है',
        english: 'Darbar Guard: Behold the silver Gangajalis and seven-storey Chandra Mahal.'
      }
    },
    cardImage: '/assets/hq_chandra.jpg',
    cardPosition: 'center 45%',
    summary:
      'The administrative and ceremonial core of the walled city, uniting the seven-storey Chandra Mahal with the seasonal gateways of Pritam Niwas Chowk.',
    stats: [
      { label: 'Founded', value: '1727' },
      { label: 'Chandra', value: '7 Storeys' },
      { label: 'Complex', value: '12.5 Ha' }
    ],
    proptechSpec: '9-SQUARE VASTU GRID · ARAISH LIME INLAY',
    zones: [
      {
        tag: 'VASTU HEART · 1727',
        title: 'Mubarak Mahal & Chowk Entry',
        caption: 'Occupying the central Brahma-sthana square of Vidyadhar Bhattacharya’s nine-square city plan.',
        importance: 'Anchored the entire grid of Jaipur with cosmic Vastu geometry and ceremonial axial vistas.'
      },
      {
        tag: 'SEASONAL ICONOGRAPHY',
        title: 'Pritam Niwas Four-Seasons Gates',
        caption: 'Four jewel-like painted doorways celebrate Autumn (Peacock), Summer (Lotus), Spring (Green Leheriya), and Winter (Rose).',
        importance: 'Masterwork of Jaipur fresco artistry symbolizing harmony between kingship and seasonal cycles.'
      },
      {
        tag: 'CEREMONIAL HALL',
        title: 'Diwan-i-Khas & Silver Gangajalis',
        caption: 'Open sandstone pavilion flanked by two 345-kg solid sterling silver urns crafted for Maharaja Madho Singh II.',
        importance: 'Holds the Guinness record for the world’s largest sterling silver vessels, forged without soldering.'
      },
      {
        tag: 'ROYAL RESIDENCE',
        title: 'Seven-Storey Chandra Mahal',
        caption: 'Ascending tiers — Sukh Niwas, Rang Mandir, Shobha Niwas, Chhavi Niwas, and Mukut Mandir — still fly the royal standard.',
        importance: 'Living architectural monument linking 18th-century Rajput statecraft with modern Jaipur.'
      },
      {
        tag: '3D VASTU MANDALA FINALE',
        title: 'The Nine-Square Cosmic Plan',
        caption: 'Watch Vidyadhar Bhattacharya’s nine-square Vastu Purusha grid ignite beneath the ascending seven tiers of Chandra Mahal.',
        importance: 'Positioned the palace in the central Brahma-sthana square to anchor Jaipur’s famous 1727 orthogonal street grid.'
      }
    ],
    timeline: [
      { year: '1727', title: 'Nine-Square Vastu Grid', note: 'Sawai Jai Singh II & Vidyadhar Bhattacharya align City Palace at the city’s cosmic center.' },
      { year: '4 Gates', title: 'Pritam Niwas Chowk', note: 'Peacock, Lotus, Green, and Rose portals celebrate the four seasons of Rajasthan.' },
      { year: '7 Storeys', title: 'Chandra Mahal Tower', note: 'Crowned by Mukut Mandir, housing painted chambers from Sukh Niwas to Shobha Niwas.' }
    ],
    gallery: [
      '/assets/hq_chandra.jpg',
      '/assets/hq_peacock.jpg',
      '/assets/ex_city_mubarak.jpg',
      '/assets/ex_city_diwan.jpg',
      '/assets/plate_cityhall.jpg'
    ],
    preloadTextures: [
      '/assets/hq_chandra.jpg',
      '/assets/hq_peacock.jpg',
      '/assets/ex_city_mubarak.jpg',
      '/assets/ex_city_diwan.jpg',
      '/assets/plate_cityhall.jpg',
      '/assets/plate_citygate.jpg'
    ]
  },
  {
    id: 'jal',
    name: 'Jal Mahal',
    subtitle: 'Palace in Man Sagar Lake',
    year: 'c. 1750',
    architect: 'Royal Jaipur Guild (restored by Jai Singh II)',
    patron: 'Maharaja Madho Singh I',
    welcome: {
      rajasthani: 'पधारो सा! मान सागर झील के जल महल में आपका शाही स्वागत है',
      english: 'Padharo Sa — Glide across golden Man Sagar Lake to the submerged arches of Jal Mahal.'
    },
    greetings: {
      entry: {
        rajasthani: 'पधारो सा! मान सागर झील की शाही नौका घाट पर आपका स्वागत है',
        english: 'Lake Jetty Guard: Step aboard the royal water approach toward Jal Mahal.'
      },
      inner: {
        rajasthani: 'खम्मा घणी सा! जल के ऊपर चमेली बाग़ छत पर पधारें',
        english: 'Pavilion Sentry: Ascend the water-gate stairs to the open-air Chameli Bagh terrace.'
      }
    },
    cardImage: '/assets/card_jal.jpg',
    cardPosition: 'center 76%',
    summary:
      'A five-storey Rajput pleasure pavilion anchored in Man Sagar Lake, where four submerged stone levels keep the top Chameli Bagh cool on the water.',
    stats: [
      { label: 'Storeys', value: '5 Levels' },
      { label: 'Submerged', value: '4 Floors' },
      { label: 'Basin', value: '300 Ac' }
    ],
    proptechSpec: 'HYDRO-THERMAL MASONRY · CHAMELI BAGH',
    zones: [
      {
        tag: 'LAKEFRONT APPROACH · 1750',
        title: 'Man Sagar Water Glide',
        caption: 'Framed by the emerald Aravalli hills and Nahargarh ridge, Jal Mahal rises seamlessly from calm mirror waters.',
        importance: 'Built as a royal duck-hunting and summer retreat harnessing an ancient 16th-century dammed lake.'
      },
      {
        tag: 'HYDRO-THERMAL ENGINEERING',
        title: 'Four Submerged Stone Levels',
        caption: 'Thick lime-mortared sandstone piers sit beneath the waterline, sealed with traditional lime-jaggery-sand waterproofing.',
        importance: 'Submerged masonry acts as an immense thermal heat-sink, naturally cooling the entire pavilion.'
      },
      {
        tag: 'WATER-GATE ASCENT',
        title: 'Boat Landing & Staircase',
        caption: 'Carved sandstone steps rise from the lake arches directly into the sun-drenched upper courtyard.',
        importance: 'Designed exclusively for royal barge arrival — completely isolating the pavilion from city roads.'
      },
      {
        tag: 'ROOFTOP SANCTUARY',
        title: 'Chameli Bagh & Corner Chhatris',
        caption: 'Four octagonal chhatris and curved bangaldar pavilions guard an open-air jasmine rooftop garden over the water.',
        importance: 'Creates an elevated desert oasis suspended between water reflections and the Aravalli sky.'
      },
      {
        tag: '3D HYDRO-CUTAWAY FINALE',
        title: 'Four Submerged Storeys Revealed',
        caption: 'A 3D waterline section slices across Man Sagar Lake, revealing the four hidden sandstone arches below the sunlit rooftop pavilion.',
        importance: 'Submerged lime-jaggery masonry turns the lake itself into a passive cooling reservoir in the Rajputana summer.'
      }
    ],
    timeline: [
      { year: '1596', title: 'Man Sagar Dam', note: 'Built across the Darbhawati river to shield the valley against severe drought.' },
      { year: 'c. 1750', title: 'Madho Singh’s Lake Pavilion', note: 'Five-storey palace engineered with four lower levels submerged when the lake fills.' },
      { year: '4 Floors', title: 'Submerged Thermal Sink', note: 'Traditional araish lime-mortar seals underwater arches to keep Chameli Bagh cool.' }
    ],
    gallery: [
      '/assets/card_jal.jpg',
      '/assets/hq_jal.jpg',
      '/assets/ex_jal_nahargarh.jpg',
      '/assets/plate_jal1.jpg'
    ],
    preloadTextures: [
      '/assets/card_jal.jpg',
      '/assets/hq_jal.jpg',
      '/assets/ex_jal_nahargarh.jpg',
      '/assets/plate_jal1.jpg'
    ]
  },
  {
    id: 'jantar',
    name: 'Jantar Mantar',
    subtitle: 'Astronomical Observatory',
    year: '1734',
    architect: 'Maharaja Sawai Jai Singh II',
    patron: 'Kachwaha Observatory · UNESCO 2010',
    welcome: {
      rajasthani: 'खम्मा घणी! जंतर मंतर — समय, सूर्य और नक्षत्रों की पाषाण वेधशाला में पधारें',
      english: 'Khamma Ghani — Step into Jai Singh II’s 1734 stone observatory housing the world’s largest sundial.'
    },
    greetings: {
      entry: {
        rajasthani: 'पधारो सा! जंतर मंतर के खगोल प्रांगण में आपका शाही स्वागत है',
        english: 'Observatory Scholar: Welcome to the 19 astronomical instruments calibrated to Jaipur’s 26.91° N sky.'
      },
      inner: {
        rajasthani: 'हुकुम! आगे 27 मीटर ऊँचे वृहत् सम्राट यंत्र पर सूर्य की छाया से सटीक समय देखें',
        english: 'Astronomer Guard: Behold the 27-meter Vrihat Samrat Yantra reading solar time to two-second precision.'
      }
    },
    cardImage: '/assets/hq_jantar.jpg',
    cardPosition: 'center 45%',
    summary:
      'Built in 1734 by astronomer-king Sawai Jai Singh II, Jantar Mantar turns monumental pink sandstone and Makrana marble into 19 precision celestial calculators.',
    stats: [
      { label: 'Yantras', value: '19' },
      { label: 'Samrat Ht', value: '27 m' },
      { label: 'Precision', value: '2 sec' }
    ],
    proptechSpec: '26.91° N EQUATORIAL GNOMON · UNESCO WORLD HERITAGE 2010',
    zones: [
      {
        tag: 'CELESTIAL COURTYARD · 1734',
        title: 'Gateway of the Astronomer-King',
        caption: 'Sawai Jai Singh II built five observatories across India; Jaipur’s Jantar Mantar is the largest and best preserved, crafted in masonry so metal warping never ruins a reading.',
        importance: 'Monolithic stone scale reduces human observational error to fractions of a degree.'
      },
      {
        tag: 'SKY HEMISPHERE · JAI PRAKASH',
        title: 'Jai Prakash Yantra Twin Bowls',
        caption: 'Two sunken Makrana marble hemispheres map an inverted mirror of the celestial vault; taut brass crosswires cast solar shadows directly onto engraved zodiac and hour arcs.',
        importance: 'Astronomers walk inside the marble bowls to read altitude, azimuth, and declination simultaneously.'
      },
      {
        tag: 'AZIMUTH & ZODIAC · RAMA & RASHIVALAYA',
        title: 'Rama Yantra & 12 Rashivalaya Sundials',
        caption: 'Slotted cylindrical stone sectors track planetary elevation while twelve inclined gnomons align individually with the twelve signs of the zodiac (Rashis).',
        importance: 'Bridges Horizon-Zenith, Equatorial, and Ecliptic coordinate systems in one stone campus.'
      },
      {
        tag: 'WORLD’S LARGEST SUNDIAL',
        title: 'Vrihat Samrat Yantra (27 m)',
        caption: 'Rising 27 meters high, its triangular gnomon ramp is angled at exactly 26.91° — parallel to Earth’s rotational axis — casting a razor-sharp shadow across marble quadrants.',
        importance: 'The Sun’s shadow glides at ~1 mm per second, reading Jaipur local solar time down to 2 seconds.'
      },
      {
        tag: '3D ASTRONOMICAL FINALE · LIVE SOLAR DIAL',
        title: 'Equatorial Shadow & Celestial Orrery',
        caption: 'Watch the live Jaipur solar vector strike the 26.91° gnomon and trace real solar time across the calibrated marble quadrant and ecliptic rings.',
        importance: 'Inscribed on the UNESCO World Heritage List in 2010 as a masterpiece of architectural astronomy.'
      }
    ],
    timeline: [
      { year: '1728–34', title: 'Observatory Constructed', note: 'Sawai Jai Singh II erects 19 stone-and-marble yantras in his newly founded capital Jaipur.' },
      { year: '26.91° N', title: 'Earth-Axis Alignment', note: 'Vrihat Samrat Yantra’s 27m gnomon aligns parallel to Earth’s axis for 2-second time accuracy.' },
      { year: '2010', title: 'UNESCO World Heritage', note: 'Recognized globally as the supreme expression of late-medieval observational astronomy in stone.' }
    ],
    gallery: [
      '/assets/hq_jantar.jpg',
      '/assets/ex_jantar_samrat.jpg',
      '/assets/plate_jantar.jpg'
    ],
    preloadTextures: [
      '/assets/hq_jantar.jpg',
      '/assets/ex_jantar_samrat.jpg',
      '/assets/plate_jantar.jpg'
    ]
  }
];

export const MONUMENTS = RAW_MONUMENTS.map((m) => ({
  ...m,
  cardImage: assetUrl(m.cardImage),
  gallery: m.gallery.map(assetUrl),
  preloadTextures: m.preloadTextures.map(assetUrl)
}));
