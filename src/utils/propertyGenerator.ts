import {
  InvestmentProperty,
  DistressType,
  BusinessOpportunity,
  LandGrantProgram,
  HawaiiIsland,
  MlsPropertyCategory,
  LandTenure,
  MlsListingStatus,
  HawaiiImageKey
} from '../types/property';
import { INITIAL_PROPERTIES } from '../data/mockProperties';

interface HawaiiDistrictArchetype {
  island: HawaiiIsland;
  county: string;
  regionName: string;
  tmkPrefix: string;
  zipCodes: string[];
  cities: string[];
  neighborhoods: string[];
  streets: string[];
  condoBuildings: string[];
  brokerages: string[];
  agents: string[];
  views: string[];
  latRange: [number, number];
  lngRange: [number, number];
  soilSeriesList: Array<{
    name: string;
    taxonomy: string;
    texture: string;
    ph: [number, number];
    zone: string;
    drainage: 'Well Drained' | 'Moderately Well Drained' | 'Excessively Drained' | 'Somewhat Poorly Drained';
    rainfall: number;
    rating: 'Prime Farmland' | 'Farmland of Statewide Importance' | 'Prime if Irrigated';
  }>;
  cropArchetypes: Array<{
    name: string;
    family: string;
    yield: string;
    rev: number;
    water: 'Low - Moderate' | 'Moderate (Drip)' | 'High (Irrigation Mandated)' | 'Very Low (Dryland)';
    ph: string;
    notes: string;
  }>;
  businessArchetypes: Array<{
    name: string;
    category: BusinessOpportunity['category'];
    capex: number;
    noi: number;
    why: string;
    hurdle: string;
    citeTitle: string;
  }>;
  zoningArchetypes: Array<{
    code: string;
    title: string;
    permitted: string[];
    conditional: string[];
  }>;
  distressTypes: DistressType[];
  imageKeys: HawaiiImageKey[];
}

const HAWAII_DISTRICTS: HawaiiDistrictArchetype[] = [
  // 1. Oahu — Metro Honolulu, East Oahu & Windward (HiCentral Core)
  {
    island: 'Oahu',
    county: 'Honolulu County',
    regionName: 'Oahu — Metro Honolulu & Windward',
    tmkPrefix: '1-3',
    zipCodes: ['96816', '96814', '96815', '96825', '96734', '96744', '96821'],
    cities: ['Honolulu', 'Kailua', 'Kaneohe', 'Hawaii Kai', 'Aina Haina'],
    neighborhoods: ['Diamond Head', 'Kahala', 'Kakaako', 'Waikiki', 'Kailua', 'Kaneohe', 'Hawaii Kai', 'Manoa', 'Kapolei'],
    streets: ['Kalanianaole Hwy', 'Ala Moana Blvd', 'Kailua Road', 'Kamehameha Hwy', 'Diamond Head Rd', 'Lunalilo Home Rd', 'Kapiolani Blvd'],
    condoBuildings: ['Park Lane Ala Moana', 'Waiea at Ward Village', 'Hokua at 1288 Ala Moana', 'Koa Ridge Terraces', 'One Waterfront Towers', 'Yacht Harbor Towers'],
    brokerages: ['Locations LLC', 'Coldwell Banker Realty Honolulu', 'Compass Hawaii', 'Hawaii Life Real Estate Brokers', 'Corcoran Pacific Properties'],
    agents: ['Kanoa Kalama (RS-81422)', 'Leilani Tanaka (RB-21894)', 'Alana Choy (RS-82104)', 'Keoni Akana (RB-22410)', 'Malia Lum (RS-80411)'],
    views: ['Ocean, Diamond Head', 'Koolau Mountain, Bay', 'Coastline, Sunset', 'Marina, Ocean', 'Garden, Mountain'],
    latRange: [21.265, 21.445],
    lngRange: [-157.91, -157.70],
    soilSeriesList: [
      {
        name: 'Waialua Silty Clay',
        taxonomy: 'Very-fine, kaolinitic, isohyperthermic Pachic Haplustolls',
        texture: 'Deep alluvial Oahu volcanic clay loam with strong water retention and potassium reserves',
        ph: [6.2, 7.2],
        zone: '12a',
        drainage: 'Well Drained',
        rainfall: 38.0,
        rating: 'Prime Farmland'
      },
      {
        name: 'Kaneohe Silty Clay',
        taxonomy: 'Very-fine, ferruginous, isohyperthermic Humic Hapludox',
        texture: 'Lush Windward volcanic oxisol ideal for tropical fruit trees, cacao, and botanicals',
        ph: [5.5, 6.3],
        zone: '11b',
        drainage: 'Well Drained',
        rainfall: 66.0,
        rating: 'Farmland of Statewide Importance'
      }
    ],
    cropArchetypes: [
      {
        name: 'Oahu Rapoza & Hayden Mangoes',
        family: 'Anacardiaceae',
        yield: '11,500 lbs / acre',
        rev: 36000,
        water: 'Low - Moderate',
        ph: '6.0 - 7.5',
        notes: 'High Honolulu local retail demand; trade winds minimize fungal pressure.'
      },
      {
        name: 'Windward Kalo (Taro) & Sweet Potato',
        family: 'Araceae / Convolvulaceae',
        yield: '18,000 lbs / acre',
        rev: 42000,
        water: 'Moderate (Drip)',
        ph: '5.5 - 6.5',
        notes: 'Eligible for Honolulu County agricultural dedication tax reductions and HDOA food security grants.'
      },
      {
        name: 'Hawaiian Apple Bananas & Papaya',
        family: 'Musaceae / Caricaceae',
        yield: '24,000 lbs / acre',
        rev: 34000,
        water: 'Moderate (Drip)',
        ph: '5.8 - 6.8',
        notes: 'Rapid 10-month crop cycle supplying KCC and Kailua Farmers Markets.'
      }
    ],
    businessArchetypes: [
      {
        name: 'Honolulu Bill 7 Permitted ADU & Ohana Long-Term Rental',
        category: 'Hospitality / Eco-Stay',
        capex: 160000,
        noi: 52000,
        why: 'Urban Honolulu housing scarcity keeps permitted Ohana/ADU occupancy above 96% with $3,800-$4,600/mo rents.',
        hurdle: 'City & County of Honolulu DPP ADU building permit & off-street stall compliance.',
        citeTitle: 'City & County of Honolulu DPP ADU Ordinance Report'
      },
      {
        name: 'Windward Oahu Boutique Nursery & Farmers Market Supply Hub',
        category: 'High-Value Food Production',
        capex: 115000,
        noi: 142000,
        why: 'Direct proximity to Kailua, Kaneohe, and Honolulu luxury landscape architects and KCC Saturday Market.',
        hurdle: 'HDOA Plant Quarantine Branch nursery certification.',
        citeTitle: 'Hawaii Department of Agriculture Floriculture & Nursery Census'
      }
    ],
    zoningArchetypes: [
      {
        code: 'R-5 / R-10',
        title: 'Honolulu Residential District (ADU Eligible)',
        permitted: ['Single-family residence', 'Permitted ADU / Ohana unit', 'Urban backyard orchard'],
        conditional: ['Home-based studio', 'Solar carport microgrid']
      },
      {
        code: 'AMX-2 / HCDA',
        title: 'Urban Honolulu Apartment Mixed-Use',
        permitted: ['Condominium residence', '90+ day executive leasing', 'Home office'],
        conditional: ['Resort-zone transient accommodations (Waikiki precinct only)']
      }
    ],
    distressTypes: ['Active MLS Listing', 'Bank-Owned REO', 'Pre-Foreclosure / Short Sale', 'Probate / Estate Distress', 'Sheriff Foreclosure Auction'],
    imageKeys: ['oahu-estate', 'honolulu-condo']
  },

  // 2. Oahu — North Shore, Central Oahu & Leeward Ag Belt
  {
    island: 'Oahu',
    county: 'Honolulu County',
    regionName: 'Oahu — North Shore & Central Ag Belt',
    tmkPrefix: '1-6',
    zipCodes: ['96712', '96791', '96786', '96731', '96792'],
    cities: ['Haleiwa', 'Waialua', 'Kahuku', 'Wahiawa', 'Waimanalo'],
    neighborhoods: ['North Shore', 'Haleiwa', 'Waialua', 'Sunset Beach', 'Kahuku', 'Waimanalo'],
    streets: ['Kamehameha Hwy', 'Farrington Hwy', 'Haleiwa Rd', 'Kaukonahua Rd', 'Pupukea Rd'],
    condoBuildings: ['Kuilima Estates West', 'Ocean Villas at Turtle Bay'],
    brokerages: ['Compass Hawaii', 'Locations LLC', 'Hawaii Life Real Estate Brokers', 'Coldwell Banker Realty Honolulu'],
    agents: ['Keoni Akana (RB-22410)', 'Puaaloha Reyes (RS-83119)', 'Kanoa Kalama (RS-81422)'],
    views: ['North Shore Surf, Ocean', 'Waianae Mountains, Valley', 'Countryside, Sunset'],
    latRange: [21.52, 21.69],
    lngRange: [-158.18, -157.93],
    soilSeriesList: [
      {
        name: 'Wahiawa Silty Clay',
        taxonomy: 'Very-fine, kaolinitic, isohyperthermic Rhodic Eutrustox',
        texture: 'Deep red volcanic oxisol designated State Important Agricultural Land (IAL)',
        ph: [5.6, 6.4],
        zone: '11b',
        drainage: 'Well Drained',
        rainfall: 44.0,
        rating: 'Prime Farmland'
      }
    ],
    cropArchetypes: [
      {
        name: 'North Shore Sugarloaf White Pineapple & Cacao',
        family: 'Bromeliaceae / Malvaceae',
        yield: '20,000 lbs / acre',
        rev: 48000,
        water: 'Low - Moderate',
        ph: '5.2 - 6.2',
        notes: 'Signature Oahu North Shore retail crop with commanding farmstand margins.'
      },
      {
        name: 'Kahuku Red Papaya & Sweet Corn',
        family: 'Caricaceae / Poaceae',
        yield: '28,000 lbs / acre',
        rev: 38000,
        water: 'Moderate (Drip)',
        ph: '6.0 - 6.8',
        notes: 'Rapid cash-flow turn servicing Oahu grocery chains and North Shore food trucks.'
      }
    ],
    businessArchetypes: [
      {
        name: 'North Shore Highway Farmstand & Cacao Tasting Pavilion',
        category: 'Agritourism & Events',
        capex: 145000,
        noi: 195000,
        why: 'Kamehameha Highway funnels millions of Oahu day-trippers through Haleiwa and Kahuku every year.',
        hurdle: 'Honolulu DPP AG-1/AG-2 Farmstand permit requiring 51% Oahu-grown produce.',
        citeTitle: 'Oahu North Shore Sustainable Communities Agricultural Plan'
      }
    ],
    zoningArchetypes: [
      {
        code: 'AG-1 / AG-2',
        title: 'Honolulu Agricultural District (Oahu IAL)',
        permitted: ['Commercial crop production', 'Farm dwelling', 'Agricultural processing & farmstand'],
        conditional: ['Agritourism tours', 'Commercial solar canopy']
      }
    ],
    distressTypes: ['Active MLS Listing', 'Tax Deed Sale', 'Sheriff Foreclosure Auction', 'Distressed Value-Add Land', 'Probate / Estate Distress'],
    imageKeys: ['oahu-estate']
  },

  // 3. Hawaii Island (Big Island) — Kona, Kohala, Waimea & Hamakua/Hilo
  {
    island: 'Hawaii Island',
    county: 'Hawaii County',
    regionName: 'Hawaii Island — Kona, Kohala & Hamakua',
    tmkPrefix: '3-7',
    zipCodes: ['96740', '96704', '96743', '96720', '96727', '96750'],
    cities: ['Kailua-Kona', 'Captain Cook', 'Waimea', 'Hilo', 'Honokaa', 'Holualoa'],
    neighborhoods: ['Kailua-Kona', 'South Kona', 'Holualoa', 'Kohala Coast', 'Waimea', 'Hamakua Coast', 'Hilo'],
    streets: ['Mamalahoa Hwy', 'Alii Drive', 'Queen Kaahumanu Hwy', 'Kawaihae Rd', 'Mamane St', 'Kalanianaole Ave'],
    condoBuildings: ['Mauna Lani Point', 'Kolea at Waikoloa Beach', 'Kona Reef', 'Haliʻi Kai at Waikoloa'],
    brokerages: ['Hawaii Life Real Estate Brokers', 'Corcoran Pacific Properties', 'Compass Hawaii', 'Coldwell Banker Island Properties'],
    agents: ['Malia Kealoha (RB-19402)', 'Kawika Santos (RB-20911)', 'Hoku Pahia (RS-78412)'],
    views: ['Kona Coast, Sunset', 'Mauna Kea, Pasture', 'Ocean Bluff, Sunrise', 'Kealakekua Bay'],
    latRange: [19.12, 20.18],
    lngRange: [-156.01, -154.92],
    soilSeriesList: [
      {
        name: 'Kealakekua Silty Clay Loam',
        taxonomy: 'Medial, ferrihydritic, isothermic Typic Hydrudands',
        texture: 'Deep basaltic volcanic tephra rich in organic carbon, potassium, and iron',
        ph: [5.6, 6.4],
        zone: '11a',
        drainage: 'Well Drained',
        rainfall: 68.0,
        rating: 'Prime Farmland'
      },
      {
        name: 'Honokaa Silty Clay Loam',
        taxonomy: 'Hydrous, ferrihydritic, isohyperthermic Acrudoxic Hydrudands',
        texture: 'Weathered volcanic ash with deep percolation ideal for cacao, vanilla, and macadamia',
        ph: [5.5, 6.3],
        zone: '11a',
        drainage: 'Well Drained',
        rainfall: 88.0,
        rating: 'Prime Farmland'
      }
    ],
    cropArchetypes: [
      {
        name: '100% Kona Typica Coffee & Criollo Cacao',
        family: 'Rubiaceae / Malvaceae',
        yield: '1,850 lbs roasted / acre',
        rev: 48000,
        water: 'Moderate (Drip)',
        ph: '5.5 - 6.5',
        notes: 'Protected Kona geographic appellation commands global luxury retail pricing.'
      },
      {
        name: 'Hawaiian Bourbon Vanilla & Cardamom',
        family: 'Orchidaceae / Zingiberaceae',
        yield: '250 lbs cured / shaded acre',
        rev: 62500,
        water: 'Moderate (Drip)',
        ph: '5.6 - 6.6',
        notes: 'High-value shade-house specialty crop thriving in Hamakua and Kona cloud belts.'
      },
      {
        name: 'Hawaiian Macadamia Nuts & Avocado',
        family: 'Proteaceae / Lauraceae',
        yield: '4,200 lbs / acre',
        rev: 27000,
        water: 'Low - Moderate',
        ph: '5.6 - 6.8',
        notes: 'Low-labor perennial orchard qualifying for Hawaii County Dedicated Agricultural Tax Rates.'
      }
    ],
    businessArchetypes: [
      {
        name: 'Single-Origin Kona Coffee Roastery & Bean-to-Bar Cacao Lanai',
        category: 'Artisanal Processing',
        capex: 155000,
        noi: 215000,
        why: 'Hawaii is the only US state producing commercial coffee & cacao at scale; estate-direct sales beat wholesale 4x.',
        hurdle: 'Hawaii Dept. of Health commercial food processing kitchen permit.',
        citeTitle: 'UH CTAHR Big Island Coffee & Cacao Enterprise Study'
      },
      {
        name: 'Off-Grid Solar Eco-Bungalow & Coffee Farmstay',
        category: 'Hospitality / Eco-Stay',
        capex: 220000,
        noi: 245000,
        why: 'Kona and Kohala visitors seek authentic volcanic farmstays with $390-$550/night average daily rates.',
        hurdle: 'Hawaii County Planning Dept. Farm Dwelling / Hosted B&B registration.',
        citeTitle: 'Hawaii Tourism Authority Island of Hawaii Visitor Profile'
      }
    ],
    zoningArchetypes: [
      {
        code: 'A-5a / A-20a',
        title: 'Hawaii County Agricultural District',
        permitted: ['Coffee, cacao & orchard cultivation', 'Primary farm dwelling', 'On-farm processing mill'],
        conditional: ['Agritourism tasting lanai', 'Commercial solar renewable microgrid']
      }
    ],
    distressTypes: ['Active MLS Listing', 'Sheriff Foreclosure Auction', 'Tax Deed Sale', 'Bank-Owned REO', 'Distressed Value-Add Land'],
    imageKeys: ['kona-farm']
  },

  // 4. Maui — Upcountry Kula, Wailea, Kihei, Paia & Haiku
  {
    island: 'Maui',
    county: 'Maui County',
    regionName: 'Maui — Upcountry, South Shore & North Shore',
    tmkPrefix: '2-2',
    zipCodes: ['96790', '96753', '96779', '96708', '96768'],
    cities: ['Kula', 'Kihei', 'Wailea', 'Paia', 'Haiku', 'Makawao'],
    neighborhoods: ['Upcountry Kula', 'Wailea', 'Kihei', 'Haiku', 'Paia', 'Makawao', 'Kapalua'],
    streets: ['Lower Kula Rd', 'Wailea Alanui Dr', 'Hana Hwy', 'Baldwin Ave', 'South Kihei Rd', 'Kokomo Rd'],
    condoBuildings: ['Wailea Beach Villas', 'Hoʻolei at Grand Wailea', 'Makena Surf', 'Honua Kai Resort'],
    brokerages: ['Hawaii Life Real Estate Brokers', 'Coldwell Banker Island Properties', 'Compass Hawaii', 'Corcoran Pacific Properties'],
    agents: ['Koa Nakamura (RB-20318)', 'Tiana Medeiros (RS-80922)', 'Kapono Reyes (RB-21405)'],
    views: ['Bi-Coastal Ocean, Haleakala', 'Molokini, Sunset, Ocean', 'West Maui Mountains', 'Ocean Bluff, Valley'],
    latRange: [20.66, 20.95],
    lngRange: [-156.66, -156.08],
    soilSeriesList: [
      {
        name: 'Kula Loam',
        taxonomy: 'Medial, amorphic, isothermic Humic Haplustands',
        texture: 'Volcanic Haleakala slope loam prized for Kula sweet onions, protea, and citrus',
        ph: [6.0, 6.8],
        zone: '10b',
        drainage: 'Well Drained',
        rainfall: 34.0,
        rating: 'Prime Farmland'
      },
      {
        name: 'Haiku Silty Clay',
        taxonomy: 'Very-fine, ferruginous, isohyperthermic Humic Hapludox',
        texture: 'Deep windward North Shore Maui clay supporting lush tropical fruit and bamboo forestry',
        ph: [5.4, 6.2],
        zone: '11b',
        drainage: 'Well Drained',
        rainfall: 72.0,
        rating: 'Farmland of Statewide Importance'
      }
    ],
    cropArchetypes: [
      {
        name: 'Maui Kula Sweet Onions & King Protea',
        family: 'Amaryllidaceae / Proteaceae',
        yield: '22,000 lbs / acre',
        rev: 44000,
        water: 'Moderate (Drip)',
        ph: '5.8 - 6.8',
        notes: 'Signature Upcountry Maui high-margin specialty exports.'
      },
      {
        name: 'Maui Gold Pineapple & Tahitian Lime',
        family: 'Bromeliaceae / Rutaceae',
        yield: '19,000 lbs / acre',
        rev: 38000,
        water: 'Low - Moderate',
        ph: '5.5 - 6.6',
        notes: 'High demand across Wailea and Kapalua hospitality culinary kitchens.'
      }
    ],
    businessArchetypes: [
      {
        name: 'Upcountry Maui Culinary Orchard & Protea Floral Export Studio',
        category: 'Agritourism & Events',
        capex: 140000,
        noi: 175000,
        why: 'Haleakala corridor attracts high-spending resort guests looking for authentic Maui Upcountry farm experiences.',
        hurdle: 'Maui County MCC 19.30A Agricultural Tourism compliance and county water fixture count.',
        citeTitle: 'Maui County Agricultural Development & Culinary Tourism Report'
      }
    ],
    zoningArchetypes: [
      {
        code: 'AG (Maui Ag)',
        title: 'Maui County Agricultural District (MCC 19.30A)',
        permitted: ['Diversified agriculture', 'Primary & Ohana farm dwelling', 'Farmstand'],
        conditional: ['Agricultural tourism tours', 'Artisanal food processing']
      },
      {
        code: 'H-M / R-3',
        title: 'Maui Resort & Residential District',
        permitted: ['Single-family or condominium residence', 'Resort vacation rental (Hotel-zoned parcels)'],
        conditional: ['Accessory dwelling unit']
      }
    ],
    distressTypes: ['Active MLS Listing', 'Probate / Estate Distress', 'Pre-Foreclosure / Short Sale', 'Bank-Owned REO'],
    imageKeys: ['maui-estate', 'honolulu-condo']
  },

  // 5. Kauai — North Shore Princeville, Kilauea, Kapaa & Poipu
  {
    island: 'Kauai',
    county: 'Kauai County',
    regionName: 'Kauai — North Shore, East Side & South Shore',
    tmkPrefix: '4-5',
    zipCodes: ['96754', '96722', '96746', '96756', '96766'],
    cities: ['Kilauea', 'Princeville', 'Hanalei', 'Kapaa', 'Koloa', 'Lihue'],
    neighborhoods: ['Princeville', 'Hanalei', 'Kilauea', 'Kapaa', 'Poipu', 'Kalaheo'],
    streets: ['Kuhio Hwy', 'Anini Rd', 'Ka Haku Rd', 'Poipu Rd', 'Kuamoo Rd'],
    condoBuildings: ['Emmalani Court', 'Kiahuna Plantation', 'Waipouli Beach Resort', 'Pili Mai at Poipu'],
    brokerages: ['Corcoran Pacific Properties', 'Hawaii Life Real Estate Brokers', 'Compass Hawaii'],
    agents: ['Noelani Silva (RS-79305)', 'Boyd Kaui (RB-19884)', 'Nani Rivera (RS-81209)'],
    views: ['Hanalei Mountains, Ocean', 'Poipu Coastline, Sunset', 'Sleeping Giant, Valley', 'Waterfall, Emerald Ridge'],
    latRange: [21.88, 22.22],
    lngRange: [-159.65, -159.30],
    soilSeriesList: [
      {
        name: 'Hanalei Silty Clay',
        taxonomy: 'Very-fine, mixed, semiactive, isohyperthermic Typic Endoaquepts',
        texture: 'Deep emerald valley alluvial volcanic clay with unmatched organic fertility',
        ph: [5.4, 6.2],
        zone: '11b',
        drainage: 'Moderately Well Drained',
        rainfall: 78.0,
        rating: 'Prime Farmland'
      }
    ],
    cropArchetypes: [
      {
        name: 'Organic Kauai Olena (Turmeric) & Ginger',
        family: 'Zingiberaceae',
        yield: '18,000 lbs / acre',
        rev: 54000,
        water: 'Moderate (Drip)',
        ph: '5.5 - 6.5',
        notes: 'High-curcumin Kauai organic rhizomes command top national specialty retail pricing.'
      },
      {
        name: 'North Shore Rambutan, Lychee & Kalo',
        family: 'Sapindaceae / Araceae',
        yield: '11,000 lbs / acre',
        rev: 41000,
        water: 'Low - Moderate',
        ph: '5.4 - 6.3',
        notes: 'Abundant Kauai rainfall eliminates costly well pumping.'
      }
    ],
    businessArchetypes: [
      {
        name: 'Kauai Botanical Apothecary & Organic Olena Extract Facility',
        category: 'Artisanal Processing',
        capex: 115000,
        noi: 158000,
        why: 'Garden Isle branding commands huge direct-to-consumer margins across Mainland wellness and culinary markets.',
        hurdle: 'Kauai County Ag processing clearance and USDA Organic certification.',
        citeTitle: 'Kauai County Office of Economic Development Ag Study'
      }
    ],
    zoningArchetypes: [
      {
        code: 'AG / VDA',
        title: 'Kauai County Agricultural / Visitor Destination Area',
        permitted: ['Tropical agro-forestry', 'Single-family residence', 'Guest house'],
        conditional: ['TVR within designated Visitor Destination Area (VDA) only']
      }
    ],
    distressTypes: ['Active MLS Listing', 'Pre-Foreclosure / Short Sale', 'Probate / Estate Distress', 'Tax Lien Certificate'],
    imageKeys: ['kauai-home']
  },

  // 6. Molokai & Lanai — Neighbor Island Heritage Acreage & Estates
  {
    island: 'Molokai',
    county: 'Maui County',
    regionName: 'Molokai & Lanai — Heritage Ag & Coastal Parcels',
    tmkPrefix: '2-5',
    zipCodes: ['96748', '96729', '96763'],
    cities: ['Kaunakakai', 'Hoolehua', 'Maunaloa', 'Lanai City'],
    neighborhoods: ['East End Molokai', 'Kaunakakai', 'West End Molokai', 'Lanai City'],
    streets: ['Kamehameha V Hwy', 'Maunaloa Hwy', 'Farrington Ave', 'Lanai Ave'],
    condoBuildings: ['Wavecrest Resort', 'Ke Nani Kai'],
    brokerages: ['Hawaii Life Real Estate Brokers', 'Coldwell Banker Island Properties'],
    agents: ['Kalani Puaa (RB-18742)', 'Tiana Medeiros (RS-80922)'],
    views: ['Maui Channel, Ocean', 'Coastline, Sunset', 'Cook Pine Ridge, Valley'],
    latRange: [20.78, 21.18],
    lngRange: [-157.25, -156.78],
    soilSeriesList: [
      {
        name: 'Holomua Silt Loam',
        taxonomy: 'Fine, kaolinitic, isohyperthermic Typic Eutrotorrox',
        texture: 'Deep level red volcanic silt loam famous for high-yield seed crops, sweet potato, and macadamia',
        ph: [6.0, 6.9],
        zone: '11b',
        drainage: 'Well Drained',
        rainfall: 28.0,
        rating: 'Prime if Irrigated'
      }
    ],
    cropArchetypes: [
      {
        name: 'Molokai Purple Sweet Potato & Plumeria',
        family: 'Convolvulaceae / Apocynaceae',
        yield: '19,000 lbs / acre',
        rev: 36000,
        water: 'Low - Moderate',
        ph: '5.8 - 6.8',
        notes: 'Iconic Okinawan-style Molokai sweet potatoes command statewide grocery demand.'
      }
    ],
    businessArchetypes: [
      {
        name: 'Inter-Island Organic Sweet Potato & Honey Co-Op',
        category: 'High-Value Food Production',
        capex: 95000,
        noi: 128000,
        why: 'Young Brothers barge access from Kaunakakai Harbor delivers direct Honolulu wholesale distribution at low land basis.',
        hurdle: 'Molokai Irrigation System (MIS) agricultural water meter transfer.',
        citeTitle: 'HDOA Molokai Irrigation System & Ag Distribution Brief'
      }
    ],
    zoningArchetypes: [
      {
        code: 'AG (Molokai Ag)',
        title: 'Maui County Molokai Agricultural District',
        permitted: ['Diversified crop farming', 'Single-family farm dwelling', 'Honey & botanical production'],
        conditional: ['Renewable solar microgrid', 'On-farm packing shed']
      }
    ],
    distressTypes: ['Active MLS Listing', 'Tax Lien Certificate', 'Distressed Value-Add Land', 'Probate / Estate Distress'],
    imageKeys: ['kauai-home', 'maui-estate']
  }
];

/**
 * Generates actionable Federal (USDA) and State of Hawaii (HDOA) land grants for Hawaii properties
 */
export function getEligibleLandGrantsForProperty(
  state: string,
  acreage: number,
  businessCategory: string,
  topBizName: string,
  soilRating: string
): LandGrantProgram[] {
  const grants: LandGrantProgram[] = [];
  const effectiveAcreage = Math.max(1, acreage);

  grants.push({
    id: `grant-eqip-hi-${Math.round(effectiveAcreage * 10)}`,
    name: 'USDA EQIP Hawaii Conservation & Drip Irrigation Cost-Share',
    agency: 'USDA NRCS Pacific Islands Area (Honolulu / Kona / Maui / Kauai)',
    grantType: 'Federal Cost-Share',
    maxFundingAmount: Math.min(450000, Math.round(effectiveAcreage * 12500 + 45000)),
    matchRequirement: 'Up to 75% federal reimbursement (90% for Beginning & Native Hawaiian Producers)',
    purpose: 'Micro-irrigation/drip lines, rainwater catchment storage, windbreak hedges, volcanic soil erosion control, and high-tunnel shade houses.',
    eligibilityCriteria: 'Hawaii landowners or lessees with FSA Farm & Tract registration and qualifying agricultural land use.',
    implementationSteps: [
      'Register TMK parcel with local Hawaii USDA Farm Service Agency (FSA) office in Kapolei, Kahului, Hilo, Kailua-Kona, or Lihue.',
      'Schedule a complimentary Pacific Islands NRCS site conservation evaluation.',
      'Submit Form NRCS-CPA-1200 prioritizing Practice 441 (Micro-Irrigation) and Practice 436 (Catchment Storage).',
      'Receive staged cost-share disbursements upon field inspection.'
    ],
    applicationWindow: 'Continuous Pacific Islands intake with quarterly ranking cutoffs',
    officialUrl: 'https://www.nrcs.usda.gov/conservation-basics/conservation-by-state/hawaii'
  });

  grants.push({
    id: `grant-reap-hi-${Math.round(effectiveAcreage * 10)}`,
    name: 'USDA REAP Hawaii Commercial Ag Solar & Battery Storage Grant',
    agency: 'USDA Rural Development — Hawaii & Western Pacific',
    grantType: 'Renewable Energy Grant',
    maxFundingAmount: Math.min(500000, Math.max(75000, Math.round(effectiveAcreage * 14000 + 60000))),
    matchRequirement: 'Up to 50% federal grant covering photovoltaic + battery microgrid systems',
    purpose: 'Offsets Hawaii’s high electric rates ($0.40+/kWh) with ground-mount PV arrays, cold-storage solar roofs, and battery backup.',
    eligibilityCriteria: 'Hawaii agricultural producers and qualifying rural small businesses across Neighbor Islands and Rural Oahu.',
    implementationSteps: [
      'Complete Hawaiian Electric (HECO) or KIUC solar interconnection pre-application.',
      'Obtain SAM.gov Unique Entity Identifier (UEI).',
      'Submit USDA Form RD 4280-3A with licensed Hawaii C-13/C-60 contractor quotes.',
      'Execute federal grant agreement prior to equipment procurement.'
    ],
    applicationWindow: 'Quarterly federal review cycles (March, June, September, December)',
    officialUrl: 'https://www.rd.usda.gov/hi'
  });

  grants.push({
    id: `grant-state-hi-hdoa-${Math.round(effectiveAcreage * 10)}`,
    name: 'Hawaii HDOA Specialty Crop & Agribusiness Micro-Grant',
    agency: 'State of Hawaii Department of Agriculture (HDOA) & ADC',
    grantType: 'State Preservation',
    maxFundingAmount: 125000,
    matchRequirement: '20% applicant cost share (cash or in-kind farm infrastructure)',
    purpose: `Capital support for Hawaii food self-sufficiency, value-added processing (${topBizName}), coffee/cacao mills, and biosecurity fencing.`,
    eligibilityCriteria: 'Commercial agricultural producers operating on Hawaii State Land Use Agricultural parcels with Hawaii Tax Clearance.',
    implementationSteps: [
      'Obtain Hawaii Compliance Express (HCE) Certificate of Good Standing via DCCA.',
      'Submit HDOA Market Development Branch proposal demonstrating local island food impact.',
      'Complete project milestones and submit reimbursement invoices to HDOA.'
    ],
    applicationWindow: 'Annual Hawaii legislative funding cycle (Feb - June)',
    officialUrl: 'https://hdoa.hawaii.gov/'
  });

  if (
    businessCategory === 'Artisanal Processing' ||
    businessCategory === 'High-Value Food Production' ||
    businessCategory === 'Agritourism & Events' ||
    soilRating === 'Prime Farmland'
  ) {
    grants.push({
      id: `grant-vapg-hi-${Math.round(effectiveAcreage * 10)}`,
      name: 'USDA Value-Added Producer Grant (VAPG) — Hawaii Export Track',
      agency: 'USDA Rural Development',
      grantType: 'Value-Added Ag Grant',
      maxFundingAmount: 250000,
      matchRequirement: '1:1 matching funds (cash, harvest inventory, or operator equity)',
      purpose: `Working capital for roasting, chocolate making, botanical extraction, certified packaging, and Mainland/Japan direct marketing for ${topBizName}.`,
      eligibilityCriteria: 'Independent Hawaii agricultural producers and farm cooperatives.',
      implementationSteps: [
        'Prepare 3-year commercial feasibility pro-forma.',
        'Collect letters of intent from Hawaii hospitality buyers or retail grocers.',
        'Submit application via Grants.gov during annual spring solicitation.'
      ],
      applicationWindow: 'Annual spring competitive window',
      officialUrl: 'https://www.rd.usda.gov/programs-services/business-programs/value-added-producer-grants'
    });
  }

  return grants;
}

/**
 * Generates exactly 100 100% Hawaii-only MLS & investment properties
 * across Oahu, Hawaii Island, Maui, Kauai, Molokai, and Lanai.
 */
export function generate100Properties(): InvestmentProperty[] {
  const properties: InvestmentProperty[] = INITIAL_PROPERTIES.map((p) => ({
    ...p,
    eligibleLandGrants:
      p.eligibleLandGrants && p.eligibleLandGrants.length > 0
        ? p.eligibleLandGrants
        : getEligibleLandGrantsForProperty(
            'HI',
            p.acreage,
            p.businessIdeas[0]?.category || 'High-Value Food Production',
            p.businessIdeas[0]?.name || 'Hawaii Agro-Venture',
            p.soil.nrcsSoilSurveyRating
          )
  }));

  const targetCount = 100;
  let seq = 1;

  while (properties.length < targetCount) {
    const idx = properties.length;
    // Weight distribution similar to HiCentral / Hawaii real estate market:
    // Oahu ~42%, Hawaii Island ~24%, Maui ~18%, Kauai ~11%, Molokai/Lanai ~5%
    const districtWeights = [0, 0, 1, 2, 2, 3, 3, 4, 0, 5];
    const districtIdx = districtWeights[idx % districtWeights.length];
    const district = HAWAII_DISTRICTS[districtIdx];

    const isLanai = district.island === 'Molokai' && seq % 3 === 0;
    const island: HawaiiIsland = isLanai ? 'Lanai' : district.island;
    const city = isLanai ? 'Lanai City' : district.cities[(idx * 3 + seq) % district.cities.length];
    const neighborhood = isLanai
      ? 'Lanai City'
      : district.neighborhoods[(idx * 2 + seq) % district.neighborhoods.length];
    const street = district.streets[(idx + seq * 2) % district.streets.length];
    const zipCode = isLanai ? '96763' : district.zipCodes[(idx + seq) % district.zipCodes.length];

    // Determine MLS Category (Single-Family, Condo/Townhouse, Vacant & Ag Land, Multi-Family)
    let mlsCategory: MlsPropertyCategory = 'Single-Family';
    if (district.island === 'Oahu' && districtIdx === 0 && seq % 3 === 0) {
      mlsCategory = 'Condo / Townhouse';
    } else if ((district.island === 'Maui' || district.island === 'Hawaii Island' || district.island === 'Kauai') && seq % 5 === 0) {
      mlsCategory = 'Condo / Townhouse';
    } else if (seq % 2 === 0) {
      mlsCategory = 'Vacant & Ag Land';
    } else if (seq % 11 === 0) {
      mlsCategory = 'Multi-Family';
    }

    const isCondo = mlsCategory === 'Condo / Townhouse';
    const isLand = mlsCategory === 'Vacant & Ag Land';

    // Authentic Hawaii Fee Simple vs Leasehold (roughly 84% Fee Simple, 16% Leasehold, mostly Oahu/Maui condos)
    const tenure: LandTenure =
      (isCondo && seq % 3 === 0) || (!isCondo && seq % 14 === 0) ? 'Leasehold' : 'Fee Simple';

    const distressType = district.distressTypes[(idx + seq) % district.distressTypes.length];
    const isAuction = distressType.includes('Auction') || distressType.includes('Sale') || distressType.includes('Lien');

    const mlsStatus: MlsListingStatus = isAuction
      ? 'Auction'
      : seq % 4 === 0
      ? 'Open House'
      : seq % 9 === 0
      ? 'In Escrow'
      : 'Active';

    const openHouse =
      mlsStatus === 'Open House'
        ? seq % 2 === 0
          ? 'Sun 2:00 PM - 5:00 PM'
          : 'Sat 1:00 PM - 4:00 PM'
        : undefined;

    // Realistic Hawaii coordinates within island bounds
    const latFrac = ((idx * 37 + seq * 13) % 100) / 100;
    const lngFrac = ((idx * 53 + seq * 17) % 100) / 100;
    const lat = isLanai
      ? Number((20.80 + latFrac * 0.08).toFixed(4))
      : Number((district.latRange[0] + latFrac * (district.latRange[1] - district.latRange[0])).toFixed(4));
    const lng = isLanai
      ? Number((-156.97 + lngFrac * 0.09).toFixed(4))
      : Number((district.lngRange[0] + lngFrac * (district.lngRange[1] - district.lngRange[0])).toFixed(4));

    const acreage = isCondo
      ? Number((0.04 + (seq % 6) * 0.01).toFixed(2))
      : isLand
      ? Number((2.5 + ((idx * 7 + seq * 3) % 32) * 0.85).toFixed(1))
      : Number((0.18 + ((idx + seq) % 12) * 0.22).toFixed(2));

    const bedrooms = isLand ? (seq % 3 === 0 ? 2 : 0) : isCondo ? 1 + (seq % 3) : 3 + (seq % 3);
    const bathrooms = isLand ? (bedrooms > 0 ? 1.5 : 0) : isCondo ? 1 + (seq % 2) : 2 + (seq % 3) * 0.5;
    const interiorSqFt = isLand
      ? bedrooms > 0
        ? 1180 + (seq % 6) * 140
        : 0
      : isCondo
      ? 680 + (seq % 9) * 145
      : 1650 + (seq % 10) * 230;

    // Realistic Hawaii pricing by island, category, and tenure
    let basePrice = 895000;
    if (isCondo) {
      basePrice = tenure === 'Leasehold' ? 325000 + (seq % 7) * 45000 : 615000 + (seq % 9) * 115000;
    } else if (isLand) {
      basePrice =
        island === 'Oahu'
          ? 645000 + (seq % 8) * 110000
          : island === 'Maui' || island === 'Kauai'
          ? 585000 + (seq % 8) * 115000
          : 315000 + (seq % 9) * 85000;
    } else {
      basePrice =
        island === 'Oahu'
          ? 985000 + (seq % 8) * 140000
          : island === 'Maui' || island === 'Kauai'
          ? 940000 + (seq % 8) * 135000
          : 675000 + (seq % 8) * 110000;
    }

    // Apply distress basis discount if distressed
    const distressDiscountFactor = distressType === 'Active MLS Listing' ? 0.92 : 0.68 + (seq % 5) * 0.04;
    const askingPrice = Math.round((basePrice * distressDiscountFactor) / 5000) * 5000;
    const estimatedARV = Math.round((basePrice * (1.12 + (seq % 4) * 0.05)) / 5000) * 5000;

    const soilPick = district.soilSeriesList[(idx + seq) % district.soilSeriesList.length];
    const zoningPick = district.zoningArchetypes[(idx + seq) % district.zoningArchetypes.length];
    const bizPick = district.businessArchetypes[(idx + seq) % district.businessArchetypes.length];

    const mlsNumber = `2026${String(10400 + idx * 47 + seq * 3).slice(0, 5)}`;
    const tmkSec = `${1 + (seq % 9)}`;
    const tmkPlat = String(10 + ((idx * 3 + seq) % 88)).padStart(3, '0');
    const tmkParcel = String(1 + ((idx + seq * 5) % 95)).padStart(3, '0');
    const tmkNumber = `${district.tmkPrefix}-${tmkSec}-${tmkPlat}-${tmkParcel}`;

    const buildingName = isCondo
      ? district.condoBuildings[(idx + seq) % district.condoBuildings.length]
      : undefined;

    const streetNumber = `${100 + ((idx * 83 + seq * 19) % 8800)}`;
    const address = isCondo
      ? `${streetNumber} ${street} #${300 + ((idx * 17 + seq * 11) % 2400)}`
      : `${streetNumber} ${street}`;

    const title = isCondo
      ? `${buildingName} #${300 + ((idx * 17 + seq * 11) % 2400)} — ${neighborhood}`
      : isLand
      ? `${acreage} AC ${neighborhood} ${island} ${distressType === 'Active MLS Listing' ? 'Ag Estate' : distressType.split(' ')[0] + ' Parcel'}`
      : `${neighborhood} ${tenure} Island Residence — ${city}`;

    const delinquentTaxes = isAuction ? Math.round(askingPrice * 0.018) : 0;
    const clearingCosts = delinquentTaxes + (isAuction ? 4500 : 3500);
    const rehabCapEx = isCondo ? Math.round(askingPrice * 0.04) : Math.round(askingPrice * 0.09);
    const totalBasis = askingPrice + clearingCosts + rehabCapEx;
    const annualNOI = Math.round(
      Math.max(
        askingPrice * 0.065,
        (isLand ? bizPick.noi * 0.72 : askingPrice * 0.085) + (seq % 5) * 4200
      )
    );
    const capRate = Number(((annualNOI / Math.max(1, totalBasis)) * 100).toFixed(1));
    const discountPct = Number((((estimatedARV - totalBasis) / Math.max(1, estimatedARV)) * 100).toFixed(1));

    const imageKey: HawaiiImageKey = isCondo
      ? 'honolulu-condo'
      : island === 'Oahu'
      ? 'oahu-estate'
      : island === 'Maui' || island === 'Lanai'
      ? 'maui-estate'
      : island === 'Hawaii Island'
      ? 'kona-farm'
      : 'kauai-home';

    const suitableCrops = district.cropArchetypes.map((c, cIdx) => ({
      cropName: c.name,
      scientificFamily: c.family,
      suitabilityScore: Math.min(99, 89 + ((idx + cIdx * 3) % 10)),
      harvestWindow: cIdx === 0 ? 'Year-Round / Peak Summer' : 'Spring - Autumn',
      estYieldPerAcre: c.yield,
      estGrossRevenuePerAcre: c.rev,
      waterRequirement: c.water,
      soilPhPreference: c.ph,
      soilTextureFit: soilPick.texture,
      marketDemandRating: (cIdx === 0 ? 'High Niche / Premium' : 'Regional Direct-to-Consumer') as 'High Niche / Premium' | 'Regional Direct-to-Consumer',
      agronomicNotes: c.notes
    }));

    const businessIdeas: BusinessOpportunity[] = [
      {
        id: `biz-hi-${idx}-1`,
        name: bizPick.name,
        category: bizPick.category,
        startupCapex: bizPick.capex,
        estAnnualRevenue: Math.round(bizPick.noi * 1.85),
        estAnnualNOI: bizPick.noi,
        paybackPeriodYears: Number((bizPick.capex / Math.max(1, bizPick.noi)).toFixed(1)),
        roiPercentage: Number(((bizPick.noi / Math.max(1, bizPick.capex)) * 100).toFixed(1)),
        whyUniqueToArea: bizPick.why,
        keyRegulatoryHurdle: bizPick.hurdle,
        citations: [
          {
            title: bizPick.citeTitle,
            url: 'https://hdoa.hawaii.gov/',
            sourceType: 'Government / USDA',
            excerpt: `Regional Hawaii data supporting high-margin ${bizPick.category.toLowerCase()} yields in ${neighborhood}, ${island}.`
          }
        ]
      }
    ];

    const liens = isAuction
      ? [
          {
            lienType: 'County Ad Valorem Tax' as const,
            claimant: `${district.county} Real Property Tax Division`,
            amount: delinquentTaxes,
            priority: 'Super-Priority' as const,
            status: 'Survives Foreclosure' as const,
            notes: `Delinquent Hawaii county tax balance on TMK ${tmkNumber}`
          },
          {
            lienType: '1st Mortgage / Deed of Trust' as const,
            claimant: 'Pacific Island Mortgage Trust',
            amount: Math.round(askingPrice * 0.85),
            priority: 'Senior' as const,
            status: 'Extinguished at Sale' as const,
            notes: 'Senior foreclosing encumbrance cleared upon Hawaii Circuit Court confirmation'
          }
        ]
      : [];

    const prop: InvestmentProperty = {
      id: `hi-${island.toLowerCase().replace(/\s+/g, '')}-${String(idx + 1).padStart(3, '0')}`,
      title,
      address,
      city,
      county: district.county,
      state: 'HI',
      zipCode,
      island,
      neighborhood,
      mlsNumber,
      tmkNumber,
      tenure,
      mlsStatus,
      mlsCategory,
      bedrooms,
      bathrooms,
      interiorSqFt,
      buildingName,
      monthlyMaintenanceFee: isCondo ? 680 + (seq % 8) * 115 : mlsCategory === 'Single-Family' && seq % 4 === 0 ? 185 : 0,
      openHouse,
      viewType: district.views[(idx + seq) % district.views.length],
      daysOnMarket: 2 + ((idx * 7 + seq * 3) % 58),
      listingBrokerage: district.brokerages[(idx + seq) % district.brokerages.length],
      listingAgent: district.agents[(idx + seq) % district.agents.length],
      imageKey,
      coordinates: { lat, lng },
      parcelIdAPN: tmkNumber,
      acreage,
      distressType,
      auctionDate: isAuction
        ? `2026-12-${String(10 + (seq % 18)).padStart(2, '0')} 12:00 PM HST`
        : undefined,
      auctionVenue: isAuction ? `${district.county} Circuit Court Steps, Hawaii` : undefined,
      isRedemptionPeriodActive: distressType === 'Tax Deed Sale' || distressType === 'Tax Lien Certificate',
      propertyType: isCondo
        ? 'Oceanview Condominium'
        : isLand
        ? 'Agricultural Land'
        : 'Single-Family Residence',
      currentCondition: isCondo
        ? 'Turnkey Residence'
        : isLand
        ? 'Operational Farm Needs Capital'
        : 'Updated Island Estate',
      imageUrl: imageKey,
      summaryPitch: `${tenure} ${mlsCategory.toLowerCase()} in ${neighborhood}, ${island} (${district.county}). Features ${district.views[(idx + seq) % district.views.length].toLowerCase()} views, ${soilPick.name} volcanic terrain, and strong Hawaii rental and specialty ag upside.`,
      soil: {
        soilSeries: soilPick.name,
        usdaTaxonomy: soilPick.taxonomy,
        textureDescription: soilPick.texture,
        phRange: soilPick.ph,
        organicMatterPercentage: Number((3.8 + (seq % 5) * 0.9).toFixed(1)),
        drainageClass: soilPick.drainage,
        hardinessZone: soilPick.zone,
        frostFreeDays: 365,
        annualRainfallInches: soilPick.rainfall,
        waterRightsIncluded: true,
        waterTableDepthFt:
          island === 'Oahu'
            ? 'Honolulu Board of Water Supply / Ag Ditch'
            : `${district.county} Water Dept. / Catchment`,
        nrcsSoilSurveyRating: soilPick.rating
      },
      suitableCrops,
      zoning: {
        code: zoningPick.code,
        title: zoningPick.title,
        jurisdiction: `${district.county} Planning Department`,
        permittedUses: zoningPick.permitted,
        conditionalUses: zoningPick.conditional,
        prohibitedUses: ['Unpermitted transient rentals outside resort zones', 'Heavy industrial'],
        setbacks: { frontFt: 20, sideFt: 10, rearFt: 15 },
        maxBuildingHeightFt: isCondo ? 350 : 30,
        maxLotCoveragePercent: isCondo ? 75 : 35,
        minimumLotSizeAcres: isLand ? 5.0 : 0.15,
        overlayDistricts: [`${island} Sustainable Community Plan`, 'Hawaii Coastal Zone Management'],
        agRollbackTaxRisk: isLand,
        ordinanceRefUrl: 'https://planning.hawaii.gov/'
      },
      liens,
      businessIdeas,
      eligibleLandGrants: getEligibleLandGrantsForProperty(
        'HI',
        acreage,
        bizPick.category,
        bizPick.name,
        soilPick.rating
      ),
      financials: {
        askingOrOpeningBid: askingPrice,
        estimatedARV,
        taxAssessedValue: Math.round(askingPrice * 0.96),
        delinquentTaxesTotal: delinquentTaxes,
        juniorLiensTotal: 0,
        estimatedClearingCosts: clearingCosts,
        estimatedCapExRehab: rehabCapEx,
        holdingCostsAnnual: Math.round(askingPrice * 0.011),
        redemptionPeriodMonths: distressType.includes('Tax') ? 12 : 0,
        statutoryRedemptionInterestRate: distressType.includes('Tax') ? 12 : undefined,
        grossRentalPotentialAnnual: Math.round(annualNOI * 1.28),
        netOperatingIncomeProjected: annualNOI,
        capRate,
        cashOnCashReturn: Number((capRate * 1.22).toFixed(1)),
        irr5Year: Number((capRate + 9.5).toFixed(1)),
        lienToValueRatio: Number((delinquentTaxes / Math.max(1, estimatedARV)).toFixed(2)),
        equitySpreadDiscount: Math.max(8.5, discountPct)
      },
      tags: [island, neighborhood, tenure, mlsCategory, distressType === 'Active MLS Listing' ? 'MLS Active' : distressType]
    };

    properties.push(prop);
    seq++;
  }

  return properties;
}
