import React, { useState, useEffect } from 'react';
import {
  Search,
  Globe,
  ExternalLink,
  ShieldCheck,
  MapPin,
  Sprout,
  Gavel,
  TrendingUp,
  AlertCircle,
  RefreshCw,
  X,
  Camera
} from 'lucide-react';
import { VerifiedLiveListing } from '../types/property';
import { getFallbackHawaiiImage } from '../utils/hawaiiImages';

interface LiveListingFinderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectListingForAnalysis?: (listing: VerifiedLiveListing) => void;
}

export const LiveListingFinderModal: React.FC<LiveListingFinderModalProps> = ({
  isOpen,
  onClose,
  onSelectListingForAnalysis
}) => {
  const [listings, setListings] = useState<VerifiedLiveListing[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [deepScanSources, setDeepScanSources] = useState<{ title: string; url: string }[]>([]);
  const [scannedAt, setScannedAt] = useState<string>('');

  // Hawaii-only search parameters
  const [selectedIsland, setSelectedIsland] = useState<string>('');
  const [distressFilter, setDistressFilter] = useState<string>('');
  const [cropKeyword, setCropKeyword] = useState<string>('');

  const fetchLiveListings = async (forceRefresh = false) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/live-listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          island: selectedIsland,
          state: 'HI',
          distressType: distressFilter,
          cropKeyword: cropKeyword.trim(),
          forceRefresh
        })
      });
      const data = await response.json();
      if (data.success) {
        setListings(data.listings || []);
        setDeepScanSources(data.searchGroundingSources || []);
        setScannedAt(data.scannedAt || new Date().toISOString());
      }
    } catch (err) {
      console.error('Failed to scan live Hawaii listings:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchLiveListings();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/65 backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-md w-full max-w-6xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-slate-800">
        {/* Top Header Bar */}
        <div className="px-6 py-4 bg-[#003B73] text-white flex items-center justify-between gap-4 border-b border-[#002850]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-white/15 flex items-center justify-center border border-white/20">
              <Globe className="w-5 h-5 text-sky-200" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="text-lg font-extrabold tracking-tight text-white">
                  Live Hawaii MLS &amp; Circuit Court Scanner
                </h3>
                <span className="text-[11px] font-semibold text-sky-200 border-l border-white/25 pl-2.5">
                  Verified Hawaii Public Records
                </span>
              </div>
              <p className="text-xs text-sky-100/90 mt-0.5">
                Scans Hawaii Circuit Court commissioner notices, Bureau of Conveyances dockets, and verified MLS feeds across all Hawaiian Islands.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchLiveListings(true)}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-xs font-semibold text-white border border-white/20 transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isLoading ? 'Scanning...' : 'Rescan Hawaii'}</span>
            </button>
            <button
              onClick={onClose}
              aria-label="Close scanner"
              className="p-2 rounded bg-white/10 hover:bg-white/20 text-white border border-white/20 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="px-6 py-3 bg-[#F4F6F9] border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedIsland}
              onChange={(e) => setSelectedIsland(e.target.value)}
              className="bg-white border border-slate-300 rounded px-3 py-1.5 text-xs font-semibold text-slate-700 focus:ring-2 focus:ring-[#004C97] focus:outline-none"
            >
              <option value="">All Hawaiian Islands</option>
              <option value="Oahu">Oahu (Honolulu County)</option>
              <option value="Hawaii Island">Hawaii Island (Big Island)</option>
              <option value="Maui">Maui (Maui County)</option>
              <option value="Kauai">Kauai (Kauai County)</option>
              <option value="Molokai">Molokai (Maui County)</option>
              <option value="Lanai">Lanai (Maui County)</option>
            </select>

            <select
              value={distressFilter}
              onChange={(e) => setDistressFilter(e.target.value)}
              className="bg-white border border-slate-300 rounded px-3 py-1.5 text-xs font-semibold text-slate-700 focus:ring-2 focus:ring-[#004C97] focus:outline-none"
            >
              <option value="">All Property Types</option>
              <option value="Single-Family">Single-Family Homes</option>
              <option value="Condo">Condos &amp; Townhomes</option>
              <option value="Vacant">Vacant &amp; Agricultural Land</option>
              <option value="Multi-Family">Multi-Family / Income</option>
            </select>

            <div className="relative">
              <input
                type="text"
                placeholder="City, neighborhood, MLS #, or crop..."
                value={cropKeyword}
                onChange={(e) => setCropKeyword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchLiveListings(false)}
                className="bg-white border border-slate-300 rounded pl-8 pr-3 py-1.5 text-xs font-medium text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-[#004C97] focus:outline-none w-64"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
            </div>

            <button
              onClick={() => fetchLiveListings(false)}
              className="px-4 py-1.5 rounded bg-[#004C97] hover:bg-[#003B73] text-white font-bold text-xs transition cursor-pointer"
            >
              Scan Hawaii Records
            </button>
          </div>

          <div className="flex items-center gap-2 text-slate-600 font-mono text-[11px] tabular-nums">
            <span>
              Verified Hawaii Listings: <strong className="text-[#003B73]">{listings.length}</strong>
            </span>
            {deepScanSources.length > 0 && (
              <>
                <span className="text-slate-300">·</span>
                <span className="text-[#004C97] font-semibold">
                  {deepScanSources.length} Grounded Sources
                </span>
              </>
            )}
          </div>
        </div>

        {/* Grounded Sources Bar */}
        {deepScanSources.length > 0 && (
          <div className="px-6 py-2 bg-sky-50/70 border-b border-slate-200 flex items-center gap-2.5 overflow-x-auto text-[11px] text-slate-700">
            <span className="font-bold text-[#003B73] shrink-0">Grounded Hawaii Sources:</span>
            <div className="flex items-center gap-2 flex-nowrap">
              {deepScanSources.slice(0, 4).map((source, idx) => (
                <a
                  key={idx}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2 py-0.5 rounded bg-white border border-slate-200 hover:border-[#004C97] text-[#004C97] font-medium truncate max-w-xs flex items-center gap-1"
                >
                  <span className="truncate">{source.title}</span>
                  <ExternalLink className="w-2.5 h-2.5 shrink-0 opacity-70" />
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto p-6 bg-[#F4F6F9]">
          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-11 h-11 rounded bg-[#003B73] flex items-center justify-center text-white">
                <RefreshCw className="w-5 h-5 animate-spin" />
              </div>
              <h4 className="text-base font-bold text-slate-900">
                Scanning Hawaii Circuit Court &amp; MLS Feeds...
              </h4>
              <p className="text-xs text-slate-500 max-w-md">
                Verifying active Hawaii commissioner foreclosure notices, county TMK tax rolls, Board of Water Supply meters, and NRCS volcanic soil ratings.
              </p>
            </div>
          ) : listings.length === 0 ? (
            <div className="py-16 text-center space-y-3 bg-white border border-slate-200 rounded-md p-8">
              <AlertCircle className="w-9 h-9 text-slate-400 mx-auto" />
              <h4 className="text-base font-bold text-slate-800">No matching live Hawaii listings found</h4>
              <p className="text-xs text-slate-500">
                Try selecting All Hawaiian Islands or clearing the crop keyword filter.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {listings.map((item) => {
                const discountPct = Math.round(
                  ((item.estimatedMarketValue - item.askingOrOpeningBid) / item.estimatedMarketValue) * 100
                );
                const fallbackImg = getFallbackHawaiiImage({
                  island: (item.island as any) || 'Oahu',
                  mlsCategory: item.mlsCategory || 'Single-Family',
                  propertyType: item.mlsCategory === 'Vacant & Ag Land' ? 'Agricultural Land' : 'Single-Family Residence'
                });
                const cardPhoto = item.photoUrl || fallbackImg;
                const photoCount = item.galleryImages?.length || 1;

                return (
                  <div
                    key={item.id}
                    className="bg-white border border-slate-200 hover:border-[#004C97] rounded-md overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* Actual Live MLS Property Photo */}
                      <div className="relative aspect-[4/3] w-full bg-slate-200 overflow-hidden">
                        <img
                          src={cardPhoto}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          onError={(e) => {
                            if (e.currentTarget.src !== fallbackImg) {
                              e.currentTarget.src = fallbackImg;
                            }
                          }}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-950/80 to-transparent" />
                        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] font-semibold text-white">
                          <span className="truncate font-mono">
                            MLS #{item.mlsNumber || 'LIVE'} · {item.island || 'Hawaii'}
                          </span>
                          {photoCount > 1 && (
                            <span className="inline-flex items-center gap-1 font-mono tabular-nums shrink-0 ml-2">
                              <Camera className="w-3 h-3 text-sky-200" />
                              {photoCount}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="p-4">
                        {/* Metadata Header (unboxed) */}
                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 text-[11px]">
                          <span className="font-bold text-[#003B73] flex items-center gap-1 uppercase tracking-wide truncate">
                            <Gavel className="w-3 h-3 text-[#004C97] shrink-0" />
                            <span className="truncate">{item.mlsCategory || item.distressType}</span>
                          </span>
                          <span className="font-semibold text-emerald-700 flex items-center gap-1 font-mono tabular-nums shrink-0">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            {item.verificationAudit.verificationConfidence}% Live
                          </span>
                        </div>

                        {/* Location & Title */}
                        <div className="space-y-1 mt-2.5">
                          <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                            <MapPin className="w-3.5 h-3.5 text-[#004C97] shrink-0" />
                            <span className="truncate">
                              {item.location.city}, {item.location.county}, HI
                            </span>
                          </div>
                          <h4 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2">
                            {item.title}
                          </h4>
                          <div className="flex flex-wrap items-center gap-x-2 text-[11px] font-semibold text-slate-700 tabular-nums">
                            {item.bedrooms ? <span>{item.bedrooms} Bd</span> : null}
                            {item.bedrooms ? <span className="text-slate-300">·</span> : null}
                            {item.bathrooms ? <span>{item.bathrooms} Ba</span> : null}
                            {item.bathrooms ? <span className="text-slate-300">·</span> : null}
                            {item.interiorSqFt ? (
                              <>
                                <span>{item.interiorSqFt.toLocaleString()} SqFt</span>
                                <span className="text-slate-300">·</span>
                              </>
                            ) : null}
                            <span>{item.acreage} Ac</span>
                          </div>
                        </div>

                        {/* Financial Pricing Matrix */}
                        <div className="grid grid-cols-3 gap-2 bg-[#F4F6F9] p-2.5 rounded border border-slate-200 mt-3 text-center">
                          <div>
                            <div className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">
                              List Price
                            </div>
                            <div className="text-xs font-extrabold font-mono text-slate-900 tabular-nums mt-0.5">
                              ${item.askingOrOpeningBid.toLocaleString()}
                            </div>
                          </div>

                          <div className="border-x border-slate-200 px-1">
                            <div className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">
                              Est. Value
                            </div>
                            <div className="text-xs font-semibold font-mono text-slate-500 tabular-nums mt-0.5">
                              ${item.estimatedMarketValue.toLocaleString()}
                            </div>
                          </div>

                          <div>
                            <div className="text-[9px] font-bold text-emerald-800 uppercase tracking-wider">
                              Upside
                            </div>
                            <div className="text-xs font-extrabold font-mono text-emerald-700 tabular-nums mt-0.5">
                              {discountPct}%
                            </div>
                          </div>
                        </div>

                        {/* Agronomic & Docket Details */}
                        <div className="mt-3 space-y-2 text-xs">
                          <div className="flex items-center gap-1.5 text-slate-700">
                            <Sprout className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                            <span className="font-bold text-slate-800">Top Crop:</span>
                            <span className="truncate">{item.topRecommendedCrop}</span>
                          </div>

                          <div className="text-[11px] text-slate-600 bg-sky-50/50 p-2 rounded border border-sky-200/70">
                            <span className="font-mono text-[10px] text-[#004C97] font-semibold block truncate">
                              {item.verificationAudit.countyDocketMatch}
                            </span>
                            <span className="text-slate-600 text-[10px] mt-0.5 block">
                              {item.verificationAudit.scanSnippet}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between gap-2 bg-slate-50/60">
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-[#004C97] hover:underline flex items-center gap-1 truncate"
                      >
                        <span className="truncate">View Live Listing</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>

                      {onSelectListingForAnalysis && (
                        <button
                          onClick={() => {
                            onSelectListingForAnalysis(item);
                            onClose();
                          }}
                          className="px-3 py-1.5 rounded bg-[#004C97] hover:bg-[#003B73] text-white font-bold text-xs transition cursor-pointer flex items-center gap-1 shrink-0"
                        >
                          <TrendingUp className="w-3.5 h-3.5" />
                          <span>Underwrite 5-Yr ROI</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            Hawaii Bureau of Conveyances, Circuit Court foreclosures &amp; MLS public records.
          </span>
          <span className="font-mono text-[11px] tabular-nums">
            Last scan: {new Date(scannedAt || Date.now()).toLocaleTimeString()}
          </span>
        </div>
      </div>
    </div>
  );
};
