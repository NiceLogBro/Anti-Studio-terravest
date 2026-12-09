import React, { useState, useEffect } from 'react';
import {
  X,
  MapPin,
  TrendingUp,
  Sprout,
  DollarSign,
  ShieldCheck,
  Building,
  ExternalLink,
  Send,
  Loader2,
  FileText,
  AlertTriangle,
  Printer,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Droplets,
  BookOpen,
  Landmark,
  CheckCircle2,
  MessageSquare,
  Briefcase,
  Camera
} from 'lucide-react';
import { InvestmentProperty } from '../types/property';
import {
  calculateCapRate,
  calculateCashOnCash,
  calculateEquitySpread,
  calculateSurvivingLienExposure,
  calculateTotalGrantFunding
} from '../utils/underwriting';
import { resolveHawaiiPropertyImage, getFallbackHawaiiImage } from '../utils/hawaiiImages';
import { CropROIProjectionTool } from './CropROIProjectionTool';

interface PropertyDossierModalProps {
  property: InvestmentProperty;
  onClose: () => void;
  onValidateLegitimacy?: (prop: InvestmentProperty) => void;
  onOpenChat?: (initialQuestion?: string) => void;
  initialTab?: TabType;
}

type TabType = 'overview' | 'projections' | 'business' | 'soil' | 'zoning' | 'grants' | 'underwriting' | 'advisor';

export const PropertyDossierModal: React.FC<PropertyDossierModalProps> = ({
  property,
  onClose,
  onValidateLegitimacy,
  initialTab = 'overview',
}) => {
  const [activeTab, setActiveTab] = useState<TabType>(initialTab);
  const [activePhotoIdx, setActivePhotoIdx] = useState<number>(0);

  useEffect(() => {
    setActivePhotoIdx(0);
  }, [property.id]);

  // Interactive Underwriting Calculator State
  const [calcPurchaseBid, setCalcPurchaseBid] = useState<number>(
    property.financials.askingOrOpeningBid
  );
  const [calcRehabCapEx, setCalcRehabCapEx] = useState<number>(
    property.financials.estimatedCapExRehab
  );
  const [calcHoldingCosts, setCalcHoldingCosts] = useState<number>(
    property.financials.holdingCostsAnnual
  );
  const [calcAnnualNOI, setCalcAnnualNOI] = useState<number>(
    property.financials.netOperatingIncomeProjected
  );

  // Property Advisor State
  const [advisorQuery, setAdvisorQuery] = useState<string>('');
  const [advisorChat, setAdvisorChat] = useState<
    Array<{ role: 'user' | 'advisor'; text: string; citations?: any[] }>
  >([
    {
      role: 'advisor',
      text: `Aloha. I am your Hawaii MLS & Agronomy Advisor for ${property.title} (MLS #${property.mlsNumber}, TMK ${property.tmkNumber || property.parcelIdAPN}).\nAsk about ${property.county} LUO/SMA zoning, Fee Simple vs. Leasehold terms, volcanic soil crop density, surviving tax liens, or USDA/HDOA Hawaii land grants.`,
    },
  ]);
  const [isAdvisorLoading, setIsAdvisorLoading] = useState<boolean>(false);

  // Live Underwriting Calculations
  const totalGrantFunding = calculateTotalGrantFunding(property.eligibleLandGrants || []);
  const { survivingTotal, extinguishedTotal } = calculateSurvivingLienExposure(property.liens);
  const liveSpread = calculateEquitySpread(
    property.financials.estimatedARV,
    calcPurchaseBid,
    survivingTotal,
    calcRehabCapEx
  );
  const liveCapRate = calculateCapRate(calcAnnualNOI, liveSpread.totalBasis);
  const liveCoC = calculateCashOnCash(
    calcAnnualNOI - calcHoldingCosts,
    liveSpread.totalBasis
  );

  const handleAskAdvisor = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!advisorQuery.trim() || isAdvisorLoading) return;

    const userText = advisorQuery.trim();
    setAdvisorQuery('');
    setAdvisorChat((prev) => [...prev, { role: 'user', text: userText }]);
    setIsAdvisorLoading(true);

    try {
      const response = await fetch('/api/ask-property-advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyTitle: property.title,
          propertyContext: {
            title: property.title,
            island: property.island,
            neighborhood: property.neighborhood,
            mlsNumber: property.mlsNumber,
            tmkNumber: property.tmkNumber || property.parcelIdAPN,
            tenure: property.tenure,
            address: property.address,
            county: property.county,
            state: 'HI',
            acreage: property.acreage,
            distressType: property.distressType,
            zoning: property.zoning,
            soil: property.soil,
            suitableCrops: property.suitableCrops,
            businessIdeas: property.businessIdeas,
            liens: property.liens,
            financials: property.financials
          },
          question: userText,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setAdvisorChat((prev) => [
          ...prev,
          { role: 'advisor', text: data.answer, citations: data.citations },
        ]);
      } else {
        setAdvisorChat((prev) => [
          ...prev,
          { role: 'advisor', text: 'Notice: ' + (data.error || 'Failed to process inquiry.') },
        ]);
      }
    } catch {
      setAdvisorChat((prev) => [
        ...prev,
        {
          role: 'advisor',
          text: 'Advisor connection failed. Please try again shortly.',
        },
      ]);
    } finally {
      setIsAdvisorLoading(false);
    }
  };

  const photoUrl = resolveHawaiiPropertyImage(property);
  const fallbackPhotoUrl = getFallbackHawaiiImage(property);
  const galleryPhotos =
    property.galleryImages && property.galleryImages.length > 0
      ? property.galleryImages
      : [photoUrl];
  const currentGalleryPhoto = galleryPhotos[activePhotoIdx] || photoUrl;

  const tabs: Array<{ id: TabType; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'MLS Sheet & Summary', icon: <FileText className="w-3.5 h-3.5" /> },
    { id: 'projections', label: '5-Year Crop ROI', icon: <TrendingUp className="w-3.5 h-3.5" /> },
    { id: 'business', label: `Business Models (${property.businessIdeas.length})`, icon: <Briefcase className="w-3.5 h-3.5" /> },
    { id: 'soil', label: `Soil & Crops (${property.suitableCrops.length})`, icon: <Sprout className="w-3.5 h-3.5" /> },
    { id: 'zoning', label: 'Zoning & SMA', icon: <Building className="w-3.5 h-3.5" /> },
    { id: 'grants', label: `Hawaii Grants (${property.eligibleLandGrants?.length || 0})`, icon: <Landmark className="w-3.5 h-3.5" /> },
    { id: 'underwriting', label: 'Financials & Liens', icon: <DollarSign className="w-3.5 h-3.5" /> },
    { id: 'advisor', label: 'Hawaii Advisor', icon: <MessageSquare className="w-3.5 h-3.5" /> }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 bg-slate-900/70 backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-md w-full max-w-6xl max-h-[94vh] flex flex-col shadow-2xl overflow-hidden text-slate-800">
        {/* Top HiCentral Institutional Header Bar */}
        <div className="px-5 py-3 bg-[#003B73] text-white border-b border-[#002850] flex items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
            <span className="font-sans font-bold text-white uppercase tracking-wider">
              TerraYeild MLS #{property.mlsNumber}
            </span>
            <span className="text-sky-300/60">·</span>
            <span className="text-sky-100">TMK {property.tmkNumber || property.parcelIdAPN}</span>
            <span className="text-sky-300/60">·</span>
            <span className="font-sans font-semibold text-sky-200">{property.tenure}</span>
            <span className="text-sky-300/60">·</span>
            <span className="font-sans font-semibold text-white">{property.mlsStatus || 'Active'}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => window.print()}
              title="Print Hawaii MLS Dossier"
              className="p-1.5 rounded bg-white/10 hover:bg-white/20 text-white border border-white/20 transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              title="Close dossier"
              className="p-1.5 rounded bg-white/10 hover:bg-white/20 text-white border border-white/20 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Property Summary Header Strip */}
        <div className="px-6 py-4 bg-white border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4 min-w-0">
            <img
              src={photoUrl}
              alt={property.title}
              referrerPolicy="no-referrer"
              onError={(e) => {
                if (e.currentTarget.src !== fallbackPhotoUrl) {
                  e.currentTarget.src = fallbackPhotoUrl;
                }
              }}
              className="hidden sm:block w-28 h-20 rounded object-cover border border-slate-200 shrink-0"
            />
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#004C97] font-semibold">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {property.address}, {property.neighborhood || property.city}, HI {property.zipCode}
                </span>
                <span className="text-slate-300">·</span>
                <span className="text-slate-600">{property.island} ({property.county})</span>
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight truncate">
                {property.title}
              </h2>
              <div className="text-xs text-slate-600 flex flex-wrap items-center gap-2 font-medium">
                {(property.bedrooms ?? 0) > 0 && (
                  <>
                    <span>{property.bedrooms} Bed</span>
                    <span className="text-slate-300">·</span>
                    <span>{property.bathrooms ?? 0} Bath</span>
                    <span className="text-slate-300">·</span>
                    <span className="tabular-nums">{(property.interiorSqFt ?? 0).toLocaleString()} SqFt</span>
                    <span className="text-slate-300">·</span>
                  </>
                )}
                <span className="tabular-nums">{property.acreage} Acres</span>
                <span className="text-slate-300">·</span>
                <span>{property.distressType}</span>
                {property.openHouse && (
                  <>
                    <span className="text-slate-300">·</span>
                    <span className="text-[#004C97] font-bold">Open House: {property.openHouse}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="bg-[#F4F6F9] px-3.5 py-2 rounded border border-slate-200 text-right">
              <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">List / Bid</div>
              <div className="text-lg font-extrabold font-mono text-slate-900 tabular-nums">
                ${property.financials.askingOrOpeningBid.toLocaleString()}
              </div>
            </div>

            <div className="bg-[#F4F6F9] px-3.5 py-2 rounded border border-slate-200 text-right">
              <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Est. ARV</div>
              <div className="text-base font-bold font-mono text-slate-600 tabular-nums">
                ${property.financials.estimatedARV.toLocaleString()}
              </div>
            </div>

            <div className="bg-emerald-50 px-3.5 py-2 rounded border border-emerald-200 text-right">
              <div className="text-[10px] text-emerald-800 font-bold uppercase tracking-wider">Cap Rate</div>
              <div className="text-lg font-extrabold font-mono text-emerald-700 tabular-nums">
                {property.financials.capRate}%
              </div>
            </div>

            {property.sourceListingUrl && (
              <a
                href={property.sourceListingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-[#004C97] font-bold text-xs transition"
                title="Open live Hawaii MLS listing page"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Live Listing</span>
              </a>
            )}

            {onValidateLegitimacy && (
              <button
                onClick={() => onValidateLegitimacy(property)}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded bg-[#004C97] hover:bg-[#003B73] text-white font-bold text-xs transition cursor-pointer"
                title="Deep research and private legitimacy validation"
              >
                <ShieldCheck className="w-4 h-4 text-sky-200" />
                <span>Validate Title</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="px-5 bg-[#F4F6F9] border-b border-slate-200 flex items-center gap-1 overflow-x-auto text-xs font-semibold">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-3 px-3 border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'border-[#004C97] text-[#003B73] font-bold bg-white'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Scrollable Tab Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#F4F6F9]">
          {/* TAB 1: MLS SHEET & EXECUTIVE OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-5">
              {/* Actual Property Photo Gallery */}
              <div className="bg-white rounded-md border border-slate-200 overflow-hidden">
                <div className="relative bg-slate-900 aspect-[16/9] max-h-[380px] w-full overflow-hidden">
                  <img
                    src={currentGalleryPhoto}
                    alt={`${property.title} — Photo ${activePhotoIdx + 1}`}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      if (e.currentTarget.src !== fallbackPhotoUrl) {
                        e.currentTarget.src = fallbackPhotoUrl;
                      }
                    }}
                    className="w-full h-full object-cover"
                  />

                  <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-950/75 to-transparent" />

                  {galleryPhotos.length > 1 && (
                    <>
                      <button
                        onClick={() =>
                          setActivePhotoIdx((prev) => (prev - 1 + galleryPhotos.length) % galleryPhotos.length)
                        }
                        aria-label="Previous property photo"
                        className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded bg-slate-900/75 hover:bg-slate-900 text-white border border-white/20 transition cursor-pointer"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() =>
                          setActivePhotoIdx((prev) => (prev + 1) % galleryPhotos.length)
                        }
                        aria-label="Next property photo"
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded bg-slate-900/75 hover:bg-slate-900 text-white border border-white/20 transition cursor-pointer"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}

                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white font-semibold">
                    <span className="truncate">
                      {property.address}, {property.city}, HI {property.zipCode}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono tabular-nums shrink-0 ml-3">
                      <Camera className="w-3.5 h-3.5 text-sky-200" />
                      <span>
                        {activePhotoIdx + 1} / {galleryPhotos.length}
                      </span>
                    </span>
                  </div>
                </div>

                {galleryPhotos.length > 1 && (
                  <div className="p-2.5 bg-[#F8FAFC] border-t border-slate-200 flex items-center gap-2 overflow-x-auto">
                    {galleryPhotos.map((imgUrl, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActivePhotoIdx(idx)}
                        className={`relative w-20 h-14 rounded overflow-hidden shrink-0 border-2 transition cursor-pointer ${
                          activePhotoIdx === idx
                            ? 'border-[#004C97] ring-1 ring-[#004C97]'
                            : 'border-transparent opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={imgUrl}
                          alt={`Thumbnail ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          onError={(e) => {
                            if (e.currentTarget.src !== fallbackPhotoUrl) {
                              e.currentTarget.src = fallbackPhotoUrl;
                            }
                          }}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* HiCentral MLS Key Facts Table */}
              <div className="bg-white rounded-md border border-slate-200 overflow-hidden">
                <div className="px-5 py-3 bg-[#003B73] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-between">
                  <span>Hawaii MLS Listing Details</span>
                  <span className="font-mono font-normal text-sky-200">
                    DOM: {property.daysOnMarket ?? 14} Days · {property.listingBrokerage}
                  </span>
                </div>
                <div className="p-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-500">Island &amp; Neighborhood</div>
                    <div className="font-bold text-slate-900 mt-0.5">{property.island} — {property.neighborhood || property.city}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-500">Tax Map Key (TMK)</div>
                    <div className="font-mono font-bold text-[#003B73] mt-0.5">{property.tmkNumber || property.parcelIdAPN}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-500">Land Tenure</div>
                    <div className="font-bold text-slate-900 mt-0.5">{property.tenure}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-500">Property Category</div>
                    <div className="font-bold text-slate-900 mt-0.5">{property.mlsCategory}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-500">View / Exposure</div>
                    <div className="font-semibold text-slate-800 mt-0.5">{property.viewType || 'Mountain & Ocean'}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-500">Building / Maint. Fee</div>
                    <div className="font-semibold text-slate-800 mt-0.5 tabular-nums">
                      {property.buildingName ? `${property.buildingName}` : 'Detached / Land'}
                      {property.monthlyMaintenanceFee ? ` · $${property.monthlyMaintenanceFee.toLocaleString()}/mo` : ''}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-500">Listing Agent</div>
                    <div className="font-semibold text-slate-800 mt-0.5">{property.listingAgent || 'TerraYeild Member'}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-500">Acquisition Channel</div>
                    <div className="font-bold text-[#004C97] mt-0.5">{property.distressType}</div>
                  </div>
                </div>
              </div>

              {/* Investment Thesis */}
              <div className="bg-white p-5 rounded-md border border-slate-200 space-y-2.5">
                <h3 className="text-xs font-bold text-[#003B73] uppercase tracking-wider">
                  Property Description &amp; Investment Summary
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {property.summaryPitch}
                </p>
                <div className="text-xs text-slate-500 pt-1">
                  {property.tags.join(' · ')}
                </div>
              </div>

              {/* Key Underwriting Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-md border border-slate-200">
                  <div className="text-[11px] text-slate-500 uppercase font-bold">Venue / Schedule</div>
                  <div className="text-sm font-bold text-slate-900 mt-1">
                    {property.auctionVenue || 'TerraYeild Direct Offer'}
                  </div>
                  {property.auctionDate && (
                    <div className="text-xs text-[#004C97] font-semibold mt-1 flex items-center gap-1 font-mono">
                      <Calendar className="w-3.5 h-3.5" />
                      {property.auctionDate}
                    </div>
                  )}
                </div>

                <div className="bg-white p-4 rounded-md border border-slate-200">
                  <div className="text-[11px] text-slate-500 uppercase font-bold">Basis Spread vs ARV</div>
                  <div className="text-xl font-extrabold text-emerald-700 font-mono tabular-nums mt-1">
                    {property.financials.equitySpreadDiscount}%
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    ${(property.financials.estimatedARV - property.financials.askingOrOpeningBid).toLocaleString()} equity cushion
                  </div>
                </div>

                <div className="bg-white p-4 rounded-md border border-slate-200">
                  <div className="text-[11px] text-slate-500 uppercase font-bold">Surviving Liens</div>
                  <div className="text-xl font-extrabold text-slate-900 font-mono tabular-nums mt-1">
                    ${survivingTotal.toLocaleString()}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    Wipes ${extinguishedTotal.toLocaleString()} junior debt
                  </div>
                </div>

                <div className="bg-white p-4 rounded-md border border-slate-200">
                  <div className="text-[11px] text-slate-500 uppercase font-bold">5-Year Projected IRR</div>
                  <div className="text-xl font-extrabold text-[#003B73] font-mono tabular-nums mt-1">
                    {property.financials.irr5Year}%
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    Cash-on-Cash: {property.financials.cashOnCashReturn}%
                  </div>
                </div>
              </div>

              {/* Highlights Split */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white border border-slate-200 p-5 rounded-md space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#003B73]">
                      Top Island Business Model
                    </span>
                    <span className="font-mono text-emerald-700 font-bold text-xs tabular-nums">
                      +${((property.businessIdeas[0]?.estAnnualNOI || 0) / 1000).toFixed(0)}k/yr NOI
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900">
                    {property.businessIdeas[0]?.name}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {property.businessIdeas[0]?.whyUniqueToArea}
                  </p>
                  <button
                    onClick={() => setActiveTab('business')}
                    className="text-xs font-bold text-[#004C97] hover:underline flex items-center gap-1 pt-1 cursor-pointer"
                  >
                    <span>Review all Hawaii venture models &amp; citations</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="bg-white border border-slate-200 p-5 rounded-md space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#003B73]">
                      Hawaii Soil &amp; Microclimate
                    </span>
                    <span className="font-mono text-slate-700 font-bold text-xs">
                      Zone {property.soil.hardinessZone}
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900">
                    {property.soil.soilSeries} ({property.soil.drainageClass})
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {property.soil.textureDescription}. pH {property.soil.phRange[0]}–{property.soil.phRange[1]}.
                  </p>
                  <button
                    onClick={() => setActiveTab('soil')}
                    className="text-xs font-bold text-[#004C97] hover:underline flex items-center gap-1 pt-1 cursor-pointer"
                  >
                    <span>Review Hawaii food crop suitability</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: 5-YEAR CROP ROI PROJECTIONS */}
          {activeTab === 'projections' && <CropROIProjectionTool property={property} />}

          {/* TAB 3: BUSINESS VENTURES & CITATIONS */}
          {activeTab === 'business' && (
            <div className="space-y-5">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Hawaii Business Models &amp; Authoritative Citations
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Revenue strategies matched to {property.island} tourism corridors, agricultural demand, and county regulations.
                </p>
              </div>

              <div className="space-y-4">
                {property.businessIdeas.map((idea, index) => (
                  <div
                    key={idea.id || index}
                    className="bg-white rounded-md border border-slate-200 p-5 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#004C97]">
                          {idea.category}
                        </span>
                        <h4 className="text-base font-bold text-slate-900 mt-0.5">{idea.name}</h4>
                      </div>

                      <div className="flex items-center gap-4 text-right font-mono tabular-nums">
                        <div>
                          <div className="text-[10px] font-sans text-slate-500 font-semibold uppercase">CapEx</div>
                          <div className="text-sm font-bold text-slate-800">${idea.startupCapex.toLocaleString()}</div>
                        </div>
                        <div className="border-l border-slate-200 pl-4">
                          <div className="text-[10px] font-sans text-slate-500 font-semibold uppercase">Annual NOI</div>
                          <div className="text-sm font-extrabold text-emerald-700">+${idea.estAnnualNOI.toLocaleString()}</div>
                        </div>
                        <div className="border-l border-slate-200 pl-4">
                          <div className="text-[10px] font-sans text-slate-500 font-semibold uppercase">ROI / Payback</div>
                          <div className="text-sm font-bold text-[#003B73]">
                            {idea.roiPercentage}% ({idea.paybackPeriodYears} yrs)
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="space-y-1">
                        <div className="font-bold text-[#003B73]">Why Unique to {property.island}:</div>
                        <p className="text-slate-700 leading-relaxed bg-[#F4F6F9] p-3 rounded border border-slate-200">
                          {idea.whyUniqueToArea}
                        </p>
                      </div>

                      <div className="space-y-1">
                        <div className="font-bold text-slate-800 flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                          <span>Permitting &amp; Regulatory Consideration:</span>
                        </div>
                        <p className="text-slate-700 leading-relaxed bg-[#F4F6F9] p-3 rounded border border-slate-200">
                          {idea.keyRegulatoryHurdle}
                        </p>
                      </div>
                    </div>

                    {idea.citations && idea.citations.length > 0 && (
                      <div className="pt-2 border-t border-slate-100">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5 mb-2">
                          <BookOpen className="w-3.5 h-3.5 text-[#004C97]" />
                          <span>Verified Hawaii Market &amp; Government Citations</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {idea.citations.map((cite, cIdx) => (
                            <a
                              key={cIdx}
                              href={cite.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-3 rounded bg-[#F4F6F9] hover:bg-sky-50 border border-slate-200 hover:border-[#004C97] transition flex items-start justify-between gap-2 text-xs group"
                            >
                              <div className="space-y-0.5 min-w-0">
                                <div className="font-bold text-[#004C97] group-hover:underline flex items-center gap-1">
                                  <span className="truncate">{cite.title}</span>
                                  <ExternalLink className="w-3 h-3 shrink-0" />
                                </div>
                                <div className="text-[11px] text-slate-600 line-clamp-2">
                                  &ldquo;{cite.excerpt}&rdquo;
                                </div>
                              </div>
                              <span className="text-[10px] text-slate-500 shrink-0 font-semibold">
                                {cite.sourceType}
                              </span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: SOIL & HAWAII FOOD CROPS */}
          {activeTab === 'soil' && (
            <div className="space-y-5">
              <div className="bg-white rounded-md border border-slate-200 p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#004C97]">
                      USDA NRCS Hawaii Soil Classification
                    </span>
                    <h4 className="text-lg font-bold text-slate-900 mt-0.5">
                      {property.soil.soilSeries} ({property.soil.nrcsSoilSurveyRating})
                    </h4>
                  </div>
                  <div className="text-xs text-slate-600">
                    Taxonomy: <strong className="text-slate-900">{property.soil.usdaTaxonomy}</strong>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
                  <div className="p-3 bg-[#F4F6F9] rounded border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-bold uppercase">pH Range</div>
                    <div className="text-sm font-extrabold text-[#003B73] mt-1 font-mono tabular-nums">
                      {property.soil.phRange[0]}–{property.soil.phRange[1]}
                    </div>
                  </div>
                  <div className="p-3 bg-[#F4F6F9] rounded border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-bold uppercase">Drainage</div>
                    <div className="text-sm font-bold text-slate-800 mt-1">{property.soil.drainageClass}</div>
                  </div>
                  <div className="p-3 bg-[#F4F6F9] rounded border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-bold uppercase">Hardiness Zone</div>
                    <div className="text-sm font-extrabold text-[#004C97] mt-1 font-mono">Zone {property.soil.hardinessZone}</div>
                  </div>
                  <div className="p-3 bg-[#F4F6F9] rounded border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-bold uppercase">Frost-Free</div>
                    <div className="text-sm font-bold text-slate-800 mt-1 font-mono tabular-nums">{property.soil.frostFreeDays} days</div>
                  </div>
                  <div className="p-3 bg-[#F4F6F9] rounded border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-bold uppercase">Rainfall</div>
                    <div className="text-sm font-bold text-[#003B73] mt-1 font-mono tabular-nums">{property.soil.annualRainfallInches}&Prime;/yr</div>
                  </div>
                  <div className="p-3 bg-[#F4F6F9] rounded border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-bold uppercase">Water Rights</div>
                    <div className="text-sm font-bold text-emerald-700 mt-1 flex items-center gap-1">
                      <Droplets className="w-3.5 h-3.5" />
                      {property.soil.waterRightsIncluded ? 'Included' : 'County Meter'}
                    </div>
                  </div>
                </div>

                <div className="text-xs text-slate-700 bg-sky-50/70 p-3 rounded border border-sky-200">
                  <strong>Volcanic Soil Profile:</strong> {property.soil.textureDescription}. Water table depth: {property.soil.waterTableDepthFt}.
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Sprout className="w-4 h-4 text-[#004C97]" />
                  <span>Suitable Hawaii Food Crops &amp; Yields</span>
                </h3>

                <div className="space-y-3.5">
                  {property.suitableCrops.map((crop, idx) => (
                    <div key={idx} className="bg-white rounded-md border border-slate-200 p-5 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-base font-bold text-slate-900">{crop.cropName}</h4>
                            <span className="text-xs text-slate-500 italic">({crop.scientificFamily})</span>
                          </div>
                          <div className="text-xs text-[#004C97] font-semibold mt-0.5">
                            Suitability Score: <strong>{crop.suitabilityScore}/100</strong>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
                          <div>
                            <span className="text-[10px] font-sans text-slate-500 font-bold block uppercase">Yield</span>
                            <span className="font-bold text-slate-800">{crop.estYieldPerAcre}</span>
                          </div>
                          <div className="border-l border-slate-200 pl-4">
                            <span className="text-[10px] font-sans text-slate-500 font-bold block uppercase">Rev / AC</span>
                            <span className="font-extrabold text-emerald-700">${crop.estGrossRevenuePerAcre.toLocaleString()}</span>
                          </div>
                          <div className="border-l border-slate-200 pl-4">
                            <span className="text-[10px] font-sans text-slate-500 font-bold block uppercase">Harvest</span>
                            <span className="font-bold text-slate-800">{crop.harvestWindow}</span>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                        <div className="p-3 bg-[#F4F6F9] rounded border border-slate-200">
                          <span className="text-slate-500 block text-[10px] uppercase font-bold">Water Requirement</span>
                          <span className="text-slate-800 font-medium">{crop.waterRequirement}</span>
                        </div>
                        <div className="p-3 bg-[#F4F6F9] rounded border border-slate-200">
                          <span className="text-slate-500 block text-[10px] uppercase font-bold">Market Demand</span>
                          <span className="text-[#003B73] font-semibold">{crop.marketDemandRating}</span>
                        </div>
                        <div className="p-3 bg-[#F4F6F9] rounded border border-slate-200">
                          <span className="text-slate-500 block text-[10px] uppercase font-bold">pH Compatibility</span>
                          <span className="text-emerald-800 font-semibold">Prefers pH {crop.soilPhPreference}</span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-700 bg-[#F4F6F9] p-3 rounded border border-slate-200 leading-relaxed">
                        <strong>Hawaii Agronomic Notes:</strong> {crop.agronomicNotes}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: ZONING & SMA REGULATIONS */}
          {activeTab === 'zoning' && (
            <div className="bg-white rounded-md border border-slate-200 p-5 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#004C97]">
                    Zoning Classification: {property.zoning.code}
                  </span>
                  <h4 className="text-lg font-bold text-slate-900 mt-0.5">{property.zoning.title}</h4>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Jurisdiction: {property.zoning.jurisdiction}
                  </div>
                </div>

                {property.zoning.ordinanceRefUrl && (
                  <a
                    href={property.zoning.ordinanceRefUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded bg-[#F4F6F9] hover:bg-sky-50 text-xs text-[#004C97] font-bold flex items-center gap-1.5 border border-slate-200 transition"
                  >
                    <span>Hawaii County Ordinance</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="bg-emerald-50/60 border border-emerald-200 p-4 rounded space-y-2">
                  <div className="font-bold text-emerald-900 flex items-center gap-1.5 uppercase text-[11px]">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Permitted Uses By Right
                  </div>
                  <ul className="space-y-1.5 text-slate-700">
                    {property.zoning.permittedUses.map((use, uIdx) => (
                      <li key={uIdx} className="flex items-start gap-1.5">
                        <span className="text-emerald-700 font-bold">·</span>
                        <span>{use}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-amber-50/60 border border-amber-200 p-4 rounded space-y-2">
                  <div className="font-bold text-amber-900 flex items-center gap-1.5 uppercase text-[11px]">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Conditional / Special Permits (CUP / SMA)
                  </div>
                  <ul className="space-y-1.5 text-slate-700">
                    {property.zoning.conditionalUses.map((use, uIdx) => (
                      <li key={uIdx} className="flex items-start gap-1.5">
                        <span className="text-amber-700 font-bold">·</span>
                        <span>{use}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-rose-50/60 border border-rose-200 p-4 rounded space-y-2">
                  <div className="font-bold text-rose-900 flex items-center gap-1.5 uppercase text-[11px]">
                    <X className="w-4 h-4 text-rose-600" />
                    Restricted / Prohibited
                  </div>
                  <ul className="space-y-1.5 text-slate-700">
                    {property.zoning.prohibitedUses.map((use, uIdx) => (
                      <li key={uIdx} className="flex items-start gap-1.5">
                        <span className="text-rose-700 font-bold">·</span>
                        <span>{use}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2.5">
                  Setbacks &amp; Dimensional Standards
                </h5>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs font-mono tabular-nums">
                  <div className="p-3 bg-[#F4F6F9] rounded border border-slate-200">
                    <span className="text-[10px] font-sans text-slate-500 font-bold uppercase block">Front Setback</span>
                    <span className="font-bold text-slate-800 mt-0.5 block">{property.zoning.setbacks.frontFt} ft</span>
                  </div>
                  <div className="p-3 bg-[#F4F6F9] rounded border border-slate-200">
                    <span className="text-[10px] font-sans text-slate-500 font-bold uppercase block">Side Setback</span>
                    <span className="font-bold text-slate-800 mt-0.5 block">{property.zoning.setbacks.sideFt} ft</span>
                  </div>
                  <div className="p-3 bg-[#F4F6F9] rounded border border-slate-200">
                    <span className="text-[10px] font-sans text-slate-500 font-bold uppercase block">Rear Setback</span>
                    <span className="font-bold text-slate-800 mt-0.5 block">{property.zoning.setbacks.rearFt} ft</span>
                  </div>
                  <div className="p-3 bg-[#F4F6F9] rounded border border-slate-200">
                    <span className="text-[10px] font-sans text-slate-500 font-bold uppercase block">Max Height</span>
                    <span className="font-bold text-slate-800 mt-0.5 block">{property.zoning.maxBuildingHeightFt} ft</span>
                  </div>
                  <div className="p-3 bg-[#F4F6F9] rounded border border-slate-200">
                    <span className="text-[10px] font-sans text-slate-500 font-bold uppercase block">Max Coverage</span>
                    <span className="font-bold text-[#003B73] mt-0.5 block">{property.zoning.maxLotCoveragePercent}%</span>
                  </div>
                </div>
              </div>

              {property.zoning.agRollbackTaxRisk && (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded text-xs space-y-1 text-amber-950">
                  <div className="font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span>Hawaii Agricultural Dedication Rollback Tax Notice</span>
                  </div>
                  <p className="text-slate-700 leading-relaxed">
                    Discontinuing active agricultural use during a county 5-year or 10-year agricultural dedication triggers retroactive real property tax rollback assessments plus statutory interest.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* TAB 6: HAWAII LAND GRANTS */}
          {activeTab === 'grants' && (
            <div className="space-y-5">
              <div className="p-5 rounded-md bg-[#003B73] text-white border border-[#002850] flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-sky-200">
                    Non-Dilutive Federal &amp; State of Hawaii Capital
                  </span>
                  <h3 className="text-lg font-extrabold text-white mt-1 flex items-center gap-2">
                    <Landmark className="w-5 h-5 text-sky-200" />
                    <span>Eligible Hawaii Land Grants &amp; Subsidies</span>
                  </h3>
                  <p className="text-xs text-sky-100/90 max-w-2xl mt-1 leading-relaxed">
                    Matched to {property.island} TMK {property.tmkNumber || property.parcelIdAPN} ({property.acreage} acres, {property.zoning.code} zoning, {property.soil.soilSeries}) across USDA NRCS Pacific Islands Area and Hawaii Department of Agriculture (HDOA) programs.
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="bg-white/10 p-3.5 rounded border border-white/20 text-center">
                    <span className="text-[10px] text-sky-200 uppercase font-bold">Total Eligible</span>
                    <div className="text-2xl font-extrabold font-mono text-white tabular-nums mt-0.5">
                      ${(totalGrantFunding / 1000).toFixed(0)}k
                    </div>
                  </div>
                  <div className="bg-white/10 p-3.5 rounded border border-white/20 text-center">
                    <span className="text-[10px] text-sky-200 uppercase font-bold">Programs</span>
                    <div className="text-2xl font-extrabold font-mono text-white tabular-nums mt-0.5">
                      {property.eligibleLandGrants?.length || 0}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {(property.eligibleLandGrants || []).map((grant, gIdx) => (
                  <div
                    key={grant.id || gIdx}
                    className="bg-white rounded-md border border-slate-200 p-5 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <div>
                        <div className="text-[11px] font-bold text-[#004C97] uppercase tracking-wider">
                          {grant.grantType} · {grant.agency}
                        </div>
                        <h4 className="text-base font-bold text-slate-900 mt-0.5">{grant.name}</h4>
                      </div>

                      <div className="sm:text-right">
                        <div className="text-[10px] text-slate-500 uppercase font-bold">Max Award Ceiling</div>
                        <div className="text-xl font-extrabold font-mono text-emerald-700 tabular-nums">
                          ${grant.maxFundingAmount.toLocaleString()}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="p-3 bg-[#F4F6F9] rounded border border-slate-200">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Cost-Share / Match</span>
                        <div className="font-semibold text-slate-800 mt-0.5">{grant.matchRequirement}</div>
                      </div>
                      <div className="p-3 bg-[#F4F6F9] rounded border border-slate-200">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Application Window</span>
                        <div className="font-semibold text-slate-800 mt-0.5">{grant.applicationWindow}</div>
                      </div>
                    </div>

                    <div className="space-y-2 text-xs">
                      <p className="text-slate-700 leading-relaxed bg-sky-50/50 p-3 rounded border border-sky-200/70">
                        <strong className="text-[#003B73]">Purpose: </strong>{grant.purpose}
                      </p>
                      <p className="text-slate-600 leading-relaxed bg-[#F4F6F9] p-3 rounded border border-slate-200">
                        <strong className="text-slate-800">Eligibility: </strong>{grant.eligibilityCriteria}
                      </p>
                    </div>

                    {grant.implementationSteps && grant.implementationSteps.length > 0 && (
                      <div className="space-y-2 text-xs">
                        <span className="font-bold text-slate-900 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-[#004C97]" />
                          Implementation Roadmap for {property.island}:
                        </span>
                        <div className="space-y-1.5">
                          {grant.implementationSteps.map((step, sIdx) => (
                            <div
                              key={sIdx}
                              className="flex items-start gap-2.5 p-2.5 bg-[#F4F6F9] rounded border border-slate-200 text-slate-700"
                            >
                              <span className="font-mono font-bold text-[#004C97] shrink-0">{sIdx + 1}.</span>
                              <span className="leading-relaxed">{step}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="pt-1 flex justify-end">
                      <a
                        href={grant.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded text-xs font-bold text-[#004C97] bg-sky-50 hover:bg-sky-100 border border-sky-200 transition"
                      >
                        <span>Official Agency Portal</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: FINANCIAL UNDERWRITING & LIENS */}
          {activeTab === 'underwriting' && (
            <div className="space-y-5">
              <div className="bg-white rounded-md border border-slate-200 p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div>
                    <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#004C97]" />
                      <span>Hawaii Title Encumbrance &amp; Lien Priority Waterfall</span>
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Accounting of county real property tax super-liens vs. junior mortgages wiped at Circuit Court sale.
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-500 block font-semibold">Surviving Obligation</span>
                    <span className="text-base font-extrabold text-slate-900 font-mono tabular-nums">
                      ${survivingTotal.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 text-[10px] uppercase tracking-wider font-semibold">
                        <th className="py-2.5 px-3">Lien Type</th>
                        <th className="py-2.5 px-3">Claimant</th>
                        <th className="py-2.5 px-3 font-mono">Amount</th>
                        <th className="py-2.5 px-3">Priority</th>
                        <th className="py-2.5 px-3">Foreclosure Status</th>
                        <th className="py-2.5 px-3">Legal Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {property.liens.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-4 text-center text-slate-500">
                            No delinquent encumbrances reported on this active Hawaii MLS listing.
                          </td>
                        </tr>
                      ) : (
                        property.liens.map((lien, lIdx) => (
                          <tr key={lIdx} className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-bold text-slate-900">{lien.lienType}</td>
                            <td className="py-2.5 px-3 text-slate-600">{lien.claimant}</td>
                            <td className="py-2.5 px-3 font-bold font-mono text-slate-900 tabular-nums">
                              ${lien.amount.toLocaleString()}
                            </td>
                            <td className="py-2.5 px-3 font-semibold text-slate-700">{lien.priority}</td>
                            <td className="py-2.5 px-3">
                              <span className={`font-bold text-[11px] ${
                                lien.status === 'Survives Foreclosure' || lien.status === 'Must Be Cleared'
                                  ? 'text-amber-800'
                                  : 'text-emerald-700'
                              }`}>
                                {lien.status}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-slate-500 max-w-xs">{lien.notes}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Interactive Underwriting Calculator */}
              <div className="bg-white rounded-md border border-slate-200 p-5 space-y-5">
                <div className="border-b border-slate-200 pb-3">
                  <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-[#004C97]" />
                    <span>Interactive Hawaii Acquisition Calculator</span>
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Adjust offer price, rehabilitation CapEx, and projected NOI to evaluate unlevered yield.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4 text-xs">
                    <div>
                      <div className="flex justify-between font-bold mb-1">
                        <span className="text-slate-700">Offer / Auction Bid Price</span>
                        <span className="font-mono text-[#003B73] tabular-nums">${calcPurchaseBid.toLocaleString()}</span>
                      </div>
                      <input
                        type="range"
                        min={Math.max(50000, Math.round(property.financials.askingOrOpeningBid * 0.5))}
                        max={Math.max(property.financials.estimatedARV, property.financials.askingOrOpeningBid * 1.25)}
                        step={10000}
                        value={calcPurchaseBid}
                        onChange={(e) => setCalcPurchaseBid(Number(e.target.value))}
                        className="w-full accent-[#004C97] cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between font-bold mb-1">
                        <span className="text-slate-700">CapEx / Renovation Budget</span>
                        <span className="font-mono text-slate-800 tabular-nums">${calcRehabCapEx.toLocaleString()}</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={300000}
                        step={5000}
                        value={calcRehabCapEx}
                        onChange={(e) => setCalcRehabCapEx(Number(e.target.value))}
                        className="w-full accent-[#004C97] cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between font-bold mb-1">
                        <span className="text-slate-700">Annual Taxes, Insurance &amp; Maint.</span>
                        <span className="font-mono text-slate-800 tabular-nums">${calcHoldingCosts.toLocaleString()}</span>
                      </div>
                      <input
                        type="range"
                        min={2000}
                        max={50000}
                        step={1000}
                        value={calcHoldingCosts}
                        onChange={(e) => setCalcHoldingCosts(Number(e.target.value))}
                        className="w-full accent-slate-600 cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between font-bold mb-1">
                        <span className="text-slate-700">Projected Annual NOI</span>
                        <span className="font-mono text-emerald-700 tabular-nums">${calcAnnualNOI.toLocaleString()}</span>
                      </div>
                      <input
                        type="range"
                        min={20000}
                        max={400000}
                        step={5000}
                        value={calcAnnualNOI}
                        onChange={(e) => setCalcAnnualNOI(Number(e.target.value))}
                        className="w-full accent-emerald-600 cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="bg-[#F4F6F9] p-5 rounded-md border border-slate-200 space-y-4">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Underwritten Returns
                    </h5>

                    <div className="grid grid-cols-2 gap-3 text-center font-mono tabular-nums">
                      <div className="p-3 bg-white rounded border border-slate-200">
                        <span className="text-[10px] font-sans text-slate-500 font-bold uppercase">Total Basis</span>
                        <div className="text-lg font-extrabold text-slate-900 mt-1">
                          ${liveSpread.totalBasis.toLocaleString()}
                        </div>
                      </div>

                      <div className="p-3 bg-white rounded border border-slate-200">
                        <span className="text-[10px] font-sans text-slate-500 font-bold uppercase">Net Equity Built</span>
                        <div className="text-lg font-extrabold text-emerald-700 mt-1">
                          ${liveSpread.netEquity.toLocaleString()}
                        </div>
                      </div>

                      <div className="p-3 bg-[#003B73] text-white rounded">
                        <span className="text-[10px] font-sans text-sky-200 uppercase font-bold">Unlevered Cap Rate</span>
                        <div className="text-2xl font-extrabold mt-0.5">{liveCapRate}%</div>
                      </div>

                      <div className="p-3 bg-white rounded border border-slate-200">
                        <span className="text-[10px] font-sans text-slate-500 font-bold uppercase">Cash-on-Cash</span>
                        <div className="text-2xl font-extrabold text-[#004C97] mt-0.5">{liveCoC}%</div>
                      </div>
                    </div>

                    <div className="text-xs text-slate-700 bg-white p-3 rounded border border-slate-200 flex items-center justify-between">
                      <span className="font-semibold">Discount Below Appraised ARV:</span>
                      <strong className="text-emerald-700 font-mono text-sm font-bold tabular-nums">{liveSpread.discountPercentage}%</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: HAWAII PROPERTY ADVISOR */}
          {activeTab === 'advisor' && (
            <div className="space-y-4 flex flex-col h-[500px]">
              <div className="bg-white p-4 rounded-md border border-slate-200">
                <h4 className="text-sm font-bold text-slate-900">
                  Hawaii Property &amp; Agronomy Advisor — MLS #{property.mlsNumber}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Ask about {property.county} LUO/SMA regulations, volcanic soil amendments, Fee Simple tenure, or HDOA grants.
                </p>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 p-4 bg-white rounded-md border border-slate-200">
                {advisorChat.map((msg, mIdx) => (
                  <div
                    key={mIdx}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-md p-3.5 text-xs leading-relaxed space-y-2 ${
                        msg.role === 'user'
                          ? 'bg-[#004C97] text-white font-medium'
                          : 'bg-[#F4F6F9] text-slate-800 border border-slate-200'
                      }`}
                    >
                      <div className="whitespace-pre-wrap">{msg.text}</div>

                      {msg.citations && msg.citations.length > 0 && (
                        <div className="pt-2 border-t border-slate-200 text-[11px]">
                          <span className="font-bold text-[#003B73] block mb-1">Grounded Citations:</span>
                          <div className="space-y-1">
                            {msg.citations.map((c: any, cIdx: number) => (
                              <a
                                key={cIdx}
                                href={c.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block text-[#004C97] hover:underline truncate font-medium"
                              >
                                · {c.title || c.url}
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {isAdvisorLoading && (
                  <div className="flex justify-start">
                    <div className="bg-[#F4F6F9] p-3 rounded-md border border-slate-200 text-xs text-slate-600 flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-[#004C97]" />
                      <span>Consulting Hawaii county records and USDA NRCS volcanic soil surveys...</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto text-xs py-0.5">
                {[
                  'Does SMA shoreline permitting affect new structures here?',
                  'How do I preserve Hawaii County agricultural tax dedication?',
                  'Which companion crops thrive in this volcanic soil?',
                  'What closing risks exist with Leasehold vs. Fee Simple?'
                ].map((prompt, pIdx) => (
                  <button
                    key={pIdx}
                    onClick={() => setAdvisorQuery(prompt)}
                    className="px-2.5 py-1 rounded bg-white hover:bg-sky-50 text-slate-700 text-[11px] whitespace-nowrap border border-slate-300 hover:border-[#004C97] transition cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <form onSubmit={handleAskAdvisor} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ask a legal, agronomic, or investment question about this Hawaii property..."
                  value={advisorQuery}
                  onChange={(e) => setAdvisorQuery(e.target.value)}
                  className="flex-1 bg-white border border-slate-300 rounded px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#004C97]"
                />
                <button
                  type="submit"
                  disabled={isAdvisorLoading || !advisorQuery.trim()}
                  className="px-4 py-2 rounded bg-[#004C97] hover:bg-[#003B73] disabled:opacity-50 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Ask</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
