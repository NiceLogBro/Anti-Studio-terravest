import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  Bookmark,
  Trash2,
  ExternalLink,
  Lock,
  LogIn,
  CheckCircle2,
  FolderLock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { InvestmentProperty } from '../types/property';

interface PrivateVaultDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  properties: InvestmentProperty[];
  onOpenReport: (property: InvestmentProperty) => void;
  onSelectProperty: (property: InvestmentProperty) => void;
}

export const PrivateVaultDrawer: React.FC<PrivateVaultDrawerProps> = ({
  isOpen,
  onClose,
  properties,
  onOpenReport,
  onSelectProperty
}) => {
  const { user, signIn, logOut, validations, savedProperties, removeValidation, toggleSave } = useAuth();
  const [activeTab, setActiveTab] = useState<'validations' | 'watchlist'>('validations');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[460px] bg-white shadow-2xl border-l border-slate-200 flex flex-col">
      {/* Header */}
      <div className="p-4 bg-[#003B73] text-white flex items-center justify-between border-b border-[#002850]">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-white/15 rounded border border-white/20">
            <FolderLock className="w-5 h-5 text-sky-200" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-white">TerraYeild Private Vault</h3>
            <p className="text-[11px] text-sky-100/90">
              {user ? user.email : 'Private Hawaii due diligence & watchlist'}
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          aria-label="Close vault"
          className="p-1.5 rounded bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Auth Banner */}
      {!user ? (
        <div className="p-6 bg-[#F4F6F9] text-center space-y-3.5 border-b border-slate-200">
          <div className="w-11 h-11 mx-auto rounded bg-[#003B73] flex items-center justify-center text-white">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">Sign In to Sync Your Hawaii Vault</h4>
            <p className="text-xs text-slate-600 mt-1 max-w-xs mx-auto">
              Save TMK legitimacy audits, Bureau of Conveyances notes, and your Hawaii MLS watchlist privately across sessions.
            </p>
          </div>
          <button
            onClick={signIn}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#004C97] hover:bg-[#003B73] text-white font-bold text-xs rounded transition cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign in with Google</span>
          </button>
        </div>
      ) : (
        <div className="px-4 py-3 bg-emerald-50 border-b border-emerald-200 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-emerald-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold">Synced with private account</span>
          </div>
          <button
            onClick={logOut}
            className="text-xs text-slate-600 hover:text-slate-900 underline font-medium cursor-pointer"
          >
            Sign out
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="px-4 border-b border-slate-200 bg-white flex space-x-2 text-xs font-bold">
        <button
          onClick={() => setActiveTab('validations')}
          className={`py-3 px-3 border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'validations'
              ? 'border-[#004C97] text-[#003B73]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Validated Audits ({validations.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('watchlist')}
          className={`py-3 px-3 border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'watchlist'
              ? 'border-[#004C97] text-[#003B73]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          <span>Saved MLS ({savedProperties.length})</span>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F4F6F9]">
        {activeTab === 'validations' && (
          <>
            {validations.length === 0 ? (
              <div className="p-8 text-center space-y-2 text-slate-400">
                <ShieldCheck className="w-9 h-9 mx-auto text-slate-300" />
                <p className="text-xs font-bold text-slate-600">No Validated Hawaii Parcels Yet</p>
                <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                  Click Verify on any Hawaii listing to run Bureau of Conveyances title and soil due diligence.
                </p>
              </div>
            ) : (
              validations.map((v) => {
                const matchedProp = properties.find((p) => p.id === v.propertyId);
                return (
                  <div
                    key={v.id}
                    className="p-3.5 bg-white rounded border border-slate-200 space-y-2 hover:border-[#004C97] transition"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 text-[11px]">
                          <span className="font-mono font-bold text-emerald-700">
                            Score {v.legitimacyScore}/100
                          </span>
                          <span className="text-slate-300">·</span>
                          <span className="text-slate-500">
                            {new Date(v.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-slate-900 mt-1 line-clamp-1">
                          {v.propertyTitle}
                        </h4>
                      </div>

                      <button
                        onClick={() => removeValidation(v.id)}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                        title="Remove from vault"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {v.notes && (
                      <p className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded border border-slate-100 line-clamp-2">
                        {v.notes}
                      </p>
                    )}

                    {matchedProp && (
                      <button
                        onClick={() => {
                          onSelectProperty(matchedProp);
                          onOpenReport(matchedProp);
                        }}
                        className="text-[11px] font-bold text-[#004C97] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <span>Open Full Audit Report</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </>
        )}

        {activeTab === 'watchlist' && (
          <>
            {savedProperties.length === 0 ? (
              <div className="p-8 text-center space-y-2 text-slate-400">
                <Bookmark className="w-9 h-9 mx-auto text-slate-300" />
                <p className="text-xs font-bold text-slate-600">Watchlist Empty</p>
                <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                  Save Hawaii listings to track pricing and due diligence here.
                </p>
              </div>
            ) : (
              savedProperties.map((sp) => {
                const matchedProp = properties.find((p) => p.id === sp.propertyId);
                return (
                  <div
                    key={sp.id}
                    className="p-3.5 bg-white rounded border border-slate-200 space-y-2 hover:border-[#004C97] transition"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold text-[#004C97] uppercase tracking-wider">
                          {sp.distressType}
                        </span>
                        <h4 className="text-xs font-bold text-slate-900 line-clamp-1">
                          {sp.propertyTitle}
                        </h4>
                      </div>

                      <button
                        onClick={() => {
                          if (matchedProp) toggleSave(matchedProp);
                        }}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                        title="Remove from watchlist"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1 text-slate-700 font-mono tabular-nums">
                      <span>Price: <strong className="text-slate-900">${sp.askingOrOpeningBid.toLocaleString()}</strong></span>
                      <span>ARV: <strong className="text-emerald-700">${sp.estimatedARV.toLocaleString()}</strong></span>
                    </div>

                    {matchedProp && (
                      <button
                        onClick={() => {
                          onSelectProperty(matchedProp);
                          onClose();
                        }}
                        className="w-full mt-1 py-1.5 rounded bg-[#F4F6F9] hover:bg-slate-200 text-[#003B73] font-bold text-[11px] transition cursor-pointer"
                      >
                        View MLS Dossier
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </>
        )}
      </div>
    </div>
  );
};
