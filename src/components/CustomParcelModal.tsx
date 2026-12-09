import React, { useState } from 'react';
import {
  X,
  Building2,
  Loader2,
  AlertCircle,
  Search
} from 'lucide-react';
import { DistressType, HawaiiIsland, InvestmentProperty, LandTenure } from '../types/property';

interface CustomParcelModalProps {
  onClose: () => void;
  onPropertyCreated: (newProp: InvestmentProperty) => void;
}

const ISLAND_TO_COUNTY: Record<HawaiiIsland, { county: string; defaultCity: string; defaultZip: string; tmkPrefix: string }> = {
  Oahu: { county: 'Honolulu County', defaultCity: 'Kaneohe', defaultZip: '96744', tmkPrefix: '1-4-5-012-008' },
  Maui: { county: 'Maui County', defaultCity: 'Kula', defaultZip: '96790', tmkPrefix: '2-2-3-018-024' },
  'Hawaii Island': { county: 'Hawaii County', defaultCity: 'Captain Cook', defaultZip: '96704', tmkPrefix: '3-8-2-004-019' },
  Kauai: { county: 'Kauai County', defaultCity: 'Kilauea', defaultZip: '96754', tmkPrefix: '4-5-2-009-011' },
  Molokai: { county: 'Maui County', defaultCity: 'Kaunakakai', defaultZip: '96748', tmkPrefix: '2-5-4-006-014' },
  Lanai: { county: 'Maui County', defaultCity: 'Lanai City', defaultZip: '96763', tmkPrefix: '2-4-9-002-007' }
};

export const CustomParcelModal: React.FC<CustomParcelModalProps> = ({
  onClose,
  onPropertyCreated,
}) => {
  const [island, setIsland] = useState<HawaiiIsland>('Oahu');
  const [address, setAddress] = useState('47-410 Kamehameha Hwy');
  const [city, setCity] = useState('Kaneohe');
  const [county, setCounty] = useState('Honolulu County');
  const [zipCode, setZipCode] = useState('96744');
  const [tmkNumber, setTmkNumber] = useState('1-4-7-014-022');
  const [tenure, setTenure] = useState<LandTenure>('Fee Simple');
  const [acreage, setAcreage] = useState<number>(4.5);
  const [price, setPrice] = useState<number>(1380000);
  const [distressType, setDistressType] = useState<DistressType>('Active MLS Listing');
  const [currentUse, setCurrentUse] = useState('Windward Agricultural & Orchard Parcel');
  const [notes, setNotes] = useState(
    'Evaluated for Fee Simple windward Oahu cacao, lychee, and farm-to-table agro-tourism with USDA EQIP water catchment grants.'
  );

  const [isLoading, setIsLoading] = useState(false);
  const [statusStep, setStatusStep] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleIslandChange = (nextIsland: HawaiiIsland) => {
    setIsland(nextIsland);
    const meta = ISLAND_TO_COUNTY[nextIsland];
    setCounty(meta.county);
    setCity(meta.defaultCity);
    setZipCode(meta.defaultZip);
    setTmkNumber(meta.tmkPrefix);
  };

  const handleAnalyze = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!address || !county || price <= 0 || acreage <= 0) {
      setErrorMsg('Please enter a valid Hawaii street address, TMK/county, acreage, and price.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');
    setStatusStep('Checking Hawaii TMK cadastre & Bureau of Conveyances deed records...');

    try {
      const stepTimer1 = setTimeout(() => {
        setStatusStep('Classifying Hawaii USDA NRCS volcanic soil series & microclimate...');
      }, 1400);

      const stepTimer2 = setTimeout(() => {
        setStatusStep('Auditing Hawaii County zoning (LUO / SMA) & HDOA land grant eligibility...');
      }, 2800);

      const stepTimer3 = setTimeout(() => {
        setStatusStep('Synthesizing island-specific business models & grounded citations...');
      }, 4200);

      const response = await fetch('/api/analyze-custom-property', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          island,
          address,
          city,
          county,
          state: 'HI',
          zipCode,
          tmkNumber,
          tenure,
          acreage,
          price,
          distressType,
          currentUse,
          notes,
        }),
      });

      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      clearTimeout(stepTimer3);

      const data = await response.json();
      if (data.success && data.property) {
        setStatusStep('Evaluation complete. Opening TerraYeild Property Dossier...');
        setTimeout(() => {
          onPropertyCreated(data.property);
        }, 450);
      } else {
        setErrorMsg(data.error || 'Failed to complete Hawaii parcel evaluation.');
        setIsLoading(false);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error while contacting Hawaii evaluation server.');
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/65 backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-md w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-800">
        {/* Header */}
        <div className="px-6 py-4 bg-[#003B73] text-white border-b border-[#002850] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-white/15 text-sky-200 flex items-center justify-center border border-white/20">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white tracking-tight">
                Evaluate Custom Hawaii TMK Parcel
              </h3>
              <p className="text-xs text-sky-100/90">
                Generates volcanic soil taxonomy, suitable Hawaii crops, County LUO zoning, HDOA grants &amp; business models with citations.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isLoading}
            aria-label="Close evaluator"
            className="p-2 rounded bg-white/10 hover:bg-white/20 text-white border border-white/20 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleAnalyze} className="p-6 overflow-y-auto space-y-4 text-xs">
          {errorMsg && (
            <div className="p-3 rounded bg-rose-50 border border-rose-300 text-rose-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span className="font-medium">{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Hawaiian Island</label>
              <select
                value={island}
                onChange={(e) => handleIslandChange(e.target.value as HawaiiIsland)}
                disabled={isLoading}
                className="w-full bg-white border border-slate-300 rounded px-3 py-2 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-[#004C97]"
              >
                <option value="Oahu">Oahu</option>
                <option value="Maui">Maui</option>
                <option value="Hawaii Island">Hawaii Island (Big Island)</option>
                <option value="Kauai">Kauai</option>
                <option value="Molokai">Molokai</option>
                <option value="Lanai">Lanai</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700">Hawaii TMK (Tax Map Key)</label>
              <input
                type="text"
                value={tmkNumber}
                onChange={(e) => setTmkNumber(e.target.value)}
                placeholder="e.g. 1-4-7-014-022"
                required
                disabled={isLoading}
                className="w-full bg-white border border-slate-300 rounded px-3 py-2 text-slate-900 font-mono placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#004C97]"
              />
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label className="font-bold text-slate-700">Hawaii Street Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. 47-410 Kamehameha Hwy"
                required
                disabled={isLoading}
                className="w-full bg-white border border-slate-300 rounded px-3 py-2 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#004C97]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700">City / Neighborhood</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Kaneohe"
                required
                disabled={isLoading}
                className="w-full bg-white border border-slate-300 rounded px-3 py-2 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#004C97]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700">County &amp; ZIP (HI)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={county}
                  onChange={(e) => setCounty(e.target.value)}
                  required
                  disabled={isLoading}
                  className="flex-1 bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-800 focus:outline-none"
                />
                <input
                  type="text"
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                  maxLength={5}
                  required
                  disabled={isLoading}
                  className="w-20 bg-white border border-slate-300 rounded px-2 py-2 text-center font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#004C97]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700">Total Acreage</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={acreage}
                onChange={(e) => setAcreage(Number(e.target.value))}
                required
                disabled={isLoading}
                className="w-full bg-white border border-slate-300 rounded px-3 py-2 text-slate-900 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#004C97]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700">Asking Price or Opening Bid ($)</label>
              <input
                type="number"
                step="5000"
                min="5000"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                required
                disabled={isLoading}
                className="w-full bg-white border border-slate-300 rounded px-3 py-2 text-slate-900 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#004C97]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700">Land Tenure</label>
              <select
                value={tenure}
                onChange={(e) => setTenure(e.target.value as LandTenure)}
                disabled={isLoading}
                className="w-full bg-white border border-slate-300 rounded px-3 py-2 text-slate-900 font-semibold focus:outline-none cursor-pointer"
              >
                <option value="Fee Simple">Fee Simple (FS)</option>
                <option value="Leasehold">Leasehold (LH)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700">Listing / Distress Channel</label>
              <select
                value={distressType}
                onChange={(e) => setDistressType(e.target.value as DistressType)}
                disabled={isLoading}
                className="w-full bg-white border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-none cursor-pointer"
              >
                <option value="Active MLS Listing">Active MLS Listing</option>
                <option value="Sheriff Foreclosure Auction">Circuit Court / Foreclosure Auction</option>
                <option value="Tax Deed Sale">County Tax Deed Sale</option>
                <option value="Tax Lien Certificate">Tax Lien Certificate</option>
                <option value="Bank-Owned REO">Bank-Owned REO</option>
                <option value="Pre-Foreclosure / Short Sale">Pre-Foreclosure / Short Sale</option>
                <option value="Probate / Estate Distress">Probate / Estate Sale</option>
                <option value="Distressed Value-Add Land">Distressed Value-Add Land</option>
              </select>
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label className="font-bold text-slate-700">Current Use / Condition</label>
              <input
                type="text"
                value={currentUse}
                onChange={(e) => setCurrentUse(e.target.value)}
                placeholder="e.g. Former Coffee Estate, Windward Orchard, Oceanview Condo"
                disabled={isLoading}
                className="w-full bg-white border border-slate-300 rounded px-3 py-2 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#004C97]"
              />
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label className="font-bold text-slate-700">Investor Notes &amp; Target Hawaii Crops / Uses</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Target Hawaii crops (Kona coffee, cacao, vanilla, kalo, ulu), SMA setback check, or ADU/ohana potential..."
                disabled={isLoading}
                className="w-full bg-white border border-slate-300 rounded p-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#004C97]"
              />
            </div>
          </div>

          {isLoading && (
            <div className="p-4 rounded bg-sky-50 border border-sky-200 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-[#003B73] text-xs">
                <Loader2 className="w-4 h-4 animate-spin text-[#004C97]" />
                <span>Evaluating Hawaii TMK Parcel</span>
              </div>
              <p className="text-[#004C97] text-[11px] font-mono">{statusStep}</p>
            </div>
          )}

          {/* Submit Actions */}
          <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2 rounded bg-[#004C97] hover:bg-[#003B73] text-white text-xs font-bold transition flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating Hawaii Dossier...</span>
                </>
              ) : (
                <>
                  <Search className="w-3.5 h-3.5" />
                  <span>Evaluate Hawaii Parcel &amp; Citations</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
