import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  AlertTriangle,
  FileText,
  Dna,
  Scale,
  MapPin,
  ExternalLink,
  CheckCircle2,
  BookmarkCheck,
  Bookmark,
  Printer,
  Search,
  Globe2,
  FlaskConical,
  BookOpen,
  MessageSquare
} from 'lucide-react';
import { LegitimacyValidationReport, InvestmentProperty } from '../types/property';
import { useAuth } from '../context/AuthContext';

interface LegitimacyReportModalProps {
  report: LegitimacyValidationReport;
  property: InvestmentProperty;
  onClose: () => void;
  onOpenAdvisorChat?: (initialQuestion?: string) => void;
}

export const LegitimacyReportModal: React.FC<LegitimacyReportModalProps> = ({
  report,
  property,
  onClose,
  onOpenAdvisorChat
}) => {
  const { user, signIn, saveValidation, getValidation } = useAuth();
  const [activeTab, setActiveTab] = useState<'audit' | 'bioscience' | 'checklist' | 'grounding' | 'memo'>('audit');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [privateNotes, setPrivateNotes] = useState('');

  const existingRecord = getValidation(report.propertyId);

  const handleSaveToVault = async () => {
    if (!user) {
      await signIn();
      return;
    }
    setIsSaving(true);
    try {
      await saveValidation(report, privateNotes);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to save to vault:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const scoreColor =
    report.legitimacyScore >= 90
      ? 'text-emerald-700 bg-emerald-50 border-emerald-300'
      : report.legitimacyScore >= 80
      ? 'text-[#004C97] bg-sky-50 border-sky-300'
      : 'text-rose-700 bg-rose-50 border-rose-300';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="relative w-full max-w-4xl bg-white rounded-md shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header Bar */}
        <div className="px-6 py-4 bg-[#003B73] text-white flex flex-wrap items-center justify-between gap-4 border-b border-[#002850]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/15 rounded border border-white/20">
              <ShieldCheck className="w-6 h-6 text-sky-200" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-sky-200">
                <span className="uppercase tracking-wider">Private Hawaii Due Diligence Audit</span>
                <span>·</span>
                <span className="text-white font-bold">{report.verdict.replace(/_/g, ' ')}</span>
              </div>
              <h2 className="text-lg font-extrabold text-white tracking-tight mt-0.5 truncate max-w-lg">
                {property.title}
              </h2>
              <p className="text-xs text-sky-100/90 flex flex-wrap items-center gap-2 mt-0.5 font-mono">
                <span>TMK {property.tmkNumber || property.parcelIdAPN}</span>
                <span>·</span>
                <span>{property.island}, {property.county}, HI</span>
                <span>·</span>
                <span>Audited {new Date(report.verifiedAt).toLocaleDateString()}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSaveToVault}
              disabled={isSaving}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded text-xs font-bold transition cursor-pointer ${
                existingRecord || saveSuccess
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white text-[#003B73] hover:bg-sky-50'
              }`}
            >
              {existingRecord || saveSuccess ? (
                <>
                  <BookmarkCheck className="w-4 h-4" />
                  <span>Saved in Vault</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-4 h-4 text-[#004C97]" />
                  <span>{user ? 'Save to Vault' : 'Sign In to Save'}</span>
                </>
              )}
            </button>
            <button
              onClick={onClose}
              aria-label="Close report"
              className="p-2 rounded bg-white/10 hover:bg-white/20 text-white border border-white/20 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Score & Verdict Highlight Banner */}
        <div className="px-6 py-4 bg-[#F4F6F9] border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={`flex flex-col items-center justify-center px-4 py-2 rounded border font-extrabold text-2xl font-mono tabular-nums ${scoreColor}`}>
              <span>{report.legitimacyScore}</span>
              <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-slate-500">Score / 100</span>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Hawaii Legitimacy Audit Verdict</p>
              <p className="text-sm text-slate-900 font-semibold max-w-xl mt-0.5">
                {report.summaryVerdictText}
              </p>
            </div>
          </div>

          {onOpenAdvisorChat && (
            <button
              onClick={() => onOpenAdvisorChat(`Explain the Bureau of Conveyances title and soil findings for ${property.title}`)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#004C97] hover:bg-[#003B73] text-white text-xs font-bold transition cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Consult Hawaii Advisor</span>
            </button>
          )}
        </div>

        {/* Tab Navigation */}
        <div className="px-6 border-b border-slate-200 bg-white flex space-x-2 overflow-x-auto text-xs font-bold">
          <button
            onClick={() => setActiveTab('audit')}
            className={`py-3 px-3 border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'audit'
                ? 'border-[#004C97] text-[#003B73]'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Scale className="w-4 h-4" />
            <span>Title &amp; Foreclosure Audit</span>
          </button>
          <button
            onClick={() => setActiveTab('bioscience')}
            className={`py-3 px-3 border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'bioscience'
                ? 'border-[#004C97] text-[#003B73]'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Dna className="w-4 h-4" />
            <span>Volcanic Soil Chemistry</span>
          </button>
          <button
            onClick={() => setActiveTab('checklist')}
            className={`py-3 px-3 border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'checklist'
                ? 'border-[#004C97] text-[#003B73]'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>5-Point Check Matrix ({report.checks.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('grounding')}
            className={`py-3 px-3 border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'grounding'
                ? 'border-[#004C97] text-[#003B73]'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Globe2 className="w-4 h-4" />
            <span>Grounded Hawaii Records ({report.searchGroundingSources.length + report.mapsGroundingSources.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('memo')}
            className={`py-3 px-3 border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'memo'
                ? 'border-[#004C97] text-[#003B73]'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Underwriter Memo</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 bg-[#F4F6F9] space-y-5">
          {activeTab === 'audit' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-white rounded border border-slate-200">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Hawaii Docket Status</span>
                  <p className="text-base font-extrabold text-slate-900 mt-1 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>{report.titleAudit.countyDocketStatus}</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Verified with {property.county} Real Property Tax &amp; Bureau of Conveyances.</p>
                </div>

                <div className="p-4 bg-white rounded border border-slate-200">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Senior Surviving Liens</span>
                  <p className="text-base font-extrabold text-slate-900 font-mono tabular-nums mt-1">
                    {report.titleAudit.survivingSeniorLiensCount} Lien(s) (${report.titleAudit.netSurvivingDebt.toLocaleString()})
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Included in clearing basis calculation.</p>
                </div>

                <div className="p-4 bg-white rounded border border-slate-200">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Extinguished Junior Debt</span>
                  <p className="text-base font-extrabold text-emerald-700 font-mono tabular-nums mt-1">
                    {report.titleAudit.wipedJuniorLiensCount} Mortgage(s) Wiped
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Extinguished upon Circuit Court commissioner confirmation.</p>
                </div>
              </div>

              <div className="p-5 bg-white rounded border border-slate-200 space-y-3">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Scale className="w-4 h-4 text-[#004C97]" />
                  <span>Hawaii Title &amp; Survival-Lien Breakdown</span>
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {report.titleAudit.summary}
                </p>

                <div className="overflow-x-auto mt-2">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-100 text-slate-600 uppercase font-bold text-[10px]">
                      <tr>
                        <th className="p-2.5">Lien Type</th>
                        <th className="p-2.5">Claimant</th>
                        <th className="p-2.5">Amount</th>
                        <th className="p-2.5">Priority</th>
                        <th className="p-2.5">Legal Outcome</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {property.liens.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-3 text-slate-500 text-center">
                            Clean Fee Simple / MLS title profile with no delinquent liens reported.
                          </td>
                        </tr>
                      ) : (
                        property.liens.map((lien, i) => (
                          <tr key={i} className="hover:bg-slate-50">
                            <td className="p-2.5 font-bold text-slate-900">{lien.lienType}</td>
                            <td className="p-2.5 text-slate-600">{lien.claimant}</td>
                            <td className="p-2.5 font-mono font-semibold text-slate-900 tabular-nums">${lien.amount.toLocaleString()}</td>
                            <td className="p-2.5 text-slate-700 font-semibold">{lien.priority}</td>
                            <td className="p-2.5">
                              <span className={`font-bold text-[11px] ${
                                lien.status === 'Survives Foreclosure' || lien.status === 'Must Be Cleared'
                                  ? 'text-amber-800'
                                  : 'text-emerald-700'
                              }`}>
                                {lien.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="p-4 bg-sky-50 rounded border border-sky-200 text-xs text-slate-800 space-y-1">
                <span className="font-bold uppercase tracking-wider text-[10px] text-[#004C97]">Underwriting Recommendation</span>
                <p className="font-bold text-sm text-[#003B73]">{report.recommendation}</p>
                <p className="text-slate-700 tabular-nums">
                  Target acquisition at or below ${Math.round(property.financials.askingOrOpeningBid * 1.08).toLocaleString()} preserves a {property.financials.equitySpreadDiscount}% equity spread relative to estimated ARV of ${property.financials.estimatedARV.toLocaleString()}.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'bioscience' && (
            <div className="space-y-5">
              <div className="p-4 bg-white rounded border border-slate-200 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <FlaskConical className="w-4 h-4 text-[#004C97]" />
                    <span>Hawaii Volcanic Soil &amp; Nutrient Chemistry Audit</span>
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Cross-referenced with USDA NRCS Hawaii soil survey, PubChem compounds, and peer-reviewed agronomy literature.
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold uppercase text-slate-500">CEC Rating</span>
                  <p className="text-xl font-extrabold font-mono text-[#003B73] tabular-nums">
                    {report.bioscienceSoilAudit.cationExchangeCapacity} <span className="text-xs font-sans font-semibold text-slate-500">meq/100g</span>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-white rounded border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Nitrogen Bioavailability</span>
                  <p className="text-sm font-bold text-slate-900 mt-1">{report.bioscienceSoilAudit.npkBioavailability.nitrogenLevel}</p>
                </div>
                <div className="p-4 bg-white rounded border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Phosphorus (Bray-P1)</span>
                  <p className="text-sm font-bold text-slate-900 mt-1">{report.bioscienceSoilAudit.npkBioavailability.phosphorusLevel}</p>
                </div>
                <div className="p-4 bg-white rounded border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Exchangeable Potassium</span>
                  <p className="text-sm font-bold text-slate-900 mt-1">{report.bioscienceSoilAudit.npkBioavailability.potassiumLevel}</p>
                </div>
              </div>

              <div className="p-4 bg-white rounded border border-slate-200 space-y-3">
                <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Trace Micronutrients (ppm)</h5>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
                  <div className="p-2.5 bg-[#F4F6F9] rounded border border-slate-200">
                    <span className="text-slate-500 font-sans">Iron (Fe):</span>
                    <span className="font-bold text-slate-900 ml-1.5">{report.bioscienceSoilAudit.micronutrients.ironPpm} ppm</span>
                  </div>
                  <div className="p-2.5 bg-[#F4F6F9] rounded border border-slate-200">
                    <span className="text-slate-500 font-sans">Zinc (Zn):</span>
                    <span className="font-bold text-slate-900 ml-1.5">{report.bioscienceSoilAudit.micronutrients.zincPpm} ppm</span>
                  </div>
                  <div className="p-2.5 bg-[#F4F6F9] rounded border border-slate-200">
                    <span className="text-slate-500 font-sans">Manganese (Mn):</span>
                    <span className="font-bold text-slate-900 ml-1.5">{report.bioscienceSoilAudit.micronutrients.manganesePpm} ppm</span>
                  </div>
                  <div className="p-2.5 bg-[#F4F6F9] rounded border border-slate-200">
                    <span className="text-slate-500 font-sans">Boron (B):</span>
                    <span className="font-bold text-slate-900 ml-1.5">{report.bioscienceSoilAudit.micronutrients.boronPpm} ppm</span>
                  </div>
                </div>
              </div>

              <div className="p-5 bg-white rounded border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h5 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <FlaskConical className="w-3.5 h-3.5 text-[#004C97]" />
                    <span>PubChem Nutrient Compounds</span>
                  </h5>
                  <span className="text-[10px] text-slate-400">NIH National Library of Medicine</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {report.bioscienceSoilAudit.pubChemCompounds.map((comp, idx) => (
                    <div key={idx} className="p-3 bg-[#F4F6F9] rounded border border-slate-200 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">{comp.name}</span>
                        <a
                          href={`https://pubchem.ncbi.nlm.nih.gov/compound/${comp.cid}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[10px] text-[#004C97] hover:underline font-bold flex items-center gap-1"
                        >
                          <span>CID {comp.cid}</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </div>
                      <p className="text-[11px] font-mono text-slate-500">{comp.formula}</p>
                      <p className="text-slate-600 text-[11px] leading-relaxed">{comp.agronomicRole}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 bg-white rounded border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h5 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-[#004C97]" />
                    <span>Peer-Reviewed Agronomy Citations (PubMed)</span>
                  </h5>
                  <span className="text-[10px] text-slate-400">NCBI Entrez Literature</span>
                </div>
                <div className="space-y-2.5">
                  {report.bioscienceSoilAudit.pubMedCitations.map((cit, idx) => (
                    <div key={idx} className="p-3 bg-[#F4F6F9] rounded border border-slate-200 text-xs space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-bold text-slate-900 leading-snug">{cit.title}</span>
                        <a
                          href={`https://pubmed.ncbi.nlm.nih.gov/${cit.pmid}/`}
                          target="_blank"
                          rel="noreferrer"
                          className="shrink-0 text-[10px] font-bold text-[#004C97] hover:underline flex items-center gap-0.5"
                        >
                          <span>PMID {cit.pmid}</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </div>
                      <p className="text-[10px] text-slate-500">{cit.journal} ({cit.year})</p>
                      <p className="text-slate-600 text-[11px] leading-relaxed">{cit.finding}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'checklist' && (
            <div className="space-y-3">
              {report.checks.map((chk, i) => (
                <div
                  key={i}
                  className={`p-4 rounded border text-xs space-y-1.5 ${
                    chk.status === 'PASSED'
                      ? 'bg-white border-slate-200'
                      : chk.status === 'WARNING'
                      ? 'bg-amber-50/50 border-amber-200'
                      : 'bg-rose-50/50 border-rose-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {chk.status === 'PASSED' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                      )}
                      <span className="font-bold text-slate-900">{chk.item}</span>
                    </div>
                    <span className={`font-bold text-[10px] uppercase tracking-wider ${
                      chk.status === 'PASSED' ? 'text-emerald-700' : 'text-amber-700'
                    }`}>
                      {chk.status}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold uppercase text-slate-400">{chk.category}</span>
                  <p className="text-slate-600 leading-relaxed">{chk.detail}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'grounding' && (
            <div className="space-y-5">
              <div className="p-5 bg-white rounded border border-slate-200 space-y-3">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Search className="w-4 h-4 text-[#004C97]" />
                  <span>Hawaii Public Records &amp; Foreclosure Citations</span>
                </h4>
                <div className="space-y-2">
                  {report.searchGroundingSources.map((src, i) => (
                    <a
                      key={i}
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between p-3 rounded bg-[#F4F6F9] hover:bg-sky-50 border border-slate-200 text-xs transition group"
                    >
                      <span className="font-semibold text-slate-800 group-hover:text-[#004C97] line-clamp-1">{src.title}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#004C97] shrink-0 ml-2" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="p-5 bg-white rounded border border-slate-200 space-y-3">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#004C97]" />
                  <span>Verified Hawaii County &amp; USDA Offices</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {report.mapsGroundingSources.map((mapSrc, i) => (
                    <a
                      key={i}
                      href={mapSrc.uri}
                      target="_blank"
                      rel="noreferrer"
                      className="p-3 rounded bg-[#F4F6F9] hover:bg-sky-50 border border-slate-200 text-xs transition group space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 group-hover:text-[#004C97]">{mapSrc.title}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#004C97] shrink-0" />
                      </div>
                      {mapSrc.address && <p className="text-[11px] text-slate-500">{mapSrc.address}</p>}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'memo' && (
            <div className="space-y-4">
              <div className="p-5 bg-white rounded border border-slate-200 text-xs leading-relaxed text-slate-800 whitespace-pre-line font-mono">
                {report.detailedMemo}
              </div>

              <div className="p-4 bg-white rounded border border-slate-200 space-y-2">
                <label className="text-xs font-bold text-slate-700">Private Investor Notes (Saved to Firebase Vault)</label>
                <textarea
                  value={privateNotes}
                  onChange={(e) => setPrivateNotes(e.target.value)}
                  placeholder="Enter escrow contingencies, title binder comments, or commissioner bid ceiling..."
                  rows={3}
                  className="w-full p-2.5 text-xs rounded border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#004C97]"
                />
                <button
                  onClick={handleSaveToVault}
                  disabled={isSaving}
                  className="px-4 py-2 bg-[#004C97] hover:bg-[#003B73] text-white rounded text-xs font-bold transition cursor-pointer"
                >
                  {isSaving ? 'Saving...' : saveSuccess ? 'Saved to Private Vault' : 'Save Notes to Vault'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-3.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Private audit records encrypted in Firebase Firestore.</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Audit</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded bg-[#003B73] hover:bg-[#002850] text-white font-bold transition cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
