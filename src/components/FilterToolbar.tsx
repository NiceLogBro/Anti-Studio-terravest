import React, { useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  ChevronDown,
  Bookmark,
  Plus,
  Globe,
  FolderLock
} from 'lucide-react';
import { DistressType, FilterOptions, HawaiiIsland, LandTenure, MlsPropertyCategory } from '../types/property';
import { HAWAII_HERO_IMAGE } from '../utils/hawaiiImages';

interface FilterToolbarProps {
  filters: FilterOptions;
  onChange: (updated: FilterOptions) => void;
  totalResults: number;
  islandCounts: Record<string, number>;
  savedCount: number;
  vaultCount: number;
  onOpenSavedModal: () => void;
  onOpenCustomAnalyzer: () => void;
  onOpenLiveScanner: () => void;
  onOpenVault: () => void;
}

const HAWAII_ISLANDS: Array<{ label: string; value: '' | HawaiiIsland }> = [
  { label: 'All Islands', value: '' },
  { label: 'Oahu', value: 'Oahu' },
  { label: 'Maui', value: 'Maui' },
  { label: 'Hawaii Island', value: 'Hawaii Island' },
  { label: 'Kauai', value: 'Kauai' },
  { label: 'Molokai', value: 'Molokai' },
  { label: 'Lanai', value: 'Lanai' }
];

const MLS_CATEGORIES: Array<{ label: string; value: '' | MlsPropertyCategory }> = [
  { label: 'All Property Types', value: '' },
  { label: 'Single-Family Homes', value: 'Single-Family' },
  { label: 'Condos & Townhouses', value: 'Condo / Townhouse' },
  { label: 'Vacant & Ag Land', value: 'Vacant & Ag Land' },
  { label: 'Multi-Family', value: 'Multi-Family' }
];

const ALL_DISTRESS_TYPES: DistressType[] = [
  'Active MLS Listing',
  'Sheriff Foreclosure Auction',
  'Tax Deed Sale',
  'Tax Lien Certificate',
  'Bank-Owned REO',
  'Pre-Foreclosure / Short Sale',
  'Probate / Estate Distress',
  'Distressed Value-Add Land'
];

export const FilterToolbar: React.FC<FilterToolbarProps> = ({
  filters,
  onChange,
  totalResults,
  islandCounts,
  savedCount,
  vaultCount,
  onOpenSavedModal,
  onOpenCustomAnalyzer,
  onOpenLiveScanner,
  onOpenVault
}) => {
  const [searchTab, setSearchTab] = useState<'all' | 'open-houses' | 'distressed' | 'ag-grants'>('all');
  const [isAdvancedExpanded, setIsAdvancedExpanded] = useState(false);

  const handleTabSelect = (tab: 'all' | 'open-houses' | 'distressed' | 'ag-grants') => {
    setSearchTab(tab);
    if (tab === 'all') {
      onChange({
        ...filters,
        openHouseOnly: false,
        distressTypes: [],
        mlsCategory: '',
        minGrantFunding: 0
      });
    } else if (tab === 'open-houses') {
      onChange({
        ...filters,
        openHouseOnly: true,
        distressTypes: [],
        minGrantFunding: 0
      });
    } else if (tab === 'distressed') {
      onChange({
        ...filters,
        openHouseOnly: false,
        distressTypes: [
          'Sheriff Foreclosure Auction',
          'Tax Deed Sale',
          'Tax Lien Certificate',
          'Bank-Owned REO',
          'Pre-Foreclosure / Short Sale',
          'Probate / Estate Distress'
        ],
        minGrantFunding: 0
      });
    } else if (tab === 'ag-grants') {
      onChange({
        ...filters,
        openHouseOnly: false,
        distressTypes: [],
        mlsCategory: 'Vacant & Ag Land',
        minGrantFunding: 500000
      });
    }
  };

  const toggleDistressType = (type: DistressType) => {
    const exists = filters.distressTypes.includes(type);
    const updated = exists
      ? filters.distressTypes.filter((t) => t !== type)
      : [...filters.distressTypes, type];
    onChange({ ...filters, distressTypes: updated });
  };

  const handleReset = () => {
    setSearchTab('all');
    onChange({
      searchQuery: '',
      state: '',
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
      minGrantFunding: 0,
      grantCategory: '',
      sortBy: 'newest'
    });
  };

  const totalCatalogCount = Object.values(islandCounts).reduce((sum, n) => sum + n, 0) || totalResults;

  const activeFiltersCount =
    (filters.searchQuery ? 1 : 0) +
    (filters.island ? 1 : 0) +
    (filters.mlsCategory ? 1 : 0) +
    (filters.tenure ? 1 : 0) +
    (filters.openHouseOnly ? 1 : 0) +
    ((filters.minBeds || 0) > 0 ? 1 : 0) +
    filters.distressTypes.length +
    (filters.soilQualityOnlyPrime ? 1 : 0) +
    (filters.maxLienRisk !== 'All' ? 1 : 0) +
    (filters.maxPrice < 100000000 ? 1 : 0) +
    (filters.minAcreage > 0 ? 1 : 0) +
    ((filters.minGrantFunding || 0) > 0 ? 1 : 0);

  return (
    <section className="w-full">
      {/* HiCentral Coastal Hawaii Hero Banner with Embedded MLS Search Module */}
      <div className="relative overflow-hidden bg-[#002850] border-b border-slate-200">
        <img
          src={HAWAII_HERO_IMAGE}
          alt="Aerial panorama of Honolulu, Diamond Head crater, and Oahu coastline in Hawaii"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#002850]/82 via-[#003366]/74 to-[#002850]/86" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12 space-y-6">
          {/* Hero Title */}
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-sky-200">
              Hawaii Multiple Listing Service · Oahu · Maui · Hawaii Island · Kauai · Molokai · Lanai
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Search Hawaii Real Estate &amp; Island Properties
            </h1>
            <p className="text-sm sm:text-base text-slate-200 font-normal">
              Browse Fee Simple &amp; Leasehold residences, oceanview condos, open houses, agricultural estates, and verified court auctions across the Hawaiian Islands.
            </p>
          </div>

          {/* HiCentral Tabbed Property Search Box */}
          <div className="bg-white rounded-md shadow-xl border border-slate-200 overflow-hidden">
            {/* Search Mode Tabs */}
            <div className="flex items-center overflow-x-auto bg-[#F1F5F9] border-b border-slate-200">
              {[
                { id: 'all', label: 'For Sale' },
                { id: 'open-houses', label: 'Open Houses' },
                { id: 'distressed', label: 'Foreclosures & Auctions' },
                { id: 'ag-grants', label: 'Ag Land & Grants' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => handleTabSelect(tab.id as any)}
                  className={`px-5 py-3 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition cursor-pointer ${
                    searchTab === tab.id
                      ? 'bg-white text-[#004C97] border-[#004C97]'
                      : 'text-slate-600 border-transparent hover:text-[#003366] hover:bg-slate-200/50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Primary Search Inputs Grid */}
            <div className="p-4 sm:p-5 space-y-3.5">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                {/* Island Dropdown */}
                <div className="md:col-span-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Island
                  </label>
                  <select
                    value={filters.island || ''}
                    onChange={(e) => onChange({ ...filters, island: e.target.value })}
                    className="w-full h-10 bg-white border border-slate-300 rounded px-3 text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#004C97] focus:ring-2 focus:ring-[#004C97]/20"
                  >
                    {HAWAII_ISLANDS.map((isl) => (
                      <option key={isl.label} value={isl.value}>
                        {isl.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Location / MLS # / TMK / Building Search */}
                <div className="md:col-span-5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Neighborhood, Address, Building, MLS # or TMK
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={filters.searchQuery}
                      onChange={(e) => onChange({ ...filters, searchQuery: e.target.value })}
                      placeholder="e.g. Kahala, Kakaako, Kailua, Kula, Waiea, 202614820, Kona Coffee..."
                      className="w-full h-10 bg-white border border-slate-300 rounded pl-9 pr-14 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#004C97] focus:ring-2 focus:ring-[#004C97]/20"
                    />
                    {filters.searchQuery && (
                      <button
                        onClick={() => onChange({ ...filters, searchQuery: '' })}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#004C97] hover:underline cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                {/* Property Type */}
                <div className="md:col-span-3">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Property Type
                  </label>
                  <select
                    value={filters.mlsCategory || ''}
                    onChange={(e) => onChange({ ...filters, mlsCategory: e.target.value })}
                    className="w-full h-10 bg-white border border-slate-300 rounded px-3 text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#004C97] focus:ring-2 focus:ring-[#004C97]/20"
                  >
                    {MLS_CATEGORIES.map((cat) => (
                      <option key={cat.label} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Tenure (Fee Simple vs Leasehold) */}
                <div className="md:col-span-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Land Tenure
                  </label>
                  <select
                    value={filters.tenure || ''}
                    onChange={(e) => onChange({ ...filters, tenure: e.target.value as '' | LandTenure })}
                    className="w-full h-10 bg-white border border-slate-300 rounded px-3 text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#004C97] focus:ring-2 focus:ring-[#004C97]/20"
                  >
                    <option value="">Any Tenure</option>
                    <option value="Fee Simple">Fee Simple</option>
                    <option value="Leasehold">Leasehold</option>
                  </select>
                </div>
              </div>

              {/* Secondary Parameter Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    value={filters.maxPrice}
                    onChange={(e) => onChange({ ...filters, maxPrice: Number(e.target.value) })}
                    aria-label="Maximum Price"
                    className="h-9 bg-slate-50 border border-slate-300 rounded px-2.5 font-semibold text-slate-800 focus:outline-none focus:border-[#004C97]"
                  >
                    <option value={100000000}>Max Price: Any</option>
                    <option value={500000}>Up to $500,000</option>
                    <option value={750000}>Up to $750,000</option>
                    <option value={1000000}>Up to $1,000,000</option>
                    <option value={1500000}>Up to $1,500,000</option>
                    <option value={2000000}>Up to $2,000,000</option>
                    <option value={3000000}>Up to $3,000,000</option>
                    <option value={5000000}>Up to $5,000,000</option>
                  </select>

                  <select
                    value={filters.minBeds || 0}
                    onChange={(e) => onChange({ ...filters, minBeds: Number(e.target.value) })}
                    aria-label="Minimum Bedrooms"
                    className="h-9 bg-slate-50 border border-slate-300 rounded px-2.5 font-semibold text-slate-800 focus:outline-none focus:border-[#004C97]"
                  >
                    <option value={0}>Beds: Any</option>
                    <option value={1}>1+ Beds</option>
                    <option value={2}>2+ Beds</option>
                    <option value={3}>3+ Beds</option>
                    <option value={4}>4+ Beds</option>
                  </select>

                  <label className="inline-flex items-center gap-1.5 h-9 px-3 rounded border border-slate-300 bg-slate-50 font-semibold text-slate-800 cursor-pointer hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={Boolean(filters.openHouseOnly)}
                      onChange={(e) => onChange({ ...filters, openHouseOnly: e.target.checked })}
                      className="accent-[#004C97]"
                    />
                    <span>Open Houses Only</span>
                  </label>

                  <button
                    onClick={() => setIsAdvancedExpanded((v) => !v)}
                    className={`inline-flex items-center gap-1.5 h-9 px-3 rounded border font-semibold transition cursor-pointer ${
                      isAdvancedExpanded || activeFiltersCount > 0
                        ? 'bg-[#EBF3FA] text-[#004C97] border-[#004C97]/40'
                        : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>More Filters{activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ''}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${isAdvancedExpanded ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {activeFiltersCount > 0 && (
                    <button
                      onClick={handleReset}
                      className="inline-flex items-center gap-1 h-9 px-2.5 text-[#004C97] hover:underline font-semibold cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>

                {/* Hawaii Power Utility Links */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={onOpenLiveScanner}
                    className="inline-flex items-center gap-1.5 h-9 px-3 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold transition cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#004C97]" />
                    <span>Live Scan</span>
                  </button>

                  <button
                    onClick={onOpenCustomAnalyzer}
                    className="inline-flex items-center gap-1.5 h-9 px-3 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#004C97]" />
                    <span>Evaluate TMK</span>
                  </button>

                  <button
                    onClick={onOpenSavedModal}
                    className="inline-flex items-center gap-1.5 h-9 px-3 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold transition cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5 text-[#004C97]" />
                    <span>Saved ({savedCount})</span>
                  </button>

                  <button
                    onClick={onOpenVault}
                    className="inline-flex items-center gap-1.5 h-9 px-3 rounded bg-[#004C97] hover:bg-[#003366] text-white font-semibold transition cursor-pointer"
                  >
                    <FolderLock className="w-3.5 h-3.5" />
                    <span>Vault ({vaultCount})</span>
                  </button>
                </div>
              </div>

              {/* Collapsible Advanced Hawaii MLS & Underwriting Filters */}
              {isAdvancedExpanded && (
                <div className="pt-4 mt-2 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  {/* Listing / Acquisition Channel */}
                  <div className="space-y-2">
                    <div className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                      Listing &amp; Acquisition Channel
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {ALL_DISTRESS_TYPES.map((type) => {
                        const selected = filters.distressTypes.includes(type);
                        return (
                          <button
                            key={type}
                            onClick={() => toggleDistressType(type)}
                            className={`px-2.5 py-1 rounded border text-[11px] font-semibold transition cursor-pointer ${
                              selected
                                ? 'bg-[#004C97] text-white border-[#004C97]'
                                : 'bg-white text-slate-700 border-slate-300 hover:border-[#004C97]'
                            }`}
                          >
                            {type.replace(' Auction', '').replace(' / Short Sale', '')}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Acreage & Volcanic Soil */}
                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between font-bold text-slate-700 mb-1">
                        <span>Minimum Acreage</span>
                        <span className="font-mono text-[#004C97] tabular-nums">{filters.minAcreage} Acres</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={25}
                        step={1}
                        value={filters.minAcreage}
                        onChange={(e) => onChange({ ...filters, minAcreage: Number(e.target.value) })}
                        className="w-full accent-[#004C97] cursor-pointer"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="inline-flex items-center gap-2 text-slate-700 font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={filters.soilQualityOnlyPrime}
                          onChange={(e) => onChange({ ...filters, soilQualityOnlyPrime: e.target.checked })}
                          className="accent-[#004C97]"
                        />
                        <span>USDA Prime / Statewide Important Volcanic Soil Only</span>
                      </label>

                      <label className="inline-flex items-center gap-2 text-slate-700 font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={(filters.minGrantFunding || 0) >= 500000}
                          onChange={(e) =>
                            onChange({ ...filters, minGrantFunding: e.target.checked ? 500000 : 0 })
                          }
                          className="accent-[#004C97]"
                        />
                        <span>Eligible for $500k+ USDA &amp; HDOA Land Grants</span>
                      </label>
                    </div>
                  </div>

                  {/* Lien Risk & Sort */}
                  <div className="space-y-3">
                    <div>
                      <div className="font-bold text-slate-700 uppercase tracking-wider text-[11px] mb-1.5">
                        Title &amp; Surviving Lien Risk
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(['All', 'Clean / Low Risk', 'Moderate', 'High Yield / Complex'] as const).map((risk) => (
                          <label
                            key={risk}
                            className="flex items-center gap-1.5 text-slate-700 font-medium cursor-pointer"
                          >
                            <input
                              type="radio"
                              name="hawaiiLienRisk"
                              checked={filters.maxLienRisk === risk}
                              onChange={() => onChange({ ...filters, maxLienRisk: risk })}
                              className="accent-[#004C97]"
                            />
                            <span>{risk}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-slate-600">
                      <span>Matching Hawaii Listings:</span>
                      <span className="font-mono font-bold text-[#003366] text-sm tabular-nums">
                        {totalResults} / {totalCatalogCount}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Island Quick-Filter Strip (HiCentral Regional Index Bar) */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 overflow-x-auto">
          <div className="flex items-center">
            {HAWAII_ISLANDS.map((isl) => {
              const isSelected = (filters.island || '') === isl.value;
              const count = isl.value === '' ? totalCatalogCount : islandCounts[isl.value] || 0;
              return (
                <button
                  key={isl.label}
                  onClick={() => onChange({ ...filters, island: isl.value })}
                  className={`px-4 py-3 text-xs font-bold whitespace-nowrap border-b-2 transition cursor-pointer tabular-nums ${
                    isSelected
                      ? 'border-[#004C97] text-[#004C97] bg-[#F8FAFC]'
                      : 'border-transparent text-slate-600 hover:text-[#003366] hover:bg-slate-50'
                  }`}
                >
                  {isl.label} <span className="font-mono font-normal text-slate-400">({count})</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
