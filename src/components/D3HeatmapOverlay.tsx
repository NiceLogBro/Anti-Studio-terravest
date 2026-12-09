import React, { useMemo } from 'react';
import * as d3 from 'd3';
import { InvestmentProperty } from '../types/property';
import { scoreSoilQuality } from '../utils/underwriting';

export type HeatmapMode = 'soil-fertility' | 'market-appreciation';

export interface HeatmapConfig {
  mode: HeatmapMode;
  bandwidth: number;
  opacity: number;
  showContours: boolean;
  showHeatspots: boolean;
  showLabels: boolean;
}

interface HeatPoint {
  x: number;
  y: number;
  weight: number;
  property: InvestmentProperty;
}

interface D3HeatmapOverlayProps {
  properties: InvestmentProperty[];
  width: number;
  height: number;
  projectCoords: (lat: number, lng: number) => { x: number; y: number };
  config: HeatmapConfig;
}

export const D3HeatmapOverlay: React.FC<D3HeatmapOverlayProps> = ({
  properties,
  width,
  height,
  projectCoords,
  config
}) => {
  const points: HeatPoint[] = useMemo(() => {
    return properties.map((prop) => {
      const { x, y } = projectCoords(prop.coordinates.lat, prop.coordinates.lng);
      let rawWeight = 50;
      if (config.mode === 'soil-fertility') {
        rawWeight = scoreSoilQuality(prop.soil);
      } else {
        const spread = prop.financials.equitySpreadDiscount || 25;
        const cap = prop.financials.capRate || 7;
        const irr = prop.financials.irr5Year || 15;
        rawWeight = Math.min(100, Math.max(15, Math.round(spread * 0.8 + cap * 2.0 + irr * 0.6)));
      }
      return { x, y, weight: rawWeight, property: prop };
    });
  }, [properties, projectCoords, config.mode]);

  const { contours, colorScale } = useMemo(() => {
    if (points.length === 0) {
      return { contours: [], colorScale: () => '#004C97' };
    }

    try {
      const density = d3
        .contourDensity<HeatPoint>()
        .x((d) => d.x)
        .y((d) => d.y)
        .weight((d) => d.weight)
        .size([width, height])
        .bandwidth(config.bandwidth)
        .thresholds(14);

      const computedContours = density(points);
      const densities = computedContours.map((c) => c.value);
      const minD = d3.min(densities) || 0;
      const maxD = d3.max(densities) || 1;

      const scale =
        config.mode === 'soil-fertility'
          ? d3
              .scaleLinear<string>()
              .domain([minD, minD + (maxD - minD) * 0.4, minD + (maxD - minD) * 0.75, maxD])
              .range(['#38BDF8', '#0D9488', '#059669', '#065F46'])
              .interpolate(d3.interpolateRgb)
          : d3
              .scaleLinear<string>()
              .domain([minD, minD + (maxD - minD) * 0.4, minD + (maxD - minD) * 0.75, maxD])
              .range(['#60A5FA', '#0077C8', '#004C97', '#002850'])
              .interpolate(d3.interpolateRgb);

      return { contours: computedContours, colorScale: scale };
    } catch (err) {
      console.warn('D3 Hawaii contour notice:', err);
      return { contours: [], colorScale: () => '#004C97' };
    }
  }, [points, width, height, config.bandwidth, config.mode]);

  const geoPath = useMemo(() => d3.geoPath(), []);

  return (
    <g className="d3-heatmap-overlay pointer-events-none" style={{ opacity: config.opacity }}>
      <defs>
        <filter id="hiHeatGlowFilter" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="12" />
        </filter>
        <filter id="hiSoftSpotFilter" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="18" />
        </filter>
        {config.mode === 'soil-fertility' ? (
          <radialGradient id="hiSoilGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#059669" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#0D9488" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
          </radialGradient>
        ) : (
          <radialGradient id="hiMarketGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#003B73" stopOpacity="0.82" />
            <stop offset="50%" stopColor="#0077C8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#60A5FA" stopOpacity="0" />
          </radialGradient>
        )}
      </defs>

      {config.showHeatspots && (
        <g filter="url(#hiSoftSpotFilter)" opacity="0.65">
          {points.map((pt, idx) => (
            <circle
              key={`spot-${idx}`}
              cx={pt.x}
              cy={pt.y}
              r={20 + (pt.weight / 100) * 24}
              fill={config.mode === 'soil-fertility' ? 'url(#hiSoilGrad)' : 'url(#hiMarketGrad)'}
            />
          ))}
        </g>
      )}

      {config.showContours && (
        <g filter="url(#hiHeatGlowFilter)">
          {contours.map((contour, idx) => {
            const fillCol = colorScale(contour.value);
            const pathData = geoPath(contour);
            if (!pathData) return null;
            return (
              <path
                key={`contour-fill-${idx}`}
                d={pathData}
                fill={fillCol}
                fillOpacity={0.2 + (idx / Math.max(1, contours.length)) * 0.42}
                stroke={fillCol}
                strokeWidth={1.2}
                strokeOpacity={0.65}
              />
            );
          })}
        </g>
      )}

      {config.showContours && (
        <g>
          {contours.map((contour, idx) => {
            const pathData = geoPath(contour);
            if (!pathData || idx % 2 !== 0) return null;
            const fillCol = colorScale(contour.value);
            return (
              <path
                key={`contour-line-${idx}`}
                d={pathData}
                fill="none"
                stroke={fillCol}
                strokeWidth={1}
                strokeOpacity={0.75}
              />
            );
          })}
        </g>
      )}

      {config.showLabels && (
        <g>
          {points.slice(0, 12).map((pt, idx) => {
            if (pt.weight < 82 && idx % 2 !== 0) return null;
            return (
              <g key={`lbl-${idx}`} transform={`translate(${pt.x}, ${pt.y + 16})`}>
                <rect
                  x="-26"
                  y="-7"
                  width="52"
                  height="14"
                  rx="3"
                  fill="#FFFFFF"
                  fillOpacity="0.92"
                  stroke={config.mode === 'soil-fertility' ? '#059669' : '#004C97'}
                  strokeWidth="1"
                />
                <text
                  x="0"
                  y="3.5"
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                  fill={config.mode === 'soil-fertility' ? '#065F46' : '#003366'}
                >
                  {config.mode === 'soil-fertility'
                    ? `SI ${pt.weight}`
                    : `+${pt.property.financials.equitySpreadDiscount}%`}
                </text>
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};

interface D3HeatmapLegendProps {
  config: HeatmapConfig;
  onChangeConfig: (newConfig: Partial<HeatmapConfig>) => void;
  propertiesCount: number;
  avgScore: number;
  topHotspotName: string;
}

export const D3HeatmapLegend: React.FC<D3HeatmapLegendProps> = ({
  config,
  onChangeConfig,
  avgScore,
  topHotspotName
}) => {
  const isSoil = config.mode === 'soil-fertility';

  return (
    <div className="bg-white/95 backdrop-blur-sm p-3.5 rounded-md border border-slate-200 shadow-md text-xs space-y-2.5 max-w-xs">
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2">
        <span className="font-bold text-[#003366] uppercase text-[11px] tracking-wider">
          Hawaii D3 Heatmap
        </span>
        <div className="flex bg-slate-100 p-0.5 rounded text-[10px] font-bold">
          <button
            onClick={() => onChangeConfig({ mode: 'soil-fertility' })}
            className={`px-2 py-0.5 rounded transition cursor-pointer ${
              isSoil ? 'bg-[#004C97] text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Soil Fertility
          </button>
          <button
            onClick={() => onChangeConfig({ mode: 'market-appreciation' })}
            className={`px-2 py-0.5 rounded transition cursor-pointer ${
              !isSoil ? 'bg-[#004C97] text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Appreciation
          </button>
        </div>
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500">
          <span>{isSoil ? 'Coastal / Urban' : 'Baseline Equity'}</span>
          <span className="text-slate-900 font-bold">
            {isSoil ? 'Prime Volcanic (100)' : 'High Spread (40%+)'}
          </span>
        </div>
        <div
          className="h-2.5 rounded border border-slate-200"
          style={{
            background: isSoil
              ? 'linear-gradient(to right, #38BDF8, #0D9488, #059669, #065F46)'
              : 'linear-gradient(to right, #60A5FA, #0077C8, #004C97, #002850)'
          }}
        />
      </div>

      <div className="grid grid-cols-2 gap-2 text-[11px]">
        <div className="space-y-0.5">
          <div className="flex items-center justify-between text-slate-500">
            <span>Opacity</span>
            <span className="font-mono font-bold text-slate-800">{Math.round(config.opacity * 100)}%</span>
          </div>
          <input
            type="range"
            min="0.2"
            max="0.9"
            step="0.05"
            value={config.opacity}
            onChange={(e) => onChangeConfig({ opacity: parseFloat(e.target.value) })}
            className="w-full accent-[#004C97] h-1.5 cursor-pointer"
          />
        </div>
        <div className="space-y-0.5">
          <div className="flex items-center justify-between text-slate-500">
            <span>Radius</span>
            <span className="font-mono font-bold text-slate-800">{config.bandwidth}px</span>
          </div>
          <input
            type="range"
            min="18"
            max="55"
            step="5"
            value={config.bandwidth}
            onChange={(e) => onChangeConfig({ bandwidth: parseInt(e.target.value, 10) })}
            className="w-full accent-[#004C97] h-1.5 cursor-pointer"
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 text-[10px] font-semibold text-slate-700 pt-0.5">
        <label className="flex items-center gap-1 cursor-pointer">
          <input
            type="checkbox"
            checked={config.showContours}
            onChange={(e) => onChangeConfig({ showContours: e.target.checked })}
            className="accent-[#004C97]"
          />
          <span>Contours</span>
        </label>
        <label className="flex items-center gap-1 cursor-pointer">
          <input
            type="checkbox"
            checked={config.showHeatspots}
            onChange={(e) => onChangeConfig({ showHeatspots: e.target.checked })}
            className="accent-[#004C97]"
          />
          <span>Density</span>
        </label>
        <label className="flex items-center gap-1 cursor-pointer">
          <input
            type="checkbox"
            checked={config.showLabels}
            onChange={(e) => onChangeConfig({ showLabels: e.target.checked })}
            className="accent-[#004C97]"
          />
          <span>Scores</span>
        </label>
      </div>

      <div className="p-2 bg-[#F8FAFC] rounded border border-slate-200 text-[11px] space-y-0.5">
        <div className="flex items-center justify-between">
          <span className="text-slate-500">Island Avg:</span>
          <span className="font-mono font-bold text-[#003366] tabular-nums">
            {isSoil ? `${avgScore.toFixed(0)} / 100` : `${avgScore.toFixed(1)}% Spread`}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-500">Top Cluster:</span>
          <span className="font-semibold text-[#004C97] truncate max-w-[140px]">{topHotspotName}</span>
        </div>
      </div>
    </div>
  );
};
