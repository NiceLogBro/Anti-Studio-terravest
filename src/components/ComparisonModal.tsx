import React from 'react';
import {
  X,
  Scale,
  ArrowRight,
  Landmark
} from 'lucide-react';
import { InvestmentProperty } from '../types/property';
import { calculateSurvivingLienExposure, calculateTotalGrantFunding } from '../utils/underwriting';
import { resolveHawaiiPropertyImage, getFallbackHawaiiImage } from '../utils/hawaiiImages';

interface ComparisonModalProps {
  properties: InvestmentProperty[];
  onClose: () => void;
  onSelectProperty: (prop: InvestmentProperty) => void;
  onRemoveFromCompare: (propId: string) => void;
}

export const ComparisonModal: React.FC<ComparisonModalProps> = ({
  properties,
  onClose,
  onSelectProperty,
  onRemoveFromCompare,
}) => {
  if (properties.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-md p-10 text-center space-y-4 text-slate-800 shadow-2xs">
        <Scale className="w-10 h-10 text-[#004C97] mx-auto" />
        <h3 className="text-lg font-bold text-slate-900">No Hawaii Properties Selected for Comparison</h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Select Compare on any Hawaii listing card or MLS table row to compare TMK, tenure, price, cap rate, soil, crops, and eligible Hawaii grants side by side.
        </p>
        <button
          onClick={onClose}
          className="px-4 py-2 rounded bg-[#004C97] hover:bg-[#003B73] text-white text-xs font-bold transition cursor-pointer"
        >
          Return to Hawaii Listings
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-md flex flex-col shadow-xs overflow-hidden text-slate-800">
      {/* Header */}
      <div className="px-5 py-3.5 bg-[#003B73] text-white border-b border-[#002850] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Scale className="w-4 h-4 text-sky-200" />
          <h3 className="text-sm font-bold text-white">
            Side-by-Side Hawaii MLS Property Comparison ({properties.length})
          </h3>
        </div>
        <button
          onClick={onClose}
          className="px-3 py-1 rounded bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/20 transition cursor-pointer flex items-center gap-1"
        >
          <X className="w-3.5 h-3.5" />
          <span>Close Compare</span>
        </button>
      </div>

      {/* Matrix Comparison Table */}
      <div className="overflow-x-auto p-4 bg-[#F4F6F9]">
        <table className="w-full text-left text-xs border-collapse bg-white rounded border border-slate-200 overflow-hidden">
          <thead>
            <tr>
              <th className="p-3 bg-slate-100 text-slate-700 uppercase tracking-wider font-bold w-44 sticky left-0 z-10 border-b border-slate-200">
                MLS Metric
              </th>
              {properties.map((prop) => (
                <th
                  key={prop.id}
                  className="p-3 bg-sky-50/60 min-w-[250px] max-w-[300px] border-b border-l border-slate-200 align-top"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-slate-900 text-sm line-clamp-1">
                      {prop.title}
                    </span>
                    <button
                      onClick={() => onRemoveFromCompare(prop.id)}
                      className="text-slate-400 hover:text-rose-600 p-0.5 cursor-pointer"
                      title="Remove from comparison"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5 font-normal">
                    {prop.island} · {prop.neighborhood || prop.city}, HI
                  </div>
                  <div className="text-[10px] font-mono text-[#004C97] mt-0.5">
                    MLS #{prop.mlsNumber} · {prop.tenure}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {/* Photo */}
            <tr>
              <td className="p-3 font-bold text-slate-700 bg-slate-50 sticky left-0 z-10">Photo</td>
              {properties.map((prop) => (
                <td key={prop.id} className="p-3 border-l border-slate-200">
                  <div className="h-28 rounded overflow-hidden bg-slate-100">
                    <img
                      src={resolveHawaiiPropertyImage(prop)}
                      alt={prop.title}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const fallback = getFallbackHawaiiImage(prop);
                        if (e.currentTarget.src !== fallback) {
                          e.currentTarget.src = fallback;
                        }
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </td>
              ))}
            </tr>

            {/* Listing Status & Tenure */}
            <tr>
              <td className="p-3 font-bold text-slate-700 bg-slate-50 sticky left-0 z-10">Channel &amp; Tenure</td>
              {properties.map((prop) => (
                <td key={prop.id} className="p-3 border-l border-slate-200">
                  <div className="font-bold text-[#003B73]">{prop.distressType}</div>
                  <div className="text-[11px] text-slate-600 mt-0.5">
                    {prop.tenure} · {prop.mlsCategory}
                  </div>
                  {prop.auctionDate && (
                    <div className="text-[10px] text-slate-500 mt-0.5 font-mono">
                      Auction: {prop.auctionDate}
                    </div>
                  )}
                </td>
              ))}
            </tr>

            {/* Price & ARV */}
            <tr>
              <td className="p-3 font-bold text-slate-700 bg-slate-50 sticky left-0 z-10">Price / Est. ARV</td>
              {properties.map((prop) => (
                <td key={prop.id} className="p-3 border-l border-slate-200 font-mono tabular-nums">
                  <div className="text-sm font-extrabold text-slate-900">
                    ${prop.financials.askingOrOpeningBid.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    ARV: ${prop.financials.estimatedARV.toLocaleString()} ({prop.financials.equitySpreadDiscount}% spread)
                  </div>
                </td>
              ))}
            </tr>

            {/* Cap Rate & IRR */}
            <tr>
              <td className="p-3 font-bold text-slate-700 bg-slate-50 sticky left-0 z-10">Cap Rate / 5-Yr IRR</td>
              {properties.map((prop) => (
                <td key={prop.id} className="p-3 border-l border-slate-200 font-mono tabular-nums">
                  <div className="text-sm font-extrabold text-emerald-700">
                    {prop.financials.capRate}% Cap Rate
                  </div>
                  <div className="text-[11px] text-slate-500">
                    5-Yr IRR: {prop.financials.irr5Year}%
                  </div>
                </td>
              ))}
            </tr>

            {/* Specs & TMK */}
            <tr>
              <td className="p-3 font-bold text-slate-700 bg-slate-50 sticky left-0 z-10">Specs &amp; TMK</td>
              {properties.map((prop) => (
                <td key={prop.id} className="p-3 border-l border-slate-200 font-mono tabular-nums">
                  <div className="font-bold text-slate-900">
                    {(prop.bedrooms ?? 0) > 0 ? `${prop.bedrooms} Bd · ${prop.bathrooms ?? 0} Ba · ` : ''}
                    {prop.acreage} Ac
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    TMK {prop.tmkNumber || prop.parcelIdAPN}
                  </div>
                </td>
              ))}
            </tr>

            {/* Eligible Hawaii Land Grants */}
            <tr>
              <td className="p-3 font-bold text-slate-700 bg-slate-50 sticky left-0 z-10">
                <div className="flex items-center gap-1.5">
                  <Landmark className="w-3.5 h-3.5 text-[#004C97]" />
                  <span>Hawaii Land Grants</span>
                </div>
              </td>
              {properties.map((prop) => {
                const grants = prop.eligibleLandGrants || [];
                const total = calculateTotalGrantFunding(grants);
                return (
                  <td key={prop.id} className="p-3 border-l border-slate-200">
                    <div className="font-extrabold text-[#003B73] font-mono text-sm tabular-nums">
                      ${(total / 1000).toFixed(0)}k Eligible
                    </div>
                    <div className="text-[11px] text-slate-600 mt-0.5">
                      {grants.length} USDA / HDOA Programs
                    </div>
                  </td>
                );
              })}
            </tr>

            {/* Top Business Venture */}
            <tr>
              <td className="p-3 font-bold text-slate-700 bg-slate-50 sticky left-0 z-10">Top Business Model</td>
              {properties.map((prop) => {
                const idea = prop.businessIdeas[0];
                return (
                  <td key={prop.id} className="p-3 border-l border-slate-200">
                    {idea ? (
                      <div className="space-y-0.5">
                        <span className="font-bold text-slate-900 block">{idea.name}</span>
                        <span className="text-emerald-700 font-mono font-bold text-[11px] tabular-nums block">
                          +${(idea.estAnnualNOI / 1000).toFixed(0)}k/yr NOI ({idea.roiPercentage}% ROI)
                        </span>
                      </div>
                    ) : (
                      <span className="text-slate-400">N/A</span>
                    )}
                  </td>
                );
              })}
            </tr>

            {/* Soil & Crop */}
            <tr>
              <td className="p-3 font-bold text-slate-700 bg-slate-50 sticky left-0 z-10">Soil &amp; Top Crop</td>
              {properties.map((prop) => {
                const crop = prop.suitableCrops[0];
                return (
                  <td key={prop.id} className="p-3 border-l border-slate-200">
                    <div className="font-bold text-slate-900">{prop.soil.soilSeries}</div>
                    <div className="text-[11px] text-slate-600">
                      pH {prop.soil.phRange[0]}–{prop.soil.phRange[1]} · Zone {prop.soil.hardinessZone}
                    </div>
                    {crop && (
                      <div className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                        {crop.cropName} (${crop.estGrossRevenuePerAcre.toLocaleString()}/ac)
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>

            {/* Surviving Liens */}
            <tr>
              <td className="p-3 font-bold text-slate-700 bg-slate-50 sticky left-0 z-10">Surviving Liens</td>
              {properties.map((prop) => {
                const { survivingTotal } = calculateSurvivingLienExposure(prop.liens);
                return (
                  <td key={prop.id} className="p-3 border-l border-slate-200 font-mono tabular-nums">
                    <span className="font-bold text-slate-900">${survivingTotal.toLocaleString()}</span>
                  </td>
                );
              })}
            </tr>

            {/* Action */}
            <tr>
              <td className="p-3 font-bold text-slate-700 bg-slate-50 sticky left-0 z-10">Dossier</td>
              {properties.map((prop) => (
                <td key={prop.id} className="p-3 border-l border-slate-200">
                  <button
                    onClick={() => onSelectProperty(prop)}
                    className="w-full py-2 px-3 rounded bg-[#004C97] hover:bg-[#003B73] text-white font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>View MLS Dossier</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
