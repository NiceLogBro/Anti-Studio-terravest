/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { FilterToolbar } from './components/FilterToolbar';
import { PropertyCard } from './components/PropertyCard';
import { SimpleIndexTable } from './components/SimpleIndexTable';
import { PropertyMap } from './components/PropertyMap';
import { PropertyDossierModal } from './components/PropertyDossierModal';
import { CustomParcelModal } from './components/CustomParcelModal';
import { ComparisonModal } from './components/ComparisonModal';
import { SavedPropertiesModal } from './components/SavedPropertiesModal';
import { LegitimacyReportModal } from './components/LegitimacyReportModal';
import { ChatbotDrawer } from './components/ChatbotDrawer';
import { PrivateVaultDrawer } from './components/PrivateVaultDrawer';
import { LiveListingFinderModal } from './components/LiveListingFinderModal';
import {
  FilterOptions,
  HawaiiIsland,
  HawaiiImageKey,
  InvestmentProperty,
  LegitimacyValidationReport,
  VerifiedLiveListing
} from './types/property';
import { generate100Properties, getEligibleLandGrantsForProperty } from './utils/propertyGenerator';
import { calculateTotalGrantFunding, filterAndSortProperties } from './utils/underwriting';
import { useAuth } from './context/AuthContext';
import {
  ShieldAlert,
  RotateCcw,
  Plus,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  TableProperties,
  Map as MapIcon,
  Scale,
  Loader2,
  MessageSquare,
  BarChart3
} from 'lucide-react';

const DEFAULT_FILTERS: FilterOptions = {
  searchQuery: '',
  state: 'HI',
  island: '',
  mlsCategory: '',
  tenure: '',
  openHouseOnly: false,
  minBeds: 0,
  distressTypes: [],
  cropCategories: [],
  businessCategories: [],
  zoningTypes: [],
  minAcreage: 0,
  maxAcreage: 500,
  minPrice: 0,
  maxPrice: 100000000,
  maxLienRisk: 'All',
  soilQualityOnlyPrime: false,
  sortBy: 'newest'
};

const HAWAII_ISLAND_ORDER: HawaiiIsland[] = [
  'Oahu',
  'Maui',
  'Hawaii Island',
  'Kauai',
  'Molokai',
  'Lanai'
];

function inferIslandFromLiveListing(listing: VerifiedLiveListing): {
  island: HawaiiIsland;
  lat: number;
  lng: number;
  imageKey: HawaiiImageKey;
} {
  const county = (listing.location.county || '').toLowerCase();
  const city = (listing.location.city || '').toLowerCase();
  if (county.includes('honolulu') || city.includes('honolulu') || city.includes('waialua') || city.includes('kaneohe') || city.includes('kahuku')) {
    return { island: 'Oahu', lat: 21.48, lng: -157.99, imageKey: 'oahu-estate' };
  }
  if (county.includes('kauai') || city.includes('princeville') || city.includes('kilauea') || city.includes('lihue') || city.includes('kapaa')) {
    return { island: 'Kauai', lat: 22.18, lng: -159.42, imageKey: 'kauai-home' };
  }
  if (county.includes('maui') || city.includes('kula') || city.includes('lahaina') || city.includes('kihei') || city.includes('haiku')) {
    return { island: 'Maui', lat: 20.80, lng: -156.33, imageKey: 'maui-estate' };
  }
  return { island: 'Hawaii Island', lat: 19.55, lng: -155.88, imageKey: 'kona-farm' };
}

export default function App() {
  const { user, validations, saveValidation } = useAuth();

  // Initialize with 100 Hawaii-only properties
  const [properties, setProperties] = useState<InvestmentProperty[]>(() => generate100Properties());
  const [savedPropertyIds, setSavedPropertyIds] = useState<string[]>([
    'hi-oahu-kahala-001',
    'hi-bigisland-kona-003'
  ]);
  const [selectedForCompareIds, setSelectedForCompareIds] = useState<string[]>([]);
  const [activeView, setActiveView] = useState<'grid' | 'table' | 'map' | 'compare'>('grid');
  const [selectedProperty, setSelectedProperty] = useState<InvestmentProperty | null>(null);
  const [isCustomAnalyzerOpen, setIsCustomAnalyzerOpen] = useState<boolean>(false);
  const [isSavedModalOpen, setIsSavedModalOpen] = useState<boolean>(false);

  // Deep Research & Legitimacy Validation State
  const [isValidatingLegitimacy, setIsValidatingLegitimacy] = useState<boolean>(false);
  const [validatingPropertyTitle, setValidatingPropertyTitle] = useState<string>('');
  const [activeLegitimacyReport, setActiveLegitimacyReport] = useState<LegitimacyValidationReport | null>(null);
  const [reportModalProperty, setReportModalProperty] = useState<InvestmentProperty | null>(null);

  // Private Vault & Advisor Drawers
  const [isVaultOpen, setIsVaultOpen] = useState<boolean>(false);
  const [isChatbotOpen, setIsChatbotOpen] = useState<boolean>(false);
  const [chatInitialQuestion, setChatInitialQuestion] = useState<string>('');

  // Verified Live Hawaii Listing Scanner & Dossier Tab
  const [isLiveScannerOpen, setIsLiveScannerOpen] = useState<boolean>(false);
  const [dossierInitialTab, setDossierInitialTab] = useState<
    'overview' | 'projections' | 'business' | 'soil' | 'zoning' | 'grants' | 'underwriting' | 'advisor'
  >('overview');

  // Pagination State
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(12);

  // Filter State
  const [filters, setFilters] = useState<FilterOptions>(DEFAULT_FILTERS);

  // Sync with live Hawaii MLS feed (with actual property photos) on mount
  useEffect(() => {
    let active = true;
    fetch('/api/properties')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (data.success && Array.isArray(data.data) && data.data.length >= 20) {
          const liveList: InvestmentProperty[] = data.data;
          setProperties(liveList);
          setSavedPropertyIds((prev) => {
            const existing = prev.filter((id) => liveList.some((p) => p.id === id));
            return existing.length > 0 ? existing : liveList.slice(0, 2).map((p) => p.id);
          });
        }
      })
      .catch(() => {
        // Fallback already seeded with 100 Hawaii listings
      });
    return () => {
      active = false;
    };
  }, []);

  // Island counts for quick strip
  const islandCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of properties) {
      if (p.island) {
        counts[p.island] = (counts[p.island] || 0) + 1;
      }
    }
    return counts;
  }, [properties]);

  // Live Hawaii Market Statistics by Island
  const islandMarketStats = useMemo(() => {
    return HAWAII_ISLAND_ORDER.map((island) => {
      const list = properties.filter((p) => p.island === island);
      if (list.length === 0) {
        return {
          island,
          count: 0,
          medianPrice: 0,
          feeSimplePct: 0,
          avgCapRate: 0,
          avgGrantPool: 0,
          openHouses: 0
        };
      }
      const prices = list.map((p) => p.financials.askingOrOpeningBid).sort((a, b) => a - b);
      const mid = Math.floor(prices.length / 2);
      const medianPrice = prices.length % 2 !== 0 ? prices[mid] : Math.round((prices[mid - 1] + prices[mid]) / 2);
      const feeSimplePct = Math.round((list.filter((p) => p.tenure === 'Fee Simple').length / list.length) * 100);
      const avgCapRate = Number(
        (list.reduce((sum, p) => sum + p.financials.capRate, 0) / list.length).toFixed(1)
      );
      const avgGrantPool = Math.round(
        list.reduce((sum, p) => sum + calculateTotalGrantFunding(p.eligibleLandGrants || []), 0) / list.length
      );
      const openHouses = list.filter((p) => Boolean(p.openHouse) || p.mlsStatus === 'Open House').length;

      return {
        island,
        count: list.length,
        medianPrice,
        feeSimplePct,
        avgCapRate,
        avgGrantPool,
        openHouses
      };
    });
  }, [properties]);

  // Filtered & sorted properties
  const filteredProperties = useMemo(() => {
    return filterAndSortProperties(properties, filters);
  }, [properties, filters]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  const totalPages = Math.ceil(filteredProperties.length / pageSize) || 1;
  const paginatedProperties = useMemo(() => {
    if (pageSize >= 100) return filteredProperties;
    const start = (currentPage - 1) * pageSize;
    return filteredProperties.slice(start, start + pageSize);
  }, [filteredProperties, currentPage, pageSize]);

  const savedProperties = useMemo(() => {
    return properties.filter((p) => savedPropertyIds.includes(p.id));
  }, [properties, savedPropertyIds]);

  const compareProperties = useMemo(() => {
    return properties.filter((p) => selectedForCompareIds.includes(p.id));
  }, [properties, selectedForCompareIds]);

  const toggleSave = (id: string) => {
    setSavedPropertyIds((prev) =>
      prev.includes(id) ? prev.filter((pId) => pId !== id) : [...prev, id]
    );
  };

  const toggleCompare = (id: string) => {
    setSelectedForCompareIds((prev) =>
      prev.includes(id) ? prev.filter((pId) => pId !== id) : [...prev, id]
    );
  };

  const handleCustomPropertyCreated = (newProp: InvestmentProperty) => {
    setProperties((prev) => [newProp, ...prev]);
    setIsCustomAnalyzerOpen(false);
    setDossierInitialTab('overview');
    setSelectedProperty(newProp);
  };

  const handleOpenProjectionsForProperty = (prop: InvestmentProperty) => {
    setDossierInitialTab('projections');
    setSelectedProperty(prop);
  };

  const handleQuickOpenHouses = () => {
    setFilters((prev) => ({
      ...DEFAULT_FILTERS,
      island: prev.island,
      openHouseOnly: true
    }));
    setActiveView('grid');
    document.getElementById('hawaii-listings-results')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleJumpToMarketStats = () => {
    document.getElementById('hawaii-market-stats')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectLiveListing = (listing: VerifiedLiveListing) => {
    const existingMatch = properties.find(
      (p) => p.id === listing.id || (listing.mlsNumber && p.mlsNumber === listing.mlsNumber)
    );
    if (existingMatch) {
      setDossierInitialTab('projections');
      setSelectedProperty(existingMatch);
      return;
    }

    const inferred = inferIslandFromLiveListing(listing);
    const resolvedIsland = (listing.island as HawaiiIsland) || inferred.island;
    const mlsNum = listing.mlsNumber || `2026${Math.floor(50000 + Math.random() * 49000)}`;
    const tmkVal = listing.contactOrDocketRef || '3-8-2-004-028';
    const category = listing.mlsCategory || 'Vacant & Ag Land';

    const convertedProp: InvestmentProperty = {
      id: listing.id.startsWith('live-') ? listing.id : `live-hi-${listing.id}`,
      title: listing.title,
      address: listing.address || `${listing.location.city} Corridor`,
      city: listing.location.city,
      county: listing.location.county,
      state: 'HI',
      zipCode:
        listing.postalCode ||
        (resolvedIsland === 'Oahu'
          ? '96791'
          : resolvedIsland === 'Maui'
          ? '96790'
          : resolvedIsland === 'Kauai'
          ? '96754'
          : '96704'),
      island: resolvedIsland,
      neighborhood: listing.location.city,
      mlsNumber: mlsNum,
      tmkNumber: tmkVal,
      tenure: (listing.tenure as any) || 'Fee Simple',
      mlsStatus: listing.openHouse ? 'Open House' : 'Active',
      mlsCategory: category,
      bedrooms: listing.bedrooms ?? 0,
      bathrooms: listing.bathrooms ?? 0,
      interiorSqFt: listing.interiorSqFt ?? 0,
      buildingName: listing.buildingName,
      monthlyMaintenanceFee: category === 'Condo / Townhouse' ? 785 : 0,
      openHouse: listing.openHouse,
      viewType: 'Ocean & Mountain',
      daysOnMarket: listing.daysOnMarket ?? 4,
      listingBrokerage: listing.sellerOrAgency || 'Hawaii MLS Live Feed',
      listingAgent: listing.sellerOrAgency || 'Hawaii MLS Agent',
      imageKey: inferred.imageKey,
      coordinates: listing.coordinates || { lat: inferred.lat, lng: inferred.lng },
      parcelIdAPN: tmkVal,
      acreage: listing.acreage,
      distressType: listing.distressType as any,
      isRedemptionPeriodActive: false,
      propertyType:
        category === 'Condo / Townhouse'
          ? 'Oceanview Condominium'
          : category === 'Single-Family'
          ? 'Single-Family Residence'
          : 'Agricultural Land',
      currentCondition: category === 'Vacant & Ag Land' ? 'Vacant Land' : 'Turnkey Residence',
      imageUrl: listing.photoUrl || inferred.imageKey,
      galleryImages: listing.galleryImages,
      sourceListingUrl: listing.sourceUrl,
      isLiveMls: true,
      summaryPitch: `${listing.soilSuitabilitySummary} Verified via ${listing.sourceDomain}. Ref: ${listing.verificationAudit.countyDocketMatch}`,
      soil: {
        soilSeries: listing.soilSuitabilitySummary.split('(')[0].trim() || 'Volcanic Andisol Silty Loam',
        usdaTaxonomy: 'Medial, amorphic, isohyperthermic Hydrudands',
        textureDescription: listing.soilSuitabilitySummary,
        phRange: [5.6, 6.6],
        organicMatterPercentage: 7.2,
        drainageClass: 'Well Drained',
        hardinessZone: '11b',
        frostFreeDays: 365,
        annualRainfallInches: 62,
        waterRightsIncluded: true,
        waterTableDepthFt: listing.waterRightsOrIrrigation || 'County Ag Meter & Catchment',
        nrcsSoilSurveyRating: 'Prime Farmland'
      },
      suitableCrops: [
        {
          cropName: listing.topRecommendedCrop,
          scientificFamily: 'Hawaii Specialty Agronomy',
          suitabilityScore: 96,
          harvestWindow: 'Year-Round / Peak Aug - Dec',
          estYieldPerAcre: '9,500 lbs / acre',
          estGrossRevenuePerAcre: Math.round(listing.estimatedGrossCropRevenue / Math.max(0.5, listing.acreage)),
          waterRequirement: 'Moderate (Drip)',
          soilPhPreference: '5.5 - 6.8',
          soilTextureFit: 'Porous volcanic loam with strong aeration',
          marketDemandRating: 'High Niche / Premium',
          agronomicNotes: listing.waterRightsOrIrrigation
        }
      ],
      zoning: {
        code: category === 'Vacant & Ag Land' ? 'AG-1' : 'R-5',
        title: category === 'Vacant & Ag Land' ? 'Hawaii State Agricultural District' : 'Hawaii County Residential District',
        jurisdiction: `${listing.location.county} Planning Department`,
        permittedUses: ['High-Value Hawaii Crops', 'Orchards', 'Farm Dwelling', 'Agritourism'],
        conditionalUses: ['Processing Mill', 'Farm Stand & Tasting Room'],
        prohibitedUses: ['Heavy Industrial', 'Transient Vacation Rental without Permit'],
        setbacks: { frontFt: 30, sideFt: 20, rearFt: 25 },
        maxBuildingHeightFt: 35,
        maxLotCoveragePercent: 15,
        minimumLotSizeAcres: 5,
        overlayDistricts: ['Hawaii State Land Use District'],
        agRollbackTaxRisk: category === 'Vacant & Ag Land'
      },
      liens: [],
      businessIdeas: [
        {
          id: `biz-${listing.id}-1`,
          name: `${listing.topRecommendedCrop} Estate & Island Direct-to-Resort Supply`,
          category: 'High-Value Food Production',
          startupCapex: Math.round(listing.askingOrOpeningBid * 0.14),
          estAnnualRevenue: listing.estimatedGrossCropRevenue,
          estAnnualNOI: Math.round(listing.estimatedGrossCropRevenue * 0.44),
          paybackPeriodYears: 2.6,
          roiPercentage: 36.4,
          whyUniqueToArea: `Matches local resort and specialty export demand across ${resolvedIsland}.`,
          keyRegulatoryHurdle: 'Hawaii County Ag Dedication & HDOA processing certification.',
          citations: [
            {
              title: listing.sourceDomain,
              url: listing.sourceUrl,
              sourceType: 'Government / USDA',
              excerpt: listing.verificationAudit.scanSnippet
            }
          ]
        }
      ],
      eligibleLandGrants: getEligibleLandGrantsForProperty(
        'HI',
        listing.acreage,
        'High-Value Food Production',
        listing.topRecommendedCrop,
        'Prime Farmland'
      ),
      financials: {
        askingOrOpeningBid: listing.askingOrOpeningBid,
        estimatedARV: listing.estimatedMarketValue,
        taxAssessedValue: Math.round(listing.estimatedMarketValue * 0.78),
        delinquentTaxesTotal: 0,
        juniorLiensTotal: 0,
        estimatedClearingCosts: 5500,
        estimatedCapExRehab: Math.round(listing.askingOrOpeningBid * 0.08),
        holdingCostsAnnual: 5200,
        redemptionPeriodMonths: 0,
        grossRentalPotentialAnnual: Math.round(listing.estimatedGrossCropRevenue * 0.22),
        netOperatingIncomeProjected: Math.round(listing.estimatedGrossCropRevenue * 0.44),
        capRate: Number(((listing.estimatedGrossCropRevenue * 0.44 / listing.askingOrOpeningBid) * 100).toFixed(1)),
        cashOnCashReturn: 14.8,
        irr5Year: 22.4,
        lienToValueRatio: 0.01,
        equitySpreadDiscount: Number(
          (((listing.estimatedMarketValue - listing.askingOrOpeningBid) / listing.estimatedMarketValue) * 100).toFixed(1)
        )
      },
      tags: ['Live MLS', resolvedIsland, 'Fee Simple', listing.topRecommendedCrop]
    };

    setProperties((prev) => [convertedProp, ...prev]);
    setDossierInitialTab('projections');
    setSelectedProperty(convertedProp);
  };

  // Deep Research & Legitimacy Validation Trigger
  const handleValidateLegitimacy = async (prop: InvestmentProperty) => {
    setIsValidatingLegitimacy(true);
    setValidatingPropertyTitle(prop.title);

    try {
      const response = await fetch('/api/deep-research/validate-property', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId: prop.id,
          propertyData: prop
        })
      });

      const data = await response.json();
      if (data.success && data.report) {
        setActiveLegitimacyReport(data.report);
        setReportModalProperty(prop);
        if (user) {
          saveValidation(data.report);
        }
      } else {
        throw new Error(data.error || 'Failed to generate Hawaii legitimacy audit');
      }
    } catch (err) {
      console.error('Validation error:', err);
    } finally {
      setIsValidatingLegitimacy(false);
      setValidatingPropertyTitle('');
    }
  };

  const handleOpenAdvisorFromReport = (question?: string) => {
    setActiveLegitimacyReport(null);
    if (question) setChatInitialQuestion(question);
    setIsChatbotOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-900 flex flex-col font-sans">
      {/* HiCentral 3-Zone Institutional Header */}
      <Navbar
        properties={properties}
        savedPropertyIds={savedPropertyIds}
        selectedForCompareIds={selectedForCompareIds}
        activeView={activeView}
        onViewChange={(view) => {
          if (view === 'compare' && selectedForCompareIds.length === 0 && filteredProperties.length >= 2) {
            setSelectedForCompareIds([filteredProperties[0].id, filteredProperties[1].id]);
          }
          setActiveView(view);
        }}
        onOpenCustomAnalyzer={() => setIsCustomAnalyzerOpen(true)}
        onOpenSavedModal={() => setIsSavedModalOpen(true)}
        onOpenVault={() => setIsVaultOpen(true)}
        onOpenChat={() => setIsChatbotOpen(true)}
        onOpenLiveScanner={() => setIsLiveScannerOpen(true)}
        onQuickOpenHouses={handleQuickOpenHouses}
        onJumpToMarketStats={handleJumpToMarketStats}
      />

      {/* HiCentral Coastal Hero & Tabbed Hawaii MLS Search Portal */}
      <FilterToolbar
        filters={filters}
        onChange={setFilters}
        totalResults={filteredProperties.length}
        islandCounts={islandCounts}
        savedCount={savedPropertyIds.length}
        vaultCount={validations.length}
        onOpenSavedModal={() => setIsSavedModalOpen(true)}
        onOpenCustomAnalyzer={() => setIsCustomAnalyzerOpen(true)}
        onOpenLiveScanner={() => setIsLiveScannerOpen(true)}
        onOpenVault={() => setIsVaultOpen(true)}
      />

      {/* Main Content Area */}
      <main id="hawaii-listings-results" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* HiCentral Results Toolbar (View Switcher, Sort, Pagination & Advisor) */}
        <div className="bg-white border border-slate-200 rounded-md px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs shadow-2xs">
          {/* Result Count & View Modes */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="font-bold text-slate-900 tabular-nums">
              {filteredProperties.length === 0
                ? '0 Hawaii Properties'
                : `Showing ${pageSize >= 100 ? 1 : (currentPage - 1) * pageSize + 1}–${Math.min(
                    currentPage * pageSize,
                    filteredProperties.length
                  )} of ${filteredProperties.length} Hawaii Properties`}
            </div>

            <div className="inline-flex items-center rounded border border-slate-300 bg-[#F4F6F9] p-0.5">
              <button
                onClick={() => setActiveView('grid')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold transition cursor-pointer ${
                  activeView === 'grid' ? 'bg-[#004C97] text-white' : 'text-slate-700 hover:text-[#003B73]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Grid</span>
              </button>
              <button
                onClick={() => setActiveView('table')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold transition cursor-pointer ${
                  activeView === 'table' ? 'bg-[#004C97] text-white' : 'text-slate-700 hover:text-[#003B73]'
                }`}
              >
                <TableProperties className="w-3.5 h-3.5" />
                <span>MLS Table</span>
              </button>
              <button
                onClick={() => setActiveView('map')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold transition cursor-pointer ${
                  activeView === 'map' ? 'bg-[#004C97] text-white' : 'text-slate-700 hover:text-[#003B73]'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span>Island Map</span>
              </button>
              <button
                onClick={() => {
                  if (selectedForCompareIds.length === 0 && filteredProperties.length >= 2) {
                    setSelectedForCompareIds([filteredProperties[0].id, filteredProperties[1].id]);
                  }
                  setActiveView('compare');
                }}
                className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold transition cursor-pointer ${
                  activeView === 'compare' ? 'bg-[#004C97] text-white' : 'text-slate-700 hover:text-[#003B73]'
                }`}
              >
                <Scale className="w-3.5 h-3.5" />
                <span>Compare ({selectedForCompareIds.length})</span>
              </button>
            </div>
          </div>

          {/* Sort, Page Size, Pagination & Advisor */}
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters({ ...filters, sortBy: e.target.value as FilterOptions['sortBy'] })}
              aria-label="Sort Hawaii listings"
              className="bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#004C97]"
            >
              <option value="newest">Sort: Newest on Market</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="cap-rate-high">Highest Cap Rate</option>
              <option value="discount-high">Biggest Discount vs ARV</option>
              <option value="acreage-high">Largest Acreage</option>
            </select>

            <div className="flex items-center gap-1 border-l border-slate-200 pl-3">
              {[12, 24, 100].map((size) => (
                <button
                  key={size}
                  onClick={() => {
                    setPageSize(size);
                    setCurrentPage(1);
                  }}
                  className={`px-2 py-1 rounded text-xs font-bold transition cursor-pointer ${
                    (size === 100 ? pageSize >= 100 : pageSize === size)
                      ? 'bg-[#003B73] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {size === 100 ? 'All' : size}
                </button>
              ))}
            </div>

            {pageSize < 100 && totalPages > 1 && (activeView === 'grid' || activeView === 'table') && (
              <div className="flex items-center gap-1 border-l border-slate-200 pl-3">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-1.5 rounded border border-slate-300 hover:bg-slate-100 disabled:opacity-40 text-slate-700 cursor-pointer"
                  title="Previous Page"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 font-mono font-semibold text-slate-700 tabular-nums">
                  {currentPage} / {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-1.5 rounded border border-slate-300 hover:bg-slate-100 disabled:opacity-40 text-slate-700 cursor-pointer"
                  title="Next Page"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <button
              onClick={() => setIsChatbotOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#004C97] text-[#004C97] hover:bg-sky-50 font-bold text-xs transition cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Hawaii Advisor</span>
            </button>
          </div>
        </div>

        {/* VIEW 1: HICENTRAL PROPERTY GRID */}
        {activeView === 'grid' && (
          <div>
            {filteredProperties.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-md border border-slate-200 p-8 space-y-4">
                <ShieldAlert className="w-10 h-10 text-slate-400 mx-auto" />
                <h3 className="text-lg font-bold text-slate-900">No Hawaii Listings Matched Your Search</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Try clearing your island, price, or tenure filters, or evaluate a custom Hawaii TMK parcel directly.
                </p>
                <div className="flex items-center justify-center gap-3 pt-1">
                  <button
                    onClick={() => setFilters(DEFAULT_FILTERS)}
                    className="px-4 py-2 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Search Filters</span>
                  </button>

                  <button
                    onClick={() => setIsCustomAnalyzerOpen(true)}
                    className="px-4 py-2 rounded bg-[#004C97] hover:bg-[#003B73] text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Evaluate Custom Hawaii TMK</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {paginatedProperties.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    onSelect={setSelectedProperty}
                    isSaved={savedPropertyIds.includes(property.id)}
                    onToggleSave={toggleSave}
                    isSelectedForCompare={selectedForCompareIds.includes(property.id)}
                    onToggleCompare={toggleCompare}
                    onValidateLegitimacy={handleValidateLegitimacy}
                    onOpenProjections={handleOpenProjectionsForProperty}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: HICENTRAL MLS TABLE */}
        {activeView === 'table' && (
          <SimpleIndexTable
            properties={paginatedProperties}
            startIndex={(currentPage - 1) * pageSize}
            onSelectProperty={setSelectedProperty}
            selectedForCompareIds={selectedForCompareIds}
            onToggleCompare={toggleCompare}
            onValidateLegitimacy={handleValidateLegitimacy}
          />
        )}

        {/* VIEW 3: HAWAIIAN ISLANDS ARCHIPELAGO MAP & D3 HEATMAP */}
        {activeView === 'map' && (
          <PropertyMap
            properties={filteredProperties}
            onSelectProperty={setSelectedProperty}
          />
        )}

        {/* VIEW 4: SIDE-BY-SIDE COMPARISON MATRIX */}
        {activeView === 'compare' && (
          <ComparisonModal
            properties={compareProperties.length > 0 ? compareProperties : filteredProperties.slice(0, 3)}
            onClose={() => setActiveView('grid')}
            onSelectProperty={setSelectedProperty}
            onRemoveFromCompare={(id) =>
              setSelectedForCompareIds((prev) => prev.filter((pId) => pId !== id))
            }
          />
        )}

        {/* HICENTRAL HAWAII MARKET STATISTICS SECTION */}
        <section
          id="hawaii-market-stats"
          className="bg-white border border-slate-200 rounded-md overflow-hidden shadow-2xs mt-8"
        >
          <div className="px-5 py-3.5 bg-[#003B73] text-white flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-sky-200" />
              <h2 className="text-sm font-bold tracking-tight">
                Hawaii Island-by-Island Market Statistics ({properties.length} Live MLS &amp; Investment Listings)
              </h2>
            </div>
            <span className="text-[11px] text-sky-200">
              Select any island row to filter properties
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse tabular-nums">
              <thead>
                <tr className="bg-[#F4F6F9] text-slate-600 border-b border-slate-200 text-[11px] uppercase tracking-wider font-bold">
                  <th className="py-3 px-4">Hawaiian Island</th>
                  <th className="py-3 px-4 text-right">Active Listings</th>
                  <th className="py-3 px-4 text-right">Open Houses</th>
                  <th className="py-3 px-4 text-right">Median Price</th>
                  <th className="py-3 px-4 text-right">Fee Simple %</th>
                  <th className="py-3 px-4 text-right">Avg Cap Rate</th>
                  <th className="py-3 px-4 text-right">Avg Grant Pool</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {islandMarketStats.map((stat) => {
                  const isSelected = filters.island === stat.island;
                  return (
                    <tr
                      key={stat.island}
                      onClick={() => {
                        setFilters((prev) => ({
                          ...prev,
                          island: prev.island === stat.island ? '' : stat.island
                        }));
                        setActiveView('grid');
                        document.getElementById('hawaii-listings-results')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-sky-50 font-semibold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-3 px-4 font-bold text-[#003B73]">{stat.island}</td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">{stat.count}</td>
                      <td className="py-3 px-4 text-right font-mono text-[#004C97] font-semibold">{stat.openHouses}</td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                        ${stat.medianPrice.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-700">{stat.feeSimplePct}%</td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-emerald-700">
                        {stat.avgCapRate}%
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-[#004C97]">
                        ${(stat.avgGrantPool / 1000).toFixed(0)}k
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* HiCentral Institutional Footer */}
      <footer className="bg-[#002850] text-sky-100/90 text-xs py-10 px-4 sm:px-6 lg:px-8 mt-12 border-t border-[#001D3A]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-white/10">
          <div className="md:col-span-2 space-y-2.5">
            <div className="text-base font-extrabold text-white tracking-tight">
              TerraYeild <span className="font-normal text-sky-300">Hawaii</span>
            </div>
            <p className="text-sky-200/80 leading-relaxed max-w-md">
              Hawaii real estate search and agricultural investment intelligence covering Oahu, Maui, Hawaii Island, Kauai, Molokai, and Lanai — complete with TMK records, Fee Simple &amp; Leasehold filtering, USDA NRCS volcanic soil surveys, and HDOA land grants.
            </p>
          </div>

          <div className="space-y-2">
            <div className="font-bold text-white uppercase tracking-wider text-[11px]">Hawaiian Islands</div>
            <ul className="space-y-1.5 text-sky-200/85">
              {HAWAII_ISLAND_ORDER.map((isl) => (
                <li key={isl}>
                  <button
                    onClick={() => {
                      setFilters((prev) => ({ ...prev, island: isl }));
                      setActiveView('grid');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-white hover:underline cursor-pointer"
                  >
                    {isl} Real Estate ({islandCounts[isl] || 0})
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <div className="font-bold text-white uppercase tracking-wider text-[11px]">Hawaii Tools</div>
            <ul className="space-y-1.5 text-sky-200/85">
              <li>
                <button onClick={handleQuickOpenHouses} className="hover:text-white hover:underline cursor-pointer">
                  Weekend Open Houses
                </button>
              </li>
              <li>
                <button onClick={() => setActiveView('map')} className="hover:text-white hover:underline cursor-pointer">
                  Island Soil &amp; Market Map
                </button>
              </li>
              <li>
                <button onClick={() => setIsLiveScannerOpen(true)} className="hover:text-white hover:underline cursor-pointer">
                  Live Hawaii Docket Scanner
                </button>
              </li>
              <li>
                <button onClick={() => setIsCustomAnalyzerOpen(true)} className="hover:text-white hover:underline cursor-pointer">
                  Custom TMK Parcel Evaluator
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-sky-200/70">
          <span>
            Equal Housing Opportunity · Information deemed reliable from Hawaii county TMK, USDA NRCS &amp; MLS sources, not guaranteed.
          </span>
          <span>State of Hawaii Exclusively · Oahu · Maui · Hawaii Island · Kauai · Molokai · Lanai</span>
        </div>
      </footer>

      {/* Loading Overlay during Deep Research Validation */}
      {isValidatingLegitimacy && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-md p-6 sm:p-8 max-w-md w-full text-center space-y-4 shadow-2xl border border-slate-200">
            <div className="w-14 h-14 mx-auto rounded bg-[#003B73] flex items-center justify-center text-white">
              <Loader2 className="w-7 h-7 animate-spin" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-[#004C97] uppercase tracking-wider block">
                Validating Hawaii TMK Record
              </span>
              <h3 className="text-base font-extrabold text-slate-900 mt-1 line-clamp-2">
                {validatingPropertyTitle || 'Hawaii Property'}
              </h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Cross-checking Hawaii Bureau of Conveyances deeds, county real property tax super-liens, NRCS volcanic soil chemistry, and shoreline SMA setbacks...
            </p>
          </div>
        </div>
      )}

      {/* Full Property Dossier Modal */}
      {selectedProperty && (
        <PropertyDossierModal
          property={selectedProperty}
          onClose={() => {
            setSelectedProperty(null);
            setDossierInitialTab('overview');
          }}
          onValidateLegitimacy={handleValidateLegitimacy}
          initialTab={dossierInitialTab}
          onOpenChat={(q) => {
            if (q) setChatInitialQuestion(q);
            setIsChatbotOpen(true);
          }}
        />
      )}

      {/* Verified Live Hawaii Listing Scanner */}
      {isLiveScannerOpen && (
        <LiveListingFinderModal
          isOpen={isLiveScannerOpen}
          onClose={() => setIsLiveScannerOpen(false)}
          onSelectListingForAnalysis={handleSelectLiveListing}
        />
      )}

      {/* Custom Hawaii TMK Parcel Evaluator */}
      {isCustomAnalyzerOpen && (
        <CustomParcelModal
          onClose={() => setIsCustomAnalyzerOpen(false)}
          onPropertyCreated={handleCustomPropertyCreated}
        />
      )}

      {/* Saved Hawaii Watchlist Modal */}
      {isSavedModalOpen && (
        <SavedPropertiesModal
          savedProperties={savedProperties}
          onClose={() => setIsSavedModalOpen(false)}
          onSelectProperty={setSelectedProperty}
          onRemoveSaved={(id) => toggleSave(id)}
          onCompareAll={() => {
            setSelectedForCompareIds(savedPropertyIds);
            setActiveView('compare');
          }}
        />
      )}

      {/* Hawaii Legitimacy Report Modal */}
      {activeLegitimacyReport && reportModalProperty && (
        <LegitimacyReportModal
          report={activeLegitimacyReport}
          property={reportModalProperty}
          onClose={() => {
            setActiveLegitimacyReport(null);
            setReportModalProperty(null);
          }}
          onOpenAdvisorChat={handleOpenAdvisorFromReport}
        />
      )}

      {/* Private Due Diligence Vault Drawer */}
      <PrivateVaultDrawer
        isOpen={isVaultOpen}
        onClose={() => setIsVaultOpen(false)}
        properties={properties}
        onOpenReport={handleValidateLegitimacy}
        onSelectProperty={setSelectedProperty}
      />

      {/* Hawaii Property Advisor Drawer */}
      <ChatbotDrawer
        isOpen={isChatbotOpen}
        onClose={() => setIsChatbotOpen(false)}
        properties={properties}
        activeProperty={selectedProperty}
        onSelectProperty={setSelectedProperty}
        initialQuestion={chatInitialQuestion}
      />
    </div>
  );
}
