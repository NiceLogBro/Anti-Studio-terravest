import React, { useState, useMemo, useEffect } from 'react';
import { MapPin, ArrowRight, Compass, Layers } from 'lucide-react';
import { InvestmentProperty } from '../types/property';
import { D3HeatmapOverlay, D3HeatmapLegend, HeatmapConfig } from './D3HeatmapOverlay';
import { scoreSoilQuality } from '../utils/underwriting';
import { resolveHawaiiPropertyImage, getFallbackHawaiiImage } from '../utils/hawaiiImages';

interface PropertyMapProps {
  properties: InvestmentProperty[];
  onSelectProperty: (property: InvestmentProperty) => void;
}

const ISLAND_TABS = ['All Islands', 'Oahu', 'Maui', 'Hawaii Island', 'Kauai', 'Molokai', 'Lanai'];

export const PropertyMap: React.FC<PropertyMapProps> = ({
  properties,
  onSelectProperty
}) => {
  const [activeProperty, setActiveProperty] = useState<InvestmentProperty | null>(properties[0] || null);

  useEffect(() => {
    if (properties.length > 0 && (!activeProperty || !properties.some((p) => p.id === activeProperty.id))) {
      setActiveProperty(properties[0]);
    }
  }, [properties]);
  const [selectedIsland, setSelectedIsland] = useState<string>('All Islands');
  const [activeOverlay, setActiveOverlay] = useState<'normal' | 'capRate' | 'tenure'>('normal');

  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);
  const [heatmapConfig, setHeatmapConfig] = useState<HeatmapConfig>({
    mode: 'soil-fertility',
    bandwidth: 28,
    opacity: 0.62,
    showContours: true,
    showHeatspots: true,
    showLabels: true
  });

  const mapWidth = 980;
  const mapHeight = 560;

  // Accurate Hawaiian Archipelago Equirectangular Projection
  // Covers Kauai (22.25N, -159.8W) to South Point Big Island (18.90N, -154.8W)
  const projectCoordinates = (lat: number, lng: number) => {
    const minLat = 18.75;
    const maxLat = 22.45;
    const minLng = -160.35;
    const maxLng = -154.65;

    const x = ((lng - minLng) / (maxLng - minLng)) * (mapWidth - 100) + 50;
    const y = ((maxLat - lat) / (maxLat - minLat)) * (mapHeight - 80) + 40;
    return {
      x: Math.max(36, Math.min(mapWidth - 36, x)),
      y: Math.max(30, Math.min(mapHeight - 30, y))
    };
  };

  // Precomputed Island Silhouette Polygons from real Hawaii lat/lng coordinates
  const islandPaths = useMemo(() => {
    const toPath = (coords: Array<[number, number]>) =>
      coords
        .map(([lat, lng], idx) => {
          const { x, y } = projectCoordinates(lat, lng);
          return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ') + ' Z';

    return [
      {
        name: 'KAUAI',
        labelPos: projectCoordinates(22.30, -159.52),
        d: toPath([
          [22.22, -159.58],
          [22.23, -159.37],
          [22.12, -159.29],
          [21.95, -159.35],
          [21.87, -159.48],
          [21.94, -159.72],
          [22.09, -159.78]
        ])
      },
      {
        name: 'NIIHAU',
        labelPos: projectCoordinates(21.75, -160.15),
        d: toPath([
          [22.00, -160.06],
          [21.94, -160.05],
          [21.80, -160.18],
          [21.86, -160.24]
        ])
      },
      {
        name: 'OAHU',
        labelPos: projectCoordinates(21.78, -157.95),
        d: toPath([
          [21.70, -157.97],
          [21.55, -157.84],
          [21.40, -157.71],
          [21.26, -157.66],
          [21.26, -157.86],
          [21.31, -158.12],
          [21.57, -158.28],
          [21.62, -158.08]
        ])
      },
      {
        name: 'MOLOKAI',
        labelPos: projectCoordinates(21.29, -157.00),
        d: toPath([
          [21.21, -157.28],
          [21.18, -156.76],
          [21.08, -156.74],
          [21.08, -157.29]
        ])
      },
      {
        name: 'LANAI',
        labelPos: projectCoordinates(20.66, -156.92),
        d: toPath([
          [20.92, -156.98],
          [20.89, -156.83],
          [20.75, -156.85],
          [20.78, -157.00]
        ])
      },
      {
        name: 'MAUI',
        labelPos: projectCoordinates(21.06, -156.34),
        d: toPath([
          [21.02, -156.65],
          [20.92, -156.49],
          [20.93, -156.25],
          [20.76, -155.98],
          [20.62, -156.18],
          [20.59, -156.45],
          [20.78, -156.50],
          [20.88, -156.69]
        ])
      },
      {
        name: 'HAWAII ISLAND',
        labelPos: projectCoordinates(20.32, -155.58),
        d: toPath([
          [20.26, -155.85],
          [20.08, -155.45],
          [19.74, -155.02],
          [19.52, -154.81],
          [19.24, -155.26],
          [18.92, -155.68],
          [19.22, -155.90],
          [19.65, -156.04],
          [20.02, -155.88]
        ])
      }
    ];
  }, []);

  const filteredProperties = properties.filter((p) => {
    if (selectedIsland === 'All Islands') return true;
    return (p.island || 'Oahu') === selectedIsland;
  });

  const { avgScore, topHotspotName } = useMemo(() => {
    if (filteredProperties.length === 0) return { avgScore: 0, topHotspotName: 'None' };
    if (heatmapConfig.mode === 'soil-fertility') {
      const scores = filteredProperties.map((p) => scoreSoilQuality(p.soil));
      const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
      const best = [...filteredProperties].sort((a, b) => scoreSoilQuality(b.soil) - scoreSoilQuality(a.soil))[0];
      return {
        avgScore: avg,
        topHotspotName: `${best?.neighborhood || best?.city}, ${best?.island || 'Hawaii'}`
      };
    } else {
      const spreads = filteredProperties.map((p) => p.financials.equitySpreadDiscount || 20);
      const avg = spreads.reduce((a, b) => a + b, 0) / spreads.length;
      const best = [...filteredProperties].sort(
        (a, b) => (b.financials.equitySpreadDiscount || 0) - (a.financials.equitySpreadDiscount || 0)
      )[0];
      return {
        avgScore: avg,
        topHotspotName: `${best?.neighborhood || best?.city} (+${best?.financials.equitySpreadDiscount}%)`
      };
    }
  }, [filteredProperties, heatmapConfig.mode]);

  return (
    <div className="bg-white border border-slate-200 rounded-md overflow-hidden shadow-xs flex flex-col lg:flex-row h-[720px]">
      {/* Hawaiian Archipelago Interactive Map Canvas */}
      <div className="flex-1 flex flex-col relative bg-[#EBF3FA] overflow-hidden">
        {/* Map Control Bar */}
        <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 bg-white/95 backdrop-blur-sm p-2.5 rounded-md border border-slate-200 shadow-xs text-xs">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#004C97]" />
            <span className="font-bold text-[#003366]">Hawaii Island Map</span>
            <span className="text-slate-500 font-mono tabular-nums">
              ({filteredProperties.length} listings)
            </span>
          </div>

          {/* Island Filter Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto">
            {ISLAND_TABS.map((isl) => (
              <button
                key={isl}
                onClick={() => setSelectedIsland(isl)}
                className={`px-2.5 py-1 rounded font-semibold whitespace-nowrap transition cursor-pointer ${
                  selectedIsland === isl
                    ? 'bg-[#004C97] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {isl}
              </button>
            ))}
          </div>

          {/* D3 Heatmap & Pin Mode Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowHeatmap((v) => !v)}
              className={`px-2.5 py-1 rounded font-bold border transition cursor-pointer inline-flex items-center gap-1.5 ${
                showHeatmap
                  ? 'bg-[#003366] text-white border-[#003366]'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>D3 Heatmap: {showHeatmap ? 'ON' : 'OFF'}</span>
            </button>

            <select
              value={activeOverlay}
              onChange={(e) => setActiveOverlay(e.target.value as any)}
              aria-label="Pin Color Mode"
              className="bg-white border border-slate-300 rounded px-2 py-1 text-xs font-semibold text-slate-700"
            >
              <option value="normal">Pins: Island</option>
              <option value="capRate">Pins: Cap Rate</option>
              <option value="tenure">Pins: Fee Simple / Leasehold</option>
            </select>
          </div>
        </div>

        {/* SVG Hawaiian Islands Archipelago */}
        <div className="w-full h-full flex items-center justify-center p-4 pt-16">
          <svg viewBox={`0 0 ${mapWidth} ${mapHeight}`} className="w-full h-full max-h-[590px]">
            <defs>
              <linearGradient id="pacificOceanBg" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#E4EFF9" />
                <stop offset="100%" stopColor="#D6E7F5" />
              </linearGradient>
            </defs>

            <rect width={mapWidth} height={mapHeight} fill="url(#pacificOceanBg)" rx="8" />

            {/* Hydrographic Lat/Lng Reference Grid */}
            {[100, 200, 300, 400, 500].map((y) => (
              <line
                key={`h-${y}`}
                x1="30"
                y1={y}
                x2={mapWidth - 30}
                y2={y}
                stroke="#C2D9EC"
                strokeDasharray="3 4"
                strokeWidth="1"
              />
            ))}
            {[160, 320, 480, 640, 800].map((x) => (
              <line
                key={`v-${x}`}
                x1={x}
                y1="30"
                x2={x}
                y2={mapHeight - 30}
                stroke="#C2D9EC"
                strokeDasharray="3 4"
                strokeWidth="1"
              />
            ))}

            {/* Hawaiian Islands Landmasses */}
            {islandPaths.map((isl) => (
              <g key={isl.name}>
                <path
                  d={isl.d}
                  fill="#F4F8F4"
                  stroke="#004C97"
                  strokeWidth="1.75"
                  strokeLinejoin="round"
                />
                <text
                  x={isl.labelPos.x}
                  y={isl.labelPos.y}
                  textAnchor="middle"
                  fill="#003366"
                  fontSize="11"
                  fontWeight="800"
                  letterSpacing="0.08em"
                >
                  {isl.name}
                </text>
              </g>
            ))}

            {/* D3 Spatial Heatmap Overlay */}
            {showHeatmap && (
              <D3HeatmapOverlay
                properties={filteredProperties}
                width={mapWidth}
                height={mapHeight}
                projectCoords={projectCoordinates}
                config={heatmapConfig}
              />
            )}

            {/* Plotted Hawaii Property Markers */}
            {filteredProperties.slice(0, 45).map((prop) => {
              const { x, y } = projectCoordinates(prop.coordinates.lat, prop.coordinates.lng);
              const isSelected = activeProperty?.id === prop.id;

              let pinColor = '#004C97';
              if (activeOverlay === 'capRate') {
                pinColor = prop.financials.capRate >= 10 ? '#059669' : '#004C97';
              } else if (activeOverlay === 'tenure') {
                pinColor = prop.tenure === 'Leasehold' ? '#B45309' : '#004C97';
              }

              return (
                <g
                  key={prop.id}
                  onClick={() => setActiveProperty(prop)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={x}
                    cy={y}
                    r={isSelected ? 10 : 6}
                    fill={pinColor}
                    fillOpacity={isSelected ? 0.3 : 0.2}
                    stroke={pinColor}
                    strokeWidth={isSelected ? 2 : 1.2}
                  />
                  <circle cx={x} cy={y} r={isSelected ? 5 : 3.5} fill={pinColor} />

                  {isSelected && (
                    <g transform={`translate(${x}, ${y - 16})`}>
                      <rect
                        x="-42"
                        y="-15"
                        width="84"
                        height="18"
                        rx="3"
                        fill="#003366"
                        stroke="#FFFFFF"
                        strokeWidth="1.2"
                      />
                      <text
                        x="0"
                        y="-3"
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="9"
                        fontWeight="700"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        ${Math.round(prop.financials.askingOrOpeningBid / 1000)}k
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Bottom-Left D3 Legend */}
        {showHeatmap && (
          <div className="absolute bottom-3 left-3 z-20">
            <D3HeatmapLegend
              config={heatmapConfig}
              onChangeConfig={(partial) => setHeatmapConfig((prev) => ({ ...prev, ...partial }))}
              propertiesCount={filteredProperties.length}
              avgScore={avgScore}
              topHotspotName={topHotspotName}
            />
          </div>
        )}
      </div>

      {/* Right HiCentral Property Quick-View Drawer */}
      {activeProperty && (
        <aside className="w-full lg:w-[390px] bg-white border-t lg:border-t-0 lg:border-l border-slate-200 p-5 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
              <span>
                MLS #{activeProperty.mlsNumber || '202614800'} · {activeProperty.tenure || 'Fee Simple'}
              </span>
              <span className="font-sans font-bold text-[#004C97]">
                {activeProperty.island || 'Oahu'}
              </span>
            </div>

            <div className="aspect-[4/3] w-full rounded overflow-hidden bg-slate-100">
              <img
                src={resolveHawaiiPropertyImage(activeProperty)}
                alt={activeProperty.title}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const fallback = getFallbackHawaiiImage(activeProperty);
                  if (e.currentTarget.src !== fallback) {
                    e.currentTarget.src = fallback;
                  }
                }}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-1">
              <div className="text-2xl font-extrabold text-[#003366] font-mono tabular-nums">
                ${activeProperty.financials.askingOrOpeningBid.toLocaleString()}
              </div>
              <h3 className="text-sm font-bold text-slate-900">{activeProperty.title}</h3>
              <div className="text-xs text-slate-600 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#004C97] shrink-0" />
                <span>
                  {activeProperty.address}, {activeProperty.city}, HI {activeProperty.zipCode}
                </span>
              </div>
              <p className="text-xs text-slate-600 pt-1 leading-relaxed">
                {activeProperty.summaryPitch}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 p-3 bg-[#F8FAFC] rounded border border-slate-200 text-center tabular-nums">
              <div>
                <div className="text-[10px] text-slate-500 font-bold uppercase">Est. ARV</div>
                <div className="text-xs font-bold text-slate-800 font-mono mt-0.5">
                  ${Math.round(activeProperty.financials.estimatedARV / 1000)}k
                </div>
              </div>
              <div className="border-x border-slate-200">
                <div className="text-[10px] text-slate-500 font-bold uppercase">Cap Rate</div>
                <div className="text-xs font-bold text-[#004C97] font-mono mt-0.5">
                  {activeProperty.financials.capRate}%
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 font-bold uppercase">Acreage</div>
                <div className="text-xs font-bold text-slate-800 font-mono mt-0.5">
                  {activeProperty.acreage} Ac
                </div>
              </div>
            </div>

            <div className="p-3 bg-[#F8FAFC] border border-slate-200 rounded text-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-semibold">TMK</span>
                <span className="font-mono font-bold text-slate-900">
                  {activeProperty.tmkNumber || activeProperty.parcelIdAPN}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-semibold">Soil Series</span>
                <span className="font-semibold text-slate-800">{activeProperty.soil.soilSeries}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-semibold">Zoning</span>
                <span className="font-mono font-semibold text-[#004C97]">{activeProperty.zoning.code}</span>
              </div>
              {activeProperty.suitableCrops[0] && (
                <div className="pt-1 border-t border-slate-200 text-[11px] text-slate-700">
                  Top Crop: <strong className="text-slate-900">{activeProperty.suitableCrops[0].cropName}</strong>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-200">
            <button
              onClick={() => onSelectProperty(activeProperty)}
              className="w-full py-2.5 px-4 rounded bg-[#004C97] hover:bg-[#003366] text-white text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Open Full Hawaii MLS Dossier</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </aside>
      )}
    </div>
  );
};
