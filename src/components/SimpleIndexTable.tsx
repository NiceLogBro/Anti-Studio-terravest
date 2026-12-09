import React from 'react';
import { ArrowRight, Scale, ShieldCheck } from 'lucide-react';
import { InvestmentProperty } from '../types/property';
import { calculateTotalGrantFunding } from '../utils/underwriting';

interface SimpleIndexTableProps {
  properties: InvestmentProperty[];
  startIndex: number;
  onSelectProperty: (prop: InvestmentProperty) => void;
  selectedForCompareIds: string[];
  onToggleCompare: (id: string) => void;
  onValidateLegitimacy?: (prop: InvestmentProperty) => void;
}

export const SimpleIndexTable: React.FC<SimpleIndexTableProps> = ({
  properties,
  startIndex,
  onSelectProperty,
  selectedForCompareIds,
  onToggleCompare,
  onValidateLegitimacy
}) => {
  return (
    <div className="bg-white rounded-md border border-slate-200 shadow-xs overflow-hidden">
      <div className="px-4 py-3 bg-[#F8FAFC] border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="font-bold text-[#003366]">
          Hawaii MLS Master Listing Sheet · {properties.length} Shown
        </div>
        <div className="text-slate-500">
          Select any listing row to inspect full Hawaii TMK, zoning, soil &amp; financial underwriting
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse tabular-nums">
          <thead>
            <tr className="bg-[#003B73] text-white font-semibold text-[11px] uppercase tracking-wider">
              <th className="py-3 px-3 text-center w-10">#</th>
              <th className="py-3 px-3">MLS # / TMK</th>
              <th className="py-3 px-3">Address &amp; Neighborhood</th>
              <th className="py-3 px-3">Island</th>
              <th className="py-3 px-3">Type · Tenure</th>
              <th className="py-3 px-3 text-right">Price</th>
              <th className="py-3 px-3 text-right">Beds / Acres</th>
              <th className="py-3 px-3 text-right">Cap Rate</th>
              <th className="py-3 px-3 text-right">Grants Max</th>
              <th className="py-3 px-3">Status / Open House</th>
              <th className="py-3 px-3 text-center w-24">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {properties.map((prop, idx) => {
              const isCompared = selectedForCompareIds.includes(prop.id);
              const totalGrants = calculateTotalGrantFunding(prop.eligibleLandGrants || []);

              return (
                <tr
                  key={prop.id}
                  onClick={() => onSelectProperty(prop)}
                  className="hover:bg-[#EBF3FA]/60 cursor-pointer transition group"
                >
                  <td className="py-3 px-3 text-center text-slate-400 font-mono text-[11px]">
                    {startIndex + idx + 1}
                  </td>

                  <td className="py-3 px-3 whitespace-nowrap font-mono">
                    <div className="font-bold text-[#004C97]">#{prop.mlsNumber || '202614800'}</div>
                    <div className="text-[10px] text-slate-500">{prop.tmkNumber || prop.parcelIdAPN}</div>
                  </td>

                  <td className="py-3 px-3 max-w-[240px]">
                    <div className="font-bold text-slate-900 group-hover:text-[#004C97] truncate">
                      {prop.buildingName ? `${prop.buildingName} — ${prop.address}` : prop.address}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {prop.neighborhood || prop.city}, HI {prop.zipCode}
                    </div>
                  </td>

                  <td className="py-3 px-3 whitespace-nowrap font-semibold text-slate-800">
                    {prop.island || 'Oahu'}
                  </td>

                  <td className="py-3 px-3 whitespace-nowrap text-slate-700">
                    <div className="font-semibold">{prop.mlsCategory || 'Single-Family'}</div>
                    <div className="text-[11px] text-slate-500">
                      {prop.tenure || 'Fee Simple'} · {prop.zoning.code}
                    </div>
                  </td>

                  <td className="py-3 px-3 text-right font-mono font-bold text-[#003366] whitespace-nowrap">
                    ${prop.financials.askingOrOpeningBid.toLocaleString()}
                  </td>

                  <td className="py-3 px-3 text-right font-mono text-slate-700 whitespace-nowrap">
                    {prop.bedrooms ? `${prop.bedrooms}bd / ${prop.bathrooms}ba` : `${prop.acreage} Ac`}
                    {prop.bedrooms ? <div className="text-[10px] text-slate-500">{prop.acreage} Ac</div> : null}
                  </td>

                  <td className="py-3 px-3 text-right font-mono font-bold text-emerald-700 whitespace-nowrap">
                    {prop.financials.capRate}%
                  </td>

                  <td className="py-3 px-3 text-right font-mono font-semibold text-[#004C97] whitespace-nowrap">
                    ${Math.round(totalGrants / 1000)}k
                  </td>

                  <td className="py-3 px-3 whitespace-nowrap text-[11px]">
                    {prop.openHouse ? (
                      <span className="font-semibold text-[#004C97]">Open: {prop.openHouse}</span>
                    ) : (
                      <span className="text-slate-700 font-medium">{prop.distressType}</span>
                    )}
                  </td>

                  <td className="py-3 px-3 text-center whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-center gap-1">
                      {onValidateLegitimacy && (
                        <button
                          onClick={() => onValidateLegitimacy(prop)}
                          className="p-1.5 rounded border border-slate-300 bg-white hover:bg-[#EBF3FA] text-[#004C97] transition cursor-pointer"
                          title="Verify TMK & Title"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        onClick={() => onToggleCompare(prop.id)}
                        className={`p-1.5 rounded border transition cursor-pointer ${
                          isCompared
                            ? 'bg-[#004C97] text-white border-[#004C97]'
                            : 'bg-white text-slate-500 hover:text-[#004C97] border-slate-300'
                        }`}
                        title="Compare"
                      >
                        <Scale className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onSelectProperty(prop)}
                        className="p-1.5 rounded bg-[#004C97] hover:bg-[#003366] text-white transition cursor-pointer"
                        title="View MLS Dossier"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
