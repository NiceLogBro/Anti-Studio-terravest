import React from 'react';
import { Bookmark, Scale, ShieldCheck, Calendar, TrendingUp, Camera } from 'lucide-react';
import { InvestmentProperty } from '../types/property';
import { calculateTotalGrantFunding } from '../utils/underwriting';
import { useAuth } from '../context/AuthContext';
import { resolveHawaiiPropertyImage, getFallbackHawaiiImage } from '../utils/hawaiiImages';

interface PropertyCardProps {
  property: InvestmentProperty;
  onSelect: (prop: InvestmentProperty) => void;
  isSaved: boolean;
  onToggleSave: (propId: string) => void;
  isSelectedForCompare: boolean;
  onToggleCompare: (propId: string) => void;
  onValidateLegitimacy?: (prop: InvestmentProperty) => void;
  onOpenProjections?: (prop: InvestmentProperty) => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  onSelect,
  isSaved,
  onToggleSave,
  isSelectedForCompare,
  onToggleCompare,
  onValidateLegitimacy,
  onOpenProjections
}) => {
  const { getValidation } = useAuth();
  const existingVal = getValidation(property.id);
  const topCrop = property.suitableCrops[0];
  const totalGrants = calculateTotalGrantFunding(property.eligibleLandGrants || []);
  const imageSrc = resolveHawaiiPropertyImage(property);

  const statusText =
    property.openHouse
      ? `Open House · ${property.openHouse}`
      : property.mlsStatus === 'Auction' || property.distressType !== 'Active MLS Listing'
      ? property.distressType
      : 'Active MLS';

  return (
    <article className="bg-white rounded-md border border-slate-200 hover:border-[#004C97] transition-all duration-200 overflow-hidden flex flex-col group shadow-xs hover:shadow-md">
      {/* 4:3 Hawaii Property Photograph */}
      <div
        onClick={() => onSelect(property)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-slate-200 cursor-pointer"
      >
        <img
          src={imageSrc}
          alt={`${property.title} in ${property.neighborhood || property.city}, ${property.island || 'Hawaii'}`}
          referrerPolicy="no-referrer"
          onError={(e) => {
            const target = e.currentTarget;
            const fallback = getFallbackHawaiiImage(property);
            if (target.src !== fallback) {
              target.src = fallback;
            }
          }}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          loading="lazy"
        />

        {/* Subtle Dark Gradient Footer Strip for Status Legibility */}
        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-950/75 to-transparent" />

        {/* Top-Right Save & Compare Icons */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleCompare(property.id);
            }}
            title="Compare Property"
            aria-label="Compare Property"
            className={`p-1.5 rounded border transition cursor-pointer ${
              isSelectedForCompare
                ? 'bg-[#004C97] text-white border-[#004C97]'
                : 'bg-white/95 text-slate-700 border-slate-200 hover:text-[#004C97]'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(property.id);
            }}
            title={isSaved ? 'Remove from Saved' : 'Save Property'}
            aria-label={isSaved ? 'Remove from Saved' : 'Save Property'}
            className={`p-1.5 rounded border transition cursor-pointer ${
              isSaved
                ? 'bg-[#004C97] text-white border-[#004C97]'
                : 'bg-white/95 text-slate-700 border-slate-200 hover:text-[#004C97]'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Bottom Overlay Status Line (Unboxed Text) */}
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] font-semibold text-white">
          <span className="truncate">{statusText}</span>
          <div className="flex items-center gap-2.5 shrink-0 ml-2 font-mono tabular-nums">
            {property.galleryImages && property.galleryImages.length > 1 && (
              <span className="inline-flex items-center gap-1 text-white/95">
                <Camera className="w-3 h-3" />
                {property.galleryImages.length}
              </span>
            )}
            <span className="text-sky-200">
              {property.daysOnMarket ?? 12} DOM
            </span>
          </div>
        </div>
      </div>

      {/* Listing Body */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div onClick={() => onSelect(property)} className="cursor-pointer space-y-1.5">
          {/* Unboxed MLS Metadata Line (Zero-Pill Rule) */}
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 tabular-nums">
            <span>
              MLS #{property.mlsNumber || '202614800'} · {property.tenure || 'Fee Simple'}
            </span>
            <span className="font-sans font-semibold text-[#004C97]">
              {property.island || 'Oahu'}
            </span>
          </div>

          {/* Price + Yield Row */}
          <div className="flex items-baseline justify-between gap-2 pt-0.5">
            <div className="text-xl font-extrabold text-[#003366] font-mono tabular-nums tracking-tight">
              ${property.financials.askingOrOpeningBid.toLocaleString()}
            </div>
            <div className="text-xs font-mono font-semibold text-slate-600 tabular-nums">
              {property.financials.capRate}% Cap · {property.financials.equitySpreadDiscount}% Spread
            </div>
          </div>

          {/* Address & Building */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#004C97] transition-colors line-clamp-1">
              {property.buildingName ? `${property.buildingName} — ${property.address}` : property.address}
            </h3>
            <p className="text-xs text-slate-500 line-clamp-1">
              {property.neighborhood || property.city}, {property.city}, HI {property.zipCode}
            </p>
          </div>

          {/* Specs Line (HiCentral MLS Style) */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-slate-800 pt-1 tabular-nums">
            {property.bedrooms ? <span>{property.bedrooms} Bd</span> : null}
            {property.bedrooms ? <span className="text-slate-300">·</span> : null}
            {property.bathrooms ? <span>{property.bathrooms} Ba</span> : null}
            {property.bathrooms ? <span className="text-slate-300">·</span> : null}
            {property.interiorSqFt ? (
              <>
                <span>{property.interiorSqFt.toLocaleString()} SqFt</span>
                <span className="text-slate-300">·</span>
              </>
            ) : null}
            <span>{property.acreage} Ac</span>
            {property.monthlyMaintenanceFee ? (
              <>
                <span className="text-slate-300">·</span>
                <span className="text-slate-500 font-normal">
                  ${property.monthlyMaintenanceFee.toLocaleString()}/mo Maint
                </span>
              </>
            ) : null}
          </div>
        </div>

        {/* Hawaii Land & Investment Summary Strip */}
        <div className="bg-[#F8FAFC] border border-slate-200/80 rounded p-2.5 text-[11px] space-y-1">
          <div className="flex items-center justify-between text-slate-700">
            <span className="font-mono text-slate-500">TMK {property.tmkNumber || property.parcelIdAPN}</span>
            <span className="font-semibold text-slate-800">{property.zoning.code}</span>
          </div>
          <div className="flex items-center justify-between text-slate-600">
            <span className="truncate pr-2">{topCrop?.cropName || property.soil.soilSeries}</span>
            {totalGrants > 0 && (
              <span className="font-mono font-semibold text-[#004C97] shrink-0 tabular-nums">
                ${Math.round(totalGrants / 1000)}k Grants
              </span>
            )}
          </div>
        </div>

        {/* Open House or Validation Notice */}
        <div className="space-y-1 text-[11px]">
          {property.openHouse && (
            <div className="flex items-center gap-1.5 font-semibold text-[#004C97]">
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <span>Open House: {property.openHouse}</span>
            </div>
          )}

          {existingVal && (
            <div className="flex items-center gap-1.5 font-semibold text-emerald-700">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Verified Title &amp; TMK Audit: {existingVal.legitimacyScore}/100</span>
            </div>
          )}

          <div className="text-slate-400 truncate">
            Listed by {property.listingBrokerage || 'Hawaii MLS Brokerage'}
          </div>
        </div>

        {/* Institutional Action Row */}
        <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between gap-2 text-xs">
          <button
            onClick={() => onSelect(property)}
            className="flex-1 py-2 px-3 rounded bg-[#004C97] hover:bg-[#003366] text-white font-bold transition cursor-pointer text-center"
          >
            View MLS Dossier
          </button>

          {onOpenProjections && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpenProjections(property);
              }}
              title="5-Year Yield & ROI Calculator"
              className="py-2 px-2.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold transition cursor-pointer inline-flex items-center gap-1"
            >
              <TrendingUp className="w-3.5 h-3.5 text-[#004C97]" />
              <span>ROI</span>
            </button>
          )}

          {onValidateLegitimacy && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onValidateLegitimacy(property);
              }}
              title="Verify TMK, Title & Soil Legitimacy"
              className="py-2 px-2.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold transition cursor-pointer inline-flex items-center gap-1"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#004C97]" />
              <span>Verify</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
