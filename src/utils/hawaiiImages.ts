import hawaiiOahuHero from '../assets/images/hawaii_oahu_hero_1796584755570.jpg';
import oahuKahalaEstate from '../assets/images/oahu_kahala_estate_1796584756008.jpg';
import honoluluKakaakoCondo from '../assets/images/honolulu_kakaako_condo_1796584756342.jpg';
import mauiUpcountryEstate from '../assets/images/maui_upcountry_estate_1796584757141.jpg';
import bigislandKonaFarm from '../assets/images/bigisland_kona_farm_1796584757473.jpg';
import kauaiNorthshoreHome from '../assets/images/kauai_northshore_home_1796584758022.jpg';
import { HawaiiImageKey, InvestmentProperty } from '../types/property';

export const HAWAII_HERO_IMAGE = hawaiiOahuHero;

export const HAWAII_IMAGE_MAP: Record<HawaiiImageKey, string> = {
  'oahu-hero': hawaiiOahuHero,
  'oahu-estate': oahuKahalaEstate,
  'honolulu-condo': honoluluKakaakoCondo,
  'maui-estate': mauiUpcountryEstate,
  'kona-farm': bigislandKonaFarm,
  'kauai-home': kauaiNorthshoreHome,
};

export function getFallbackHawaiiImage(
  property: Pick<InvestmentProperty, 'imageKey' | 'island' | 'mlsCategory' | 'propertyType'>
): string {
  if (property.imageKey && HAWAII_IMAGE_MAP[property.imageKey]) {
    return HAWAII_IMAGE_MAP[property.imageKey];
  }

  if (property.mlsCategory === 'Condo / Townhouse' || property.propertyType === 'Oceanview Condominium') {
    return honoluluKakaakoCondo;
  }

  switch (property.island) {
    case 'Oahu':
      return oahuKahalaEstate;
    case 'Maui':
    case 'Lanai':
      return mauiUpcountryEstate;
    case 'Hawaii Island':
      return bigislandKonaFarm;
    case 'Kauai':
    case 'Molokai':
      return kauaiNorthshoreHome;
    default:
      return oahuKahalaEstate;
  }
}

export function resolveHawaiiPropertyImage(
  property: Pick<InvestmentProperty, 'imageUrl' | 'imageKey' | 'island' | 'mlsCategory' | 'propertyType'>
): string {
  if (
    property.imageUrl &&
    (property.imageUrl.startsWith('https://') || property.imageUrl.startsWith('http://'))
  ) {
    return property.imageUrl;
  }

  return getFallbackHawaiiImage(property);
}
