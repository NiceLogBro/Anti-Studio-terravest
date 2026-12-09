import React from 'react';
import {
  X,
  Bookmark,
  MapPin,
  TrendingUp,
  ArrowRight,
  Trash2,
  Scale
} from 'lucide-react';
import { InvestmentProperty } from '../types/property';
import { resolveHawaiiPropertyImage, getFallbackHawaiiImage } from '../utils/hawaiiImages';

interface SavedPropertiesModalProps {
  savedProperties: InvestmentProperty[];
  onClose: () => void;
  onSelectProperty: (prop: InvestmentProperty) => void;
  onRemoveSaved: (propId: string) => void;
  onCompareAll: () => void;
}

export const SavedPropertiesModal: React.FC<SavedPropertiesModalProps> = ({
  savedProperties,
  onClose,
  onSelectProperty,
  onRemoveSaved,
  onCompareAll,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/65 backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-md w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-800">
        {/* Header */}
        <div className="px-6 py-4 bg-[#003B73] text-white border-b border-[#002850] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Bookmark className="w-5 h-5 text-sky-200 fill-current" />
            <h3 className="text-base font-bold text-white">
              Saved Hawaii Watchlist ({savedProperties.length})
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close watchlist"
            className="p-2 rounded bg-white/10 hover:bg-white/20 text-white border border-white/20 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3 bg-[#F4F6F9]">
          {savedProperties.length === 0 ? (
            <div className="text-center py-12 space-y-3 bg-white p-8 rounded border border-slate-200">
              <Bookmark className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-sm text-slate-500">
                No Hawaii listings saved yet. Click Save on any property card to track it here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {savedProperties.map((prop) => (
                <div
                  key={prop.id}
                  className="bg-white rounded border border-slate-200 p-4 flex flex-col sm:flex-row items-center justify-between gap-4 hover:border-[#004C97] transition"
                >
                  <div className="flex items-center gap-3.5 w-full sm:w-auto">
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
                      className="w-24 h-18 rounded object-cover shrink-0 bg-slate-100"
                    />
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-[#004C97]">
                        MLS #{prop.mlsNumber} · {prop.tenure} · {prop.island}
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 mt-0.5 line-clamp-1">
                        {prop.title}
                      </h4>
                      <div className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-[#004C97] shrink-0" />
                        <span className="truncate">{prop.neighborhood || prop.city}, {prop.county}, HI</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end shrink-0">
                    <div className="text-right font-mono tabular-nums">
                      <div className="text-sm font-extrabold text-slate-900">
                        ${prop.financials.askingOrOpeningBid.toLocaleString()}
                      </div>
                      <div className="text-[11px] text-emerald-700 font-bold flex items-center justify-end gap-0.5">
                        <TrendingUp className="w-3 h-3" />
                        {prop.financials.capRate}% Cap
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          onClose();
                          onSelectProperty(prop);
                        }}
                        className="py-2 px-3 rounded bg-[#004C97] hover:bg-[#003B73] text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <span>View</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => onRemoveSaved(prop.id)}
                        className="p-2 rounded bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 transition cursor-pointer"
                        title="Remove from watchlist"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {savedProperties.length > 1 && (
          <div className="px-6 py-3.5 bg-white border-t border-slate-200 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">
              {savedProperties.length} Hawaii properties saved
            </span>
            <button
              onClick={() => {
                onClose();
                onCompareAll();
              }}
              className="py-2 px-4 rounded bg-[#004C97] hover:bg-[#003B73] text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
            >
              <Scale className="w-3.5 h-3.5" />
              <span>Compare Saved Listings</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
