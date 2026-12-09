import {
  FilterOptions,
  InvestmentProperty,
  LienRecord,
  SoilProfile,
  CropProjectionInput,
  MaintenanceExpenseInput,
  CropYearProjection,
  FiveYearProjectionResult
} from '../types/property';

/**
 * Calculates Capitalization Rate (Cap Rate)
 */
export function calculateCapRate(annualNOI: number, totalCost: number): number {
  if (totalCost <= 0) return 0;
  const rate = (annualNOI / totalCost) * 100;
  return Number(rate.toFixed(2));
}

/**
 * Calculates Cash-on-Cash Return
 */
export function calculateCashOnCash(
  netAnnualCashFlow: number,
  cashInvested: number
): number {
  if (cashInvested <= 0) return 0;
  const coc = (netAnnualCashFlow / cashInvested) * 100;
  return Number(coc.toFixed(2));
}

/**
 * Calculates Total Senior Surviving Liens
 */
export function calculateSurvivingLienExposure(liens: LienRecord[]): {
  survivingTotal: number;
  extinguishedTotal: number;
  allLiensTotal: number;
} {
  let survivingTotal = 0;
  let extinguishedTotal = 0;

  for (const lien of liens) {
    if (lien.status === 'Survives Foreclosure' || lien.status === 'Must Be Cleared') {
      survivingTotal += lien.amount;
    } else {
      extinguishedTotal += lien.amount;
    }
  }

  return {
    survivingTotal,
    extinguishedTotal,
    allLiensTotal: survivingTotal + extinguishedTotal,
  };
}

/**
 * Calculates Equity Spread and Discount below ARV
 */
export function calculateEquitySpread(
  arv: number,
  purchaseBid: number,
  clearingCosts: number,
  rehabCapEx: number
): {
  totalBasis: number;
  netEquity: number;
  discountPercentage: number;
} {
  const totalBasis = purchaseBid + clearingCosts + rehabCapEx;
  const netEquity = Math.max(0, arv - totalBasis);
  const discountPercentage = arv > 0 ? ((arv - totalBasis) / arv) * 100 : 0;

  return {
    totalBasis,
    netEquity,
    discountPercentage: Number(discountPercentage.toFixed(1)),
  };
}

/**
 * Maximum Allowable Offer (MAO)
 */
export function calculateMaxAllowableOffer(
  arv: number,
  rehabCapEx: number,
  clearingCosts: number,
  targetLtv = 0.65
): number {
  const offer = arv * targetLtv - (rehabCapEx + clearingCosts);
  return Math.max(0, Math.round(offer));
}

/**
 * Calculates Total Potential Land Grant Funding available for a parcel
 */
export function calculateTotalGrantFunding(grants: Array<{ maxFundingAmount: number }>): number {
  if (!grants || !Array.isArray(grants)) return 0;
  return grants.reduce((sum, g) => sum + (g.maxFundingAmount || 0), 0);
}

/**
 * Scores soil suitability (0 to 100) based on drainage, pH range, and USDA rating
 */
export function scoreSoilQuality(soil: SoilProfile): number {
  let score = 50;

  if (soil.nrcsSoilSurveyRating === 'Prime Farmland') score += 25;
  else if (soil.nrcsSoilSurveyRating === 'Farmland of Statewide Importance') score += 18;
  else if (soil.nrcsSoilSurveyRating === 'Prime if Irrigated') score += 15;

  if (soil.drainageClass === 'Well Drained') score += 15;
  else if (soil.drainageClass === 'Moderately Well Drained') score += 10;
  else if (soil.drainageClass === 'Somewhat Poorly Drained') score -= 10;

  if (soil.waterRightsIncluded) score += 10;

  return Math.min(100, Math.max(0, score));
}

/**
 * Filters and sorts Hawaii MLS & investment properties
 */
export function filterAndSortProperties(
  properties: InvestmentProperty[],
  filters: FilterOptions
): InvestmentProperty[] {
  return properties
    .filter((prop) => {
      // Multi-field HiCentral search: MLS #, TMK, address, building, neighborhood, island, crops, business
      if (filters.searchQuery.trim()) {
        const q = filters.searchQuery.toLowerCase().trim();
        const matchTitle = prop.title.toLowerCase().includes(q);
        const matchAddress = prop.address.toLowerCase().includes(q);
        const matchCity = prop.city.toLowerCase().includes(q);
        const matchCounty = prop.county.toLowerCase().includes(q);
        const matchState = prop.state.toLowerCase().includes(q);
        const matchIsland = (prop.island || '').toLowerCase().includes(q);
        const matchNeighborhood = (prop.neighborhood || '').toLowerCase().includes(q);
        const matchMls = (prop.mlsNumber || '').toLowerCase().includes(q);
        const matchTmk = (prop.tmkNumber || prop.parcelIdAPN || '').toLowerCase().includes(q);
        const matchBuilding = (prop.buildingName || '').toLowerCase().includes(q);
        const matchTags = prop.tags.some((t) => t.toLowerCase().includes(q));
        const matchCrops = prop.suitableCrops.some((c) =>
          c.cropName.toLowerCase().includes(q)
        );
        const matchBusiness = prop.businessIdeas.some((b) =>
          b.name.toLowerCase().includes(q) || b.category.toLowerCase().includes(q)
        );

        if (
          !matchTitle &&
          !matchAddress &&
          !matchCity &&
          !matchCounty &&
          !matchState &&
          !matchIsland &&
          !matchNeighborhood &&
          !matchMls &&
          !matchTmk &&
          !matchBuilding &&
          !matchTags &&
          !matchCrops &&
          !matchBusiness
        ) {
          return false;
        }
      }

      // Island filter (Oahu, Maui, Hawaii Island, Kauai, Molokai, Lanai)
      if (filters.island && prop.island !== filters.island) {
        return false;
      }

      // State filter (legacy compatibility)
      if (filters.state && prop.state !== filters.state) {
        return false;
      }

      // MLS Property Category filter
      if (filters.mlsCategory && prop.mlsCategory !== filters.mlsCategory) {
        return false;
      }

      // Tenure filter (Fee Simple vs Leasehold)
      if (filters.tenure && prop.tenure !== filters.tenure) {
        return false;
      }

      // Open House filter
      if (filters.openHouseOnly && !prop.openHouse && prop.mlsStatus !== 'Open House') {
        return false;
      }

      // Minimum Bedrooms
      if (filters.minBeds && filters.minBeds > 0 && (prop.bedrooms || 0) < filters.minBeds) {
        return false;
      }

      // Distress type
      if (
        filters.distressTypes.length > 0 &&
        !filters.distressTypes.includes(prop.distressType)
      ) {
        return false;
      }

      // Price range
      if (
        prop.financials.askingOrOpeningBid < filters.minPrice ||
        prop.financials.askingOrOpeningBid > filters.maxPrice
      ) {
        return false;
      }

      // Acreage range
      if (
        prop.acreage < filters.minAcreage ||
        prop.acreage > filters.maxAcreage
      ) {
        return false;
      }

      // Soil prime only
      if (filters.soilQualityOnlyPrime) {
        if (
          prop.soil.nrcsSoilSurveyRating !== 'Prime Farmland' &&
          prop.soil.nrcsSoilSurveyRating !== 'Farmland of Statewide Importance'
        ) {
          return false;
        }
      }

      // Crop category match
      if (filters.cropCategories.length > 0) {
        const hasCropMatch = prop.suitableCrops.some((crop) =>
          filters.cropCategories.some(
            (cat) =>
              crop.cropName.toLowerCase().includes(cat.toLowerCase()) ||
              crop.scientificFamily.toLowerCase().includes(cat.toLowerCase())
          )
        );
        if (!hasCropMatch) return false;
      }

      // Business category match
      if (filters.businessCategories.length > 0) {
        const hasBusinessMatch = prop.businessIdeas.some((idea) =>
          filters.businessCategories.includes(idea.category)
        );
        if (!hasBusinessMatch) return false;
      }

      // Zoning type
      if (filters.zoningTypes.length > 0) {
        const hasZoningMatch = filters.zoningTypes.some(
          (z) =>
            prop.zoning.code.toLowerCase().includes(z.toLowerCase()) ||
            prop.zoning.title.toLowerCase().includes(z.toLowerCase())
        );
        if (!hasZoningMatch) return false;
      }

      // Lien Risk Filter
      if (filters.maxLienRisk === 'Clean / Low Risk') {
        const { survivingTotal } = calculateSurvivingLienExposure(prop.liens);
        if (survivingTotal > 20000 || prop.financials.lienToValueRatio > 0.15) {
          return false;
        }
      } else if (filters.maxLienRisk === 'Moderate') {
        if (prop.financials.lienToValueRatio > 0.4) {
          return false;
        }
      }

      // Land Grant Programs Filter
      if (filters.minGrantFunding && filters.minGrantFunding > 0) {
        const totalGrants = calculateTotalGrantFunding(prop.eligibleLandGrants || []);
        if (totalGrants < filters.minGrantFunding) {
          return false;
        }
      }

      if (filters.grantCategory) {
        const hasCategory = (prop.eligibleLandGrants || []).some(
          (g) =>
            g.grantType.toLowerCase().includes(filters.grantCategory!.toLowerCase()) ||
            g.name.toLowerCase().includes(filters.grantCategory!.toLowerCase())
        );
        if (!hasCategory) return false;
      }

      return true;
    })
    .sort((a, b) => {
      switch (filters.sortBy) {
        case 'newest':
          return (a.daysOnMarket ?? 30) - (b.daysOnMarket ?? 30);
        case 'price-low':
          return a.financials.askingOrOpeningBid - b.financials.askingOrOpeningBid;
        case 'price-high':
          return b.financials.askingOrOpeningBid - a.financials.askingOrOpeningBid;
        case 'cap-rate-high':
          return b.financials.capRate - a.financials.capRate;
        case 'acreage-high':
          return b.acreage - a.acreage;
        case 'arv-discount-high':
          return b.financials.equitySpreadDiscount - a.financials.equitySpreadDiscount;
        default:
          return 0;
      }
    });
}

/**
 * Calculates 5-Year Financial Projection incorporating crop yields, maintenance, grants, and appreciation
 */
export function calculateFiveYearCropROI(
  property: InvestmentProperty,
  crops: CropProjectionInput[],
  maintenance: MaintenanceExpenseInput,
  options?: {
    customPurchaseBid?: number;
    customInitialCapEx?: number;
    annualLandAppreciationPct?: number;
    grantSubsidyAnnualShare?: number;
  }
): FiveYearProjectionResult {
  const purchasePrice = options?.customPurchaseBid ?? property.financials.askingOrOpeningBid;
  const initialCapEx = options?.customInitialCapEx ?? property.financials.estimatedCapExRehab;
  const { survivingTotal } = calculateSurvivingLienExposure(property.liens);
  const closingAndClearing = property.financials.estimatedClearingCosts || survivingTotal + 3500;

  const initialInvestmentBasis = Math.max(1, purchasePrice + initialCapEx + closingAndClearing);
  const landAppreciationRate = (options?.annualLandAppreciationPct ?? 5.2) / 100;

  const totalGrantPool = calculateTotalGrantFunding(property.eligibleLandGrants || []);
  const annualGrantSubsidy = options?.grantSubsidyAnnualShare ?? Math.min(25000, Math.round(totalGrantPool / 5));

  const yearByYear: CropYearProjection[] = [];
  let cumulativeCashFlow = 0;
  let breakEvenYear: number | null = null;
  let fiveYearTotalGrossRevenue = 0;
  let fiveYearTotalMaintenanceExpenses = 0;

  let currentLandValue = property.financials.estimatedARV || purchasePrice * 1.35;

  for (let year = 1; year <= 5; year++) {
    let yearGrossCropRev = 0;
    let yearCropProdCosts = 0;

    for (const crop of crops) {
      const maturityMultiplier = Math.pow(1 + crop.annualYieldGrowthPct / 100, year - 1);
      const priceMultiplier = Math.pow(1 + crop.annualPriceInflationPct / 100, year - 1);

      const effectiveYieldPerAcre = crop.expectedYieldPerAcre * maturityMultiplier;
      const effectivePrice = crop.pricePerUnit * priceMultiplier;
      const totalUnitsHarvested = effectiveYieldPerAcre * crop.plantedAcres;

      const cropGross = totalUnitsHarvested * effectivePrice;
      const cropCosts = crop.annualProductionCostPerAcre * crop.plantedAcres * Math.pow(1 + 0.025, year - 1);

      yearGrossCropRev += cropGross;
      yearCropProdCosts += cropCosts;
    }

    const cropNetMargin = yearGrossCropRev - yearCropProdCosts;

    const expenseInflation = Math.pow(1 + maintenance.annualExpenseInflationPct / 100, year - 1);
    const baseMaintenanceSum =
      maintenance.propertyTaxesAnnual +
      maintenance.insuranceAndLiability +
      maintenance.irrigationAndWaterPumping +
      maintenance.soilAmendmentAndCompost +
      maintenance.equipmentRepairsAndFuel +
      maintenance.laborAndManagement +
      maintenance.contingencyReserves;

    const totalMaintenanceCosts = Math.round(baseMaintenanceSum * expenseInflation);

    const subsidies = year <= 3 ? annualGrantSubsidy : Math.round(annualGrantSubsidy * 0.5);
    const netOperatingIncome = Math.round(cropNetMargin - totalMaintenanceCosts + subsidies);

    const holdingCosts = Math.round((property.financials.holdingCostsAnnual || 4500) * Math.pow(1.02, year - 1));
    const netCashFlow = netOperatingIncome - holdingCosts;

    cumulativeCashFlow += netCashFlow;
    currentLandValue = Math.round(currentLandValue * (1 + landAppreciationRate));

    const yearRoiPct = Number(((netCashFlow / initialInvestmentBasis) * 100).toFixed(2));

    if (cumulativeCashFlow >= initialInvestmentBasis && breakEvenYear === null) {
      const priorCumulative = cumulativeCashFlow - netCashFlow;
      const deficit = initialInvestmentBasis - priorCumulative;
      const fraction = netCashFlow > 0 ? deficit / netCashFlow : 1;
      breakEvenYear = Number((year - 1 + Math.min(0.99, Math.max(0.01, fraction))).toFixed(1));
    }

    fiveYearTotalGrossRevenue += yearGrossCropRev;
    fiveYearTotalMaintenanceExpenses += totalMaintenanceCosts + yearCropProdCosts;

    yearByYear.push({
      year,
      grossCropRevenue: Math.round(yearGrossCropRev),
      totalProductionCosts: Math.round(yearCropProdCosts),
      cropNetMargin: Math.round(cropNetMargin),
      totalMaintenanceCosts,
      landGrantSubsidiesReceived: subsidies,
      netOperatingIncome,
      debtServiceOrHoldingCosts: holdingCosts,
      netCashFlow,
      cumulativeCashFlow,
      estimatedLandAppreciationValue: currentLandValue,
      yearRoiPct
    });
  }

  const fiveYearTotalNetCashFlow = cumulativeCashFlow;
  const terminalLandEquity = currentLandValue;
  const landGain = terminalLandEquity - purchasePrice;
  const fiveYearNetProfit = fiveYearTotalNetCashFlow + landGain;

  const fiveYearTotalROI = Number(((fiveYearNetProfit / initialInvestmentBasis) * 100).toFixed(1));
  const totalReturnMultiple = (initialInvestmentBasis + fiveYearNetProfit) / initialInvestmentBasis;
  const fiveYearAnnualizedROI =
    totalReturnMultiple > 0
      ? Number(((Math.pow(totalReturnMultiple, 1 / 5) - 1) * 100).toFixed(1))
      : 0;

  return {
    propertyId: property.id,
    propertyTitle: property.title,
    initialInvestmentBasis: Math.round(initialInvestmentBasis),
    breakEvenYear,
    fiveYearTotalGrossRevenue: Math.round(fiveYearTotalGrossRevenue),
    fiveYearTotalMaintenanceExpenses: Math.round(fiveYearTotalMaintenanceExpenses),
    fiveYearTotalNetCashFlow: Math.round(fiveYearTotalNetCashFlow),
    fiveYearEstimatedTerminalValue: Math.round(currentLandValue),
    fiveYearNetProfit: Math.round(fiveYearNetProfit),
    fiveYearAnnualizedROI,
    fiveYearTotalROI,
    yearByYear
  };
}

/**
 * Builds sensible default crop inputs from the property's agronomic profile
 */
export function getDefaultCropInputs(property: InvestmentProperty): CropProjectionInput[] {
  const effectiveAcres = Math.max(0.5, property.acreage);
  if (property.suitableCrops && property.suitableCrops.length > 0) {
    return property.suitableCrops.slice(0, 3).map((crop, idx) => {
      const share = idx === 0 ? 0.6 : idx === 1 ? 0.25 : 0.15;
      const plantedAcres = Math.max(0.5, Math.round(effectiveAcres * share * 10) / 10);

      const numMatch = crop.estYieldPerAcre.replace(/,/g, '').match(/\d+/);
      const expectedYield = numMatch ? parseInt(numMatch[0], 10) : 8000;
      const isLbs = crop.estYieldPerAcre.toLowerCase().includes('lb');
      const isBushel = crop.estYieldPerAcre.toLowerCase().includes('bushel');
      const isTon = crop.estYieldPerAcre.toLowerCase().includes('ton');

      const unit = isLbs ? 'lbs' : isBushel ? 'bushels' : isTon ? 'tons' : 'crates';
      const pricePerUnit = isLbs
        ? Number((crop.estGrossRevenuePerAcre / Math.max(1, expectedYield)).toFixed(2))
        : isBushel
        ? 14.5
        : 4.5;

      return {
        cropName: crop.cropName,
        plantedAcres,
        expectedYieldPerAcre: expectedYield,
        yieldUnit: unit,
        pricePerUnit: Math.max(0.5, pricePerUnit),
        annualYieldGrowthPct: 4.0,
        annualPriceInflationPct: 2.5,
        annualProductionCostPerAcre: Math.round(crop.estGrossRevenuePerAcre * 0.32)
      };
    });
  }

  return [
    {
      cropName: 'Hawaiian Estate Coffee & Tropical Fruit',
      plantedAcres: Math.max(1, Math.round(effectiveAcres * 0.7)),
      expectedYieldPerAcre: 3200,
      yieldUnit: 'lbs',
      pricePerUnit: 8.5,
      annualYieldGrowthPct: 4.5,
      annualPriceInflationPct: 2.5,
      annualProductionCostPerAcre: 5200
    }
  ];
}

/**
 * Builds sensible default maintenance inputs for Hawaii real estate & ag parcels
 */
export function getDefaultMaintenanceInputs(property: InvestmentProperty): MaintenanceExpenseInput {
  const acres = Math.max(0.5, property.acreage);
  const price = property.financials.askingOrOpeningBid;

  // Hawaii has the lowest residential/ag property tax rates in the US (~0.35% - 0.6%)
  const propertyTaxes = Math.round(price * 0.0045);
  const insurance = Math.round(Math.max(1600, acres * 95));
  const waterPumping = Math.round(Math.max(1400, acres * 130));
  const soilAmendment = Math.round(Math.max(1500, acres * 115));
  const equipmentFuel = Math.round(Math.max(1800, acres * 140));
  const labor = Math.round(Math.max(3800, acres * 320));
  const reserves = Math.round(Math.max(1200, acres * 75));

  return {
    propertyTaxesAnnual: propertyTaxes,
    insuranceAndLiability: insurance,
    irrigationAndWaterPumping: waterPumping,
    soilAmendmentAndCompost: soilAmendment,
    equipmentRepairsAndFuel: equipmentFuel,
    laborAndManagement: labor,
    contingencyReserves: reserves,
    annualExpenseInflationPct: 3.0
  };
}
