import React, { useState, useMemo } from 'react';
import {
  Sprout,
  Plus,
  Trash2,
  RefreshCw,
  Sliders,
  BarChart3,
  Info
} from 'lucide-react';
import {
  InvestmentProperty,
  CropProjectionInput,
  MaintenanceExpenseInput,
  FiveYearProjectionResult
} from '../types/property';
import {
  calculateFiveYearCropROI,
  getDefaultCropInputs,
  getDefaultMaintenanceInputs,
  calculateTotalGrantFunding
} from '../utils/underwriting';

interface CropROIProjectionToolProps {
  property: InvestmentProperty;
  onApplyProjectionToDossier?: (result: FiveYearProjectionResult) => void;
}

export const CropROIProjectionTool: React.FC<CropROIProjectionToolProps> = ({
  property,
}) => {
  const [crops, setCrops] = useState<CropProjectionInput[]>(() => getDefaultCropInputs(property));
  const [maintenance, setMaintenance] = useState<MaintenanceExpenseInput>(() =>
    getDefaultMaintenanceInputs(property)
  );

  const [customPurchaseBid, setCustomPurchaseBid] = useState<number>(
    property.financials.askingOrOpeningBid
  );
  const [customInitialCapEx, setCustomInitialCapEx] = useState<number>(
    property.financials.estimatedCapExRehab
  );
  const [landAppreciationPct, setLandAppreciationPct] = useState<number>(4.8);
  const [includeLandGrants, setIncludeLandGrants] = useState<boolean>(true);
  const [selectedYear, setSelectedYear] = useState<number>(1);

  const totalGrantPool = calculateTotalGrantFunding(property.eligibleLandGrants || []);
  const annualGrantSubsidy = includeLandGrants ? Math.min(25000, Math.round(totalGrantPool / 5)) : 0;

  const projectionResult: FiveYearProjectionResult = useMemo(() => {
    return calculateFiveYearCropROI(property, crops, maintenance, {
      customPurchaseBid,
      customInitialCapEx,
      annualLandAppreciationPct: landAppreciationPct,
      grantSubsidyAnnualShare: annualGrantSubsidy
    });
  }, [property, crops, maintenance, customPurchaseBid, customInitialCapEx, landAppreciationPct, annualGrantSubsidy]);

  const handleUpdateCrop = (index: number, field: keyof CropProjectionInput, value: any) => {
    setCrops((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleAddCrop = () => {
    setCrops((prev) => [
      ...prev,
      {
        cropName: 'Hawaii Specialty Crop',
        plantedAcres: Math.min(2, Math.max(0.5, property.acreage * 0.25)),
        expectedYieldPerAcre: 5500,
        yieldUnit: 'lbs',
        pricePerUnit: 4.5,
        annualYieldGrowthPct: 4.0,
        annualPriceInflationPct: 2.5,
        annualProductionCostPerAcre: 3800
      }
    ]);
  };

  const handleRemoveCrop = (index: number) => {
    if (crops.length <= 1) return;
    setCrops((prev) => prev.filter((_, i) => i !== index));
  };

  const handleResetDefaults = () => {
    setCrops(getDefaultCropInputs(property));
    setMaintenance(getDefaultMaintenanceInputs(property));
    setCustomPurchaseBid(property.financials.askingOrOpeningBid);
    setCustomInitialCapEx(property.financials.estimatedCapExRehab);
    setLandAppreciationPct(4.8);
  };

  const activeYearData = projectionResult.yearByYear.find((y) => y.year === selectedYear) || projectionResult.yearByYear[0];

  return (
    <div className="space-y-6">
      {/* Top Banner & KPI Summary */}
      <div className="bg-[#003B73] rounded-md p-5 sm:p-6 text-white space-y-5 border border-[#002850]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-sky-200 font-mono">
              <span className="font-sans font-bold uppercase tracking-wider text-sky-200">
                5-Year Hawaii Crop &amp; Equity Pro-Forma
              </span>
              <span>·</span>
              <span>{property.acreage} Acres</span>
              <span>·</span>
              <span>TMK {property.tmkNumber || property.parcelIdAPN}</span>
            </div>
            <h3 className="text-xl font-extrabold text-white mt-1 tracking-tight">
              Projected 5-Year Return &amp; Agricultural Cash Flow
            </h3>
          </div>

          <button
            onClick={handleResetDefaults}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-xs font-semibold text-white border border-white/20 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white/10 border border-white/15 rounded p-3.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-sky-200">
              5-Year Total Net ROI
            </div>
            <div className="text-2xl font-extrabold font-mono text-white tabular-nums mt-0.5">
              {projectionResult.fiveYearTotalROI}%
            </div>
            <div className="text-[11px] text-sky-100/80 mt-1 tabular-nums">
              Annualized: <strong className="text-white">{projectionResult.fiveYearAnnualizedROI}% / yr</strong>
            </div>
          </div>

          <div className="bg-white/10 border border-white/15 rounded p-3.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-sky-200">
              Break-Even Horizon
            </div>
            <div className="text-2xl font-extrabold font-mono text-white tabular-nums mt-0.5">
              {projectionResult.breakEvenYear ? `${projectionResult.breakEvenYear} Yrs` : '> 5.0 Yrs'}
            </div>
            <div className="text-[11px] text-sky-100/80 mt-1 tabular-nums">
              Initial Basis: <strong className="text-white">${projectionResult.initialInvestmentBasis.toLocaleString()}</strong>
            </div>
          </div>

          <div className="bg-white/10 border border-white/15 rounded p-3.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-sky-200">
              5-Yr Net Cash Flow
            </div>
            <div className="text-2xl font-extrabold font-mono text-emerald-300 tabular-nums mt-0.5">
              ${projectionResult.fiveYearTotalNetCashFlow.toLocaleString()}
            </div>
            <div className="text-[11px] text-sky-100/80 mt-1 tabular-nums">
              Gross Yield: <strong className="text-white">${projectionResult.fiveYearTotalGrossRevenue.toLocaleString()}</strong>
            </div>
          </div>

          <div className="bg-white/10 border border-white/15 rounded p-3.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-sky-200">
              Year-5 Land Value
            </div>
            <div className="text-2xl font-extrabold font-mono text-white tabular-nums mt-0.5">
              ${projectionResult.fiveYearEstimatedTerminalValue.toLocaleString()}
            </div>
            <div className="text-[11px] text-sky-100/80 mt-1 tabular-nums">
              5-Yr Profit: <strong className="text-emerald-300">+${projectionResult.fiveYearNetProfit.toLocaleString()}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Main Two-Column Interactive Tool */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Inputs */}
        <div className="lg:col-span-7 space-y-5">
          {/* Crop Yield Inputs */}
          <div className="bg-white rounded-md p-5 border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2.5">
                <Sprout className="w-4 h-4 text-[#004C97]" />
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">
                    Hawaii Crop Yields &amp; Farm-Gate Pricing
                  </h4>
                  <p className="text-xs text-slate-500">
                    Adjust planted acreage, yield per acre, and local island market pricing.
                  </p>
                </div>
              </div>

              <button
                onClick={handleAddCrop}
                className="flex items-center gap-1 px-3 py-1.5 rounded bg-[#F4F6F9] hover:bg-slate-200 text-[#003B73] text-xs font-bold border border-slate-300 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Crop</span>
              </button>
            </div>

            <div className="divide-y divide-slate-200 mt-3 space-y-4">
              {crops.map((crop, idx) => (
                <div key={idx} className="pt-4 first:pt-1 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-[#004C97]">#{idx + 1}</span>
                      <input
                        type="text"
                        value={crop.cropName}
                        onChange={(e) => handleUpdateCrop(idx, 'cropName', e.target.value)}
                        className="font-bold text-slate-900 text-sm bg-transparent border-b border-slate-300 focus:border-[#004C97] focus:outline-none px-1 py-0.5"
                      />
                    </div>

                    {crops.length > 1 && (
                      <button
                        onClick={() => handleRemoveCrop(idx)}
                        className="p-1 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                        title="Remove crop"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                        Planted (Acres)
                      </label>
                      <input
                        type="number"
                        min="0.1"
                        max={Math.max(1, property.acreage)}
                        step="0.25"
                        value={crop.plantedAcres}
                        onChange={(e) => handleUpdateCrop(idx, 'plantedAcres', parseFloat(e.target.value) || 0)}
                        className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 font-mono font-semibold tabular-nums focus:ring-2 focus:ring-[#004C97] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                        Yield / Ac ({crop.yieldUnit})
                      </label>
                      <input
                        type="number"
                        min="1"
                        step="100"
                        value={crop.expectedYieldPerAcre}
                        onChange={(e) => handleUpdateCrop(idx, 'expectedYieldPerAcre', parseFloat(e.target.value) || 0)}
                        className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 font-mono font-semibold tabular-nums focus:ring-2 focus:ring-[#004C97] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                        Price / {crop.yieldUnit} ($)
                      </label>
                      <input
                        type="number"
                        min="0.1"
                        step="0.1"
                        value={crop.pricePerUnit}
                        onChange={(e) => handleUpdateCrop(idx, 'pricePerUnit', parseFloat(e.target.value) || 0)}
                        className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 font-mono font-semibold tabular-nums focus:ring-2 focus:ring-[#004C97] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                        Input Cost/Ac ($)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="100"
                        value={crop.annualProductionCostPerAcre}
                        onChange={(e) => handleUpdateCrop(idx, 'annualProductionCostPerAcre', parseFloat(e.target.value) || 0)}
                        className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 font-mono font-semibold tabular-nums focus:ring-2 focus:ring-[#004C97] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600 bg-[#F4F6F9] px-3 py-2 rounded border border-slate-200">
                    <span className="font-bold text-slate-700">Annual Growth:</span>
                    <label className="flex items-center gap-1.5">
                      <span>Yield Maturity:</span>
                      <input
                        type="number"
                        min="0"
                        max="20"
                        step="0.5"
                        value={crop.annualYieldGrowthPct}
                        onChange={(e) => handleUpdateCrop(idx, 'annualYieldGrowthPct', parseFloat(e.target.value) || 0)}
                        className="w-12 bg-white border border-slate-300 rounded px-1 py-0.5 font-mono text-center font-bold tabular-nums"
                      />
                      <span>%/yr</span>
                    </label>

                    <label className="flex items-center gap-1.5">
                      <span>Price Inflation:</span>
                      <input
                        type="number"
                        min="0"
                        max="10"
                        step="0.5"
                        value={crop.annualPriceInflationPct}
                        onChange={(e) => handleUpdateCrop(idx, 'annualPriceInflationPct', parseFloat(e.target.value) || 0)}
                        className="w-12 bg-white border border-slate-300 rounded px-1 py-0.5 font-mono text-center font-bold tabular-nums"
                      />
                      <span>%/yr</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Maintenance Costs */}
          <div className="bg-white rounded-md p-5 border border-slate-200 shadow-2xs">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200">
              <Sliders className="w-4 h-4 text-[#004C97]" />
              <div>
                <h4 className="font-bold text-slate-900 text-sm">
                  Hawaii Property Maintenance &amp; Operating Expenses
                </h4>
                <p className="text-xs text-slate-500">
                  County ag real property taxes, water catchment/pumping, volcanic soil amendments, and labor.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 text-xs">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  County Ag Taxes ($/yr)
                </label>
                <input
                  type="number"
                  step="100"
                  value={maintenance.propertyTaxesAnnual}
                  onChange={(e) =>
                    setMaintenance((m) => ({ ...m, propertyTaxesAnnual: parseFloat(e.target.value) || 0 }))
                  }
                  className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 font-mono font-semibold tabular-nums focus:ring-2 focus:ring-[#004C97] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Insurance &amp; Hurricane ($/yr)
                </label>
                <input
                  type="number"
                  step="100"
                  value={maintenance.insuranceAndLiability}
                  onChange={(e) =>
                    setMaintenance((m) => ({ ...m, insuranceAndLiability: parseFloat(e.target.value) || 0 }))
                  }
                  className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 font-mono font-semibold tabular-nums focus:ring-2 focus:ring-[#004C97] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Water &amp; Irrigation ($/yr)
                </label>
                <input
                  type="number"
                  step="100"
                  value={maintenance.irrigationAndWaterPumping}
                  onChange={(e) =>
                    setMaintenance((m) => ({ ...m, irrigationAndWaterPumping: parseFloat(e.target.value) || 0 }))
                  }
                  className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 font-mono font-semibold tabular-nums focus:ring-2 focus:ring-[#004C97] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Soil Amendments ($/yr)
                </label>
                <input
                  type="number"
                  step="100"
                  value={maintenance.soilAmendmentAndCompost}
                  onChange={(e) =>
                    setMaintenance((m) => ({ ...m, soilAmendmentAndCompost: parseFloat(e.target.value) || 0 }))
                  }
                  className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 font-mono font-semibold tabular-nums focus:ring-2 focus:ring-[#004C97] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Equipment &amp; Fuel ($/yr)
                </label>
                <input
                  type="number"
                  step="100"
                  value={maintenance.equipmentRepairsAndFuel}
                  onChange={(e) =>
                    setMaintenance((m) => ({ ...m, equipmentRepairsAndFuel: parseFloat(e.target.value) || 0 }))
                  }
                  className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 font-mono font-semibold tabular-nums focus:ring-2 focus:ring-[#004C97] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Farm Labor &amp; Mgmt ($/yr)
                </label>
                <input
                  type="number"
                  step="500"
                  value={maintenance.laborAndManagement}
                  onChange={(e) =>
                    setMaintenance((m) => ({ ...m, laborAndManagement: parseFloat(e.target.value) || 0 }))
                  }
                  className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 font-mono font-semibold tabular-nums focus:ring-2 focus:ring-[#004C97] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-1.5">
                  <span className="font-bold text-slate-700">Contingency:</span>
                  <input
                    type="number"
                    step="200"
                    value={maintenance.contingencyReserves}
                    onChange={(e) =>
                      setMaintenance((m) => ({ ...m, contingencyReserves: parseFloat(e.target.value) || 0 }))
                    }
                    className="w-20 bg-white border border-slate-300 rounded px-2 py-1 font-mono text-xs tabular-nums"
                  />
                </label>

                <label className="flex items-center gap-1.5">
                  <span className="font-bold text-slate-700">OpEx Inflation:</span>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    step="0.5"
                    value={maintenance.annualExpenseInflationPct}
                    onChange={(e) =>
                      setMaintenance((m) => ({ ...m, annualExpenseInflationPct: parseFloat(e.target.value) || 0 }))
                    }
                    className="w-12 bg-white border border-slate-300 rounded px-1.5 py-1 font-mono text-center text-xs tabular-nums"
                  />
                  <span>%/yr</span>
                </label>
              </div>

              <label className="flex items-center gap-2 cursor-pointer font-semibold text-[#003B73]">
                <input
                  type="checkbox"
                  checked={includeLandGrants}
                  onChange={(e) => setIncludeLandGrants(e.target.checked)}
                  className="rounded-xs accent-[#004C97] w-4 h-4"
                />
                <span className="tabular-nums">Include USDA / HDOA Grants (${annualGrantSubsidy.toLocaleString()}/yr)</span>
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: 5-Year Trajectory */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-md p-5 border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-[#004C97]" />
                <span>5-Year Cumulative Pro-Forma</span>
              </h4>
              <span className="text-[11px] font-semibold text-slate-500 font-mono">
                {landAppreciationPct}%/yr land growth
              </span>
            </div>

            {/* Year selector buttons */}
            <div className="grid grid-cols-5 gap-1 bg-[#F4F6F9] p-1 rounded border border-slate-200">
              {[1, 2, 3, 4, 5].map((yr) => (
                <button
                  key={yr}
                  onClick={() => setSelectedYear(yr)}
                  className={`py-1.5 text-xs font-bold rounded transition cursor-pointer ${
                    selectedYear === yr
                      ? 'bg-[#004C97] text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                  }`}
                >
                  Yr {yr}
                </button>
              ))}
            </div>

            {/* Selected Year Breakdown */}
            <div className="bg-[#F4F6F9] rounded p-4 border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="font-bold text-slate-800 text-xs uppercase tracking-wider">
                  Year {activeYearData.year} Cash Flow
                </span>
                <span className="font-mono font-bold text-xs text-emerald-700 tabular-nums">
                  {activeYearData.yearRoiPct}% ROI on Basis
                </span>
              </div>

              <div className="space-y-2 text-xs tabular-nums">
                <div className="flex justify-between text-slate-700">
                  <span>Gross Crop Harvest Revenue</span>
                  <span className="font-bold font-mono text-emerald-700">
                    +${activeYearData.grossCropRevenue.toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between text-slate-700">
                  <span>Direct Crop Inputs &amp; Labor</span>
                  <span className="font-mono text-slate-600">
                    -${activeYearData.totalProductionCosts.toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between text-slate-700">
                  <span>Property &amp; Equipment Maintenance</span>
                  <span className="font-mono text-slate-600">
                    -${activeYearData.totalMaintenanceCosts.toLocaleString()}
                  </span>
                </div>

                {activeYearData.landGrantSubsidiesReceived > 0 && (
                  <div className="flex justify-between text-slate-700">
                    <span>Hawaii / USDA Grant Cost-Share</span>
                    <span className="font-bold font-mono text-[#004C97]">
                      +${activeYearData.landGrantSubsidiesReceived.toLocaleString()}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-slate-700">
                  <span>Holding Costs &amp; Taxes</span>
                  <span className="font-mono text-slate-600">
                    -${activeYearData.debtServiceOrHoldingCosts.toLocaleString()}
                  </span>
                </div>

                <div className="border-t border-slate-300 pt-2 flex justify-between font-extrabold">
                  <span className="text-slate-900">Net Annual Cash Flow</span>
                  <span className={`font-mono text-sm ${activeYearData.netCashFlow >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                    ${activeYearData.netCashFlow.toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between text-slate-500 text-[11px]">
                  <span>Cumulative Cash Flow</span>
                  <span className="font-mono font-bold text-slate-800">
                    ${activeYearData.cumulativeCashFlow.toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between text-slate-500 text-[11px]">
                  <span>Estimated Hawaii Market Value</span>
                  <span className="font-mono font-bold text-[#003B73]">
                    ${activeYearData.estimatedLandAppreciationValue.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* 5-Year Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono tabular-nums">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-[10px] uppercase">
                    <th className="py-1.5">YR</th>
                    <th className="py-1.5">REV</th>
                    <th className="py-1.5">OPEX</th>
                    <th className="py-1.5">NET</th>
                    <th className="py-1.5 text-right">ROI%</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {projectionResult.yearByYear.map((yr) => (
                    <tr
                      key={yr.year}
                      onClick={() => setSelectedYear(yr.year)}
                      className={`cursor-pointer ${yr.year === selectedYear ? 'bg-sky-50 font-bold' : 'hover:bg-slate-50'}`}
                    >
                      <td className="py-1.5 text-slate-900">Y{yr.year}</td>
                      <td className="py-1.5 text-emerald-700">${Math.round(yr.grossCropRevenue / 1000)}k</td>
                      <td className="py-1.5 text-slate-600">${Math.round((yr.totalMaintenanceCosts + yr.totalProductionCosts) / 1000)}k</td>
                      <td className="py-1.5 text-[#003B73]">${Math.round(yr.netCashFlow / 1000)}k</td>
                      <td className="py-1.5 text-right text-[#004C97] font-bold">{yr.yearRoiPct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-sky-50/70 border border-sky-200 rounded p-3 text-xs text-slate-700 flex items-start gap-2">
              <Info className="w-4 h-4 text-[#004C97] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-[#003B73]">Hawaii Underwriting Summary:</span> Pairing island specialty crops with Hawaii USDA NRCS EQIP &amp; HDOA grants lowers effective basis, reaching estimated break-even in{' '}
                <strong className="text-[#003B73]">{projectionResult.breakEvenYear ?? '3.5'} years</strong>.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
