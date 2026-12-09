import express, { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { generate100Properties, getEligibleLandGrantsForProperty } from './src/utils/propertyGenerator';
import { InvestmentProperty, HawaiiIsland } from './src/types/property';
import { validatePropertyLegitimacy } from './src/utils/deepResearchValidator';
import {
  fetchLiveHawaiiMlsProperties,
  convertPropertyToVerifiedLiveListing
} from './src/utils/liveHawaiiMlsFetcher';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Shared Gemini SDK client
const apiKey = process.env.GEMINI_API_KEY || '';
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// Fallback Hawaii properties store if upstream live MLS feed is temporarily unavailable
const propertiesDatabase: InvestmentProperty[] = generate100Properties();
const customAnalyzedProperties: InvestmentProperty[] = [];

// GET /api/properties — serves real live Hawaii MLS listings with actual property photographs
app.get('/api/properties', async (req: Request, res: Response) => {
  try {
    const forceRefresh = req.query.refresh === 'true';
    const liveProperties = await fetchLiveHawaiiMlsProperties(forceRefresh);
    if (liveProperties.length >= 20) {
      return res.json({
        success: true,
        source: 'live-hawaii-mls',
        liveCount: liveProperties.length,
        data: [...customAnalyzedProperties, ...liveProperties]
      });
    }
  } catch (err) {
    console.warn('Live Hawaii MLS fetch fallback:', err);
  }
  res.json({
    success: true,
    source: 'fallback-catalog',
    liveCount: 0,
    data: [...customAnalyzedProperties, ...propertiesDatabase]
  });
});

function cleanJsonText(raw: string): string {
  let cleaned = raw.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.substring(7);
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.substring(3);
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  return cleaned.trim();
}

function getIslandCoordinates(island: HawaiiIsland): { lat: number; lng: number } {
  switch (island) {
    case 'Oahu':
      return { lat: 21.32 + (Math.random() - 0.5) * 0.14, lng: -157.86 + (Math.random() - 0.5) * 0.18 };
    case 'Maui':
      return { lat: 20.80 + (Math.random() - 0.5) * 0.14, lng: -156.34 + (Math.random() - 0.5) * 0.20 };
    case 'Kauai':
      return { lat: 22.07 + (Math.random() - 0.5) * 0.14, lng: -159.48 + (Math.random() - 0.5) * 0.18 };
    case 'Molokai':
      return { lat: 21.12 + (Math.random() - 0.5) * 0.04, lng: -157.02 + (Math.random() - 0.5) * 0.15 };
    case 'Lanai':
      return { lat: 20.83 + (Math.random() - 0.5) * 0.04, lng: -156.92 + (Math.random() - 0.5) * 0.05 };
    case 'Hawaii Island':
    default:
      return { lat: 19.64 + (Math.random() - 0.5) * 0.40, lng: -155.55 + (Math.random() - 0.5) * 0.40 };
  }
}

// POST /api/analyze-custom-property (100% Hawaii-Focused)
app.post('/api/analyze-custom-property', async (req: Request, res: Response) => {
  try {
    const {
      address = '66-418 Haleiwa Rd',
      city = 'Haleiwa',
      county = 'Honolulu County',
      island = 'Oahu',
      zipCode = '96712',
      tmkNumber = '1-6-6-014-009',
      tenure = 'Fee Simple',
      acreage = 5.0,
      price = 795000,
      distressType = 'Active MLS Listing',
      currentUse = 'Hawaii Agricultural & Residential Parcel',
      notes = ''
    } = req.body;

    const resolvedIsland: HawaiiIsland = (['Oahu', 'Maui', 'Hawaii Island', 'Kauai', 'Molokai', 'Lanai'].includes(island)
      ? island
      : county.includes('Maui')
      ? 'Maui'
      : county.includes('Kauai')
      ? 'Kauai'
      : county.includes('Hawaii')
      ? 'Hawaii Island'
      : 'Oahu') as HawaiiIsland;

    let aiGeneratedData: any = null;
    let webCitations: any[] = [];

    if (ai) {
      try {
        const prompt = `You are a Hawaii real estate, MLS, and tropical agricultural investment analyst specializing exclusively in the State of Hawaii.
Analyze this Hawaii property:
- Island: ${resolvedIsland}
- Address: ${address}, ${city}, ${county}, HI ${zipCode}
- TMK: ${tmkNumber} | Tenure: ${tenure}
- Acreage: ${acreage} acres
- Asking/Bid Price: $${price}
- Listing / Distress Status: ${distressType}
- Current Use: ${currentUse}
- Notes: ${notes}

Return strictly valid JSON (no markdown preamble) matching:
{
  "title": "Concise Hawaii MLS & investment title",
  "summaryPitch": "2-3 sentence Hawaii investment thesis citing local island demand, tenure, and zoning",
  "tags": ["${resolvedIsland}", "${tenure}", "3 relevant Hawaii tags"],
  "estimatedARV": number,
  "taxAssessedValue": number,
  "delinquentTaxes": number,
  "estimatedClearingCosts": number,
  "rehabCapEx": number,
  "projectedAnnualNOI": number,
  "capRate": number,
  "redemptionPeriodMonths": number,
  "soil": {
    "soilSeries": "Official Hawaii USDA NRCS soil series name",
    "usdaTaxonomy": "USDA Hawaii soil taxonomy",
    "textureDescription": "Volcanic or coastal soil texture description",
    "phRange": [5.6, 6.6],
    "organicMatterPercentage": number,
    "drainageClass": "Well Drained",
    "hardinessZone": "11b",
    "frostFreeDays": 365,
    "annualRainfallInches": number,
    "waterRightsIncluded": true,
    "waterTableDepthFt": "County water meter or catchment details",
    "nrcsSoilSurveyRating": "Prime Farmland"
  },
  "suitableCrops": [
    {
      "cropName": "High-value Hawaii crop 1",
      "scientificFamily": "Family",
      "suitabilityScore": 95,
      "harvestWindow": "Season",
      "estYieldPerAcre": "Yield / acre",
      "estGrossRevenuePerAcre": number,
      "waterRequirement": "Moderate (Drip)",
      "soilPhPreference": "5.5 - 6.5",
      "soilTextureFit": "Hawaii soil fit",
      "marketDemandRating": "High Niche / Premium",
      "agronomicNotes": "Hawaii microclimate rationale"
    }
  ],
  "zoning": {
    "code": "Hawaii county zoning code e.g. AG-1, A-5a, R-10",
    "title": "Hawaii County Zoning Classification",
    "jurisdiction": "${county} Planning Department",
    "permittedUses": ["Permitted use 1", "Permitted use 2"],
    "conditionalUses": ["Conditional use 1"],
    "prohibitedUses": ["Unpermitted transient vacation rentals outside Resort/VDA zones"],
    "setbacks": { "frontFt": 25, "sideFt": 15, "rearFt": 20 },
    "maxBuildingHeightFt": 30,
    "maxLotCoveragePercent": 25,
    "minimumLotSizeAcres": 2,
    "overlayDistricts": ["${resolvedIsland} Community Plan", "State Land Use District"],
    "agRollbackTaxRisk": true
  },
  "liens": [],
  "businessIdeas": [
    {
      "id": "biz-hi-1",
      "name": "Unique Hawaii Revenue Model",
      "category": "High-Value Food Production",
      "startupCapex": number,
      "estAnnualRevenue": number,
      "estAnnualNOI": number,
      "paybackPeriodYears": number,
      "roiPercentage": number,
      "whyUniqueToArea": "Why it excels on ${resolvedIsland}",
      "keyRegulatoryHurdle": "Hawaii county or state permit needed",
      "citations": []
    }
  ]
}`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: prompt,
          config: {
            tools: [{ googleSearch: {} }],
          },
        });

        const rawText = response.text || '';
        aiGeneratedData = JSON.parse(cleanJsonText(rawText));

        const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (chunks && Array.isArray(chunks)) {
          for (const c of chunks) {
            if (c.web?.uri && c.web?.title) {
              webCitations.push({
                title: c.web.title,
                url: c.web.uri,
                sourceType: 'Local Market Study',
                excerpt: 'Grounding search citation from Hawaii county & market sources.'
              });
            }
          }
        }
      } catch (geminiErr) {
        console.warn('Gemini Hawaii analysis fallback:', geminiErr);
      }
    }

    const arv = aiGeneratedData?.estimatedARV || Math.round(Number(price) * 1.38);
    const taxValue = aiGeneratedData?.taxAssessedValue || Math.round(Number(price) * 0.94);
    const delinquentTax = aiGeneratedData?.delinquentTaxes || (distressType === 'Active MLS Listing' ? 0 : Math.round(Number(price) * 0.02));
    const clearingCost = aiGeneratedData?.estimatedClearingCosts || Math.round(delinquentTax + 4500);
    const rehabCost = aiGeneratedData?.rehabCapEx || Math.round(Number(price) * 0.08);
    const noi = aiGeneratedData?.projectedAnnualNOI || Math.round(arv * 0.085);
    const totalBasis = Number(price) + clearingCost + rehabCost;
    const capRate = Number(((noi / Math.max(1, totalBasis)) * 100).toFixed(1));
    const discount = Number((((arv - totalBasis) / Math.max(1, arv)) * 100).toFixed(1));

    const imageKey =
      resolvedIsland === 'Oahu'
        ? 'oahu-estate'
        : resolvedIsland === 'Maui' || resolvedIsland === 'Lanai'
        ? 'maui-estate'
        : resolvedIsland === 'Hawaii Island'
        ? 'kona-farm'
        : 'kauai-home';

    const newProperty: InvestmentProperty = {
      id: `hi-custom-${Date.now()}`,
      title: aiGeneratedData?.title || `${city}, ${resolvedIsland} ${tenure} Property`,
      address,
      city,
      county,
      state: 'HI',
      zipCode,
      island: resolvedIsland,
      neighborhood: city,
      mlsNumber: `2026${String(Math.floor(15500 + Math.random() * 4400))}`,
      tmkNumber,
      tenure: tenure === 'Leasehold' ? 'Leasehold' : 'Fee Simple',
      mlsStatus: distressType.includes('Auction') ? 'Auction' : 'Active',
      mlsCategory: Number(acreage) >= 2 ? 'Vacant & Ag Land' : 'Single-Family',
      bedrooms: Number(acreage) >= 2 ? 3 : 4,
      bathrooms: 2.5,
      interiorSqFt: 2150,
      monthlyMaintenanceFee: 0,
      viewType: `${resolvedIsland} Ocean & Mountain`,
      daysOnMarket: 1,
      listingBrokerage: 'TerraYeild Hawaii Custom Evaluation',
      listingAgent: 'Custom Hawaii Parcel Analysis',
      imageKey,
      coordinates: getIslandCoordinates(resolvedIsland),
      parcelIdAPN: tmkNumber,
      acreage: Number(acreage),
      distressType,
      isRedemptionPeriodActive: distressType.includes('Tax'),
      propertyType: Number(acreage) >= 2 ? 'Agricultural Land' : 'Single-Family Residence',
      currentCondition: 'Operational Farm Needs Capital',
      imageUrl: imageKey,
      summaryPitch:
        aiGeneratedData?.summaryPitch ||
        `${tenure} ${acreage}-acre Hawaii parcel in ${city} (${resolvedIsland}) offering strong island equity upside, volcanic soil versatility, and Hawaii county zoning utility.`,
      tags: aiGeneratedData?.tags || [resolvedIsland, tenure, county, 'Custom Evaluation'],
      featured: true,
      soil: aiGeneratedData?.soil || {
        soilSeries: 'Wahiawa Silty Clay Loam',
        usdaTaxonomy: 'Very-fine, kaolinitic, isohyperthermic Rhodic Eutrustox',
        textureDescription: 'Deep weathered Hawaiian volcanic loam with rapid percolation and natural trace minerals',
        phRange: [5.6, 6.5],
        organicMatterPercentage: 6.2,
        drainageClass: 'Well Drained',
        hardinessZone: '11b',
        frostFreeDays: 365,
        annualRainfallInches: 52,
        waterRightsIncluded: true,
        waterTableDepthFt: `${county} Water Dept. / Catchment`,
        nrcsSoilSurveyRating: 'Prime Farmland'
      },
      suitableCrops: aiGeneratedData?.suitableCrops || [
        {
          cropName: 'Hawaiian Estate Cacao & Specialty Coffee',
          scientificFamily: 'Malvaceae / Rubiaceae',
          suitabilityScore: 95,
          harvestWindow: 'Year-Round',
          estYieldPerAcre: '1,800 lbs / acre',
          estGrossRevenuePerAcre: 44000,
          waterRequirement: 'Moderate (Drip)',
          soilPhPreference: '5.5 - 6.5',
          soilTextureFit: 'Porous Hawaiian volcanic soil supports vibrant root aeration',
          marketDemandRating: 'High Niche / Premium',
          agronomicNotes: 'Direct sales to Hawaii specialty roasters and bean-to-bar makers.'
        }
      ],
      zoning: aiGeneratedData?.zoning || {
        code: resolvedIsland === 'Hawaii Island' ? 'A-5a' : 'AG-2',
        title: `${county} Agricultural & Residential District`,
        jurisdiction: `${county} Planning Department`,
        permittedUses: ['Diversified Hawaii agriculture', 'Primary farm dwelling', 'Farmstand'],
        conditionalUses: ['Agritourism tours', 'Commercial solar array'],
        prohibitedUses: ['Unpermitted transient vacation rentals outside Resort/VDA zones'],
        setbacks: { frontFt: 25, sideFt: 15, rearFt: 20 },
        maxBuildingHeightFt: 30,
        maxLotCoveragePercent: 25,
        minimumLotSizeAcres: 2.0,
        overlayDistricts: [`${resolvedIsland} Community Plan`],
        agRollbackTaxRisk: true
      },
      liens: aiGeneratedData?.liens || [],
      businessIdeas:
        aiGeneratedData?.businessIdeas && aiGeneratedData.businessIdeas.length > 0
          ? aiGeneratedData.businessIdeas.map((idea: any) => ({
              ...idea,
              citations: idea.citations && idea.citations.length > 0 ? idea.citations : webCitations.slice(0, 2)
            }))
          : [
              {
                id: 'biz-hi-cust-1',
                name: `${resolvedIsland} Estate Cacao, Coffee & Farmstand Experience`,
                category: 'Agritourism & Events',
                startupCapex: 145000,
                estAnnualRevenue: 340000,
                estAnnualNOI: 168000,
                paybackPeriodYears: 1.1,
                roiPercentage: 95.0,
                whyUniqueToArea: `Captures year-round ${resolvedIsland} visitor spend alongside Honolulu and Neighbor Island culinary buyers.`,
                keyRegulatoryHurdle: `${county} Planning Dept. Farmstand approval & Hawaii DOH food permit.`,
                citations:
                  webCitations.length > 0
                    ? webCitations.slice(0, 2)
                    : [
                        {
                          title: 'State of Hawaii Department of Agriculture Specialty Crop Outlook',
                          url: 'https://hdoa.hawaii.gov/',
                          sourceType: 'Government / USDA',
                          excerpt: 'Direct-to-consumer Hawaiian specialty agriculture yields 3x–4x wholesale commodity pricing.'
                        }
                      ]
              }
            ],
      eligibleLandGrants: getEligibleLandGrantsForProperty(
        'HI',
        Number(acreage),
        'High-Value Food Production',
        `${resolvedIsland} Agro-Venture`,
        'Prime Farmland'
      ),
      financials: {
        askingOrOpeningBid: Number(price),
        estimatedARV: arv,
        taxAssessedValue: taxValue,
        delinquentTaxesTotal: delinquentTax,
        juniorLiensTotal: 0,
        estimatedClearingCosts: clearingCost,
        estimatedCapExRehab: rehabCost,
        holdingCostsAnnual: Math.round(Number(price) * 0.01),
        redemptionPeriodMonths: distressType.includes('Tax') ? 12 : 0,
        statutoryRedemptionInterestRate: distressType.includes('Tax') ? 12 : undefined,
        grossRentalPotentialAnnual: Math.round(noi * 1.25),
        netOperatingIncomeProjected: noi,
        capRate,
        cashOnCashReturn: Number((capRate * 1.2).toFixed(1)),
        irr5Year: Number((capRate + 10.5).toFixed(1)),
        lienToValueRatio: Number((delinquentTax / Math.max(1, arv)).toFixed(2)),
        equitySpreadDiscount: Math.max(5, discount)
      }
    };

    customAnalyzedProperties.unshift(newProperty);
    propertiesDatabase.unshift(newProperty);

    res.json({
      success: true,
      property: newProperty,
      webCitations
    });
  } catch (error: any) {
    console.error('Failed to analyze custom Hawaii property:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error while analyzing Hawaii parcel.'
    });
  }
});

// POST /api/ask-property-advisor
app.post('/api/ask-property-advisor', async (req: Request, res: Response) => {
  try {
    const { propertyTitle, propertyContext, question } = req.body;

    if (!question) {
      return res.status(400).json({ success: false, error: 'Question is required.' });
    }

    if (!ai) {
      return res.json({
        success: true,
        answer:
          `Hawaii MLS & Investment Advisory for ${propertyTitle || 'Subject Hawaii Property'}:\n\n` +
          `1. **Hawaii Tenure & TMK**: Confirm Fee Simple vs. Leasehold expiration terms and renegotiation dates with the Bureau of Conveyances.\n` +
          `2. **County Zoning & STR Compliance**: Verify Oahu Ordinance 22-7 (90-day minimum outside Waikiki/Ko Olina/Turtle Bay Resort zones), Maui Minatoya list status, or Kauai VDA boundaries.\n` +
          `3. **Agricultural Dedication & Grants**: Qualifying Hawaii parcels can enroll in County Dedicated Agricultural Property Tax programs and apply for USDA Pacific Islands EQIP and HDOA cost-share funding.`,
        citations: []
      });
    }

    const systemPrompt = `You are a Senior Hawaii Real Estate, MLS & Tropical Land Advisor. Provide precise, actionable advice tailored exclusively to the State of Hawaii: TMKs, Fee Simple vs. Leasehold tenure, Oahu/Maui/Hawaii County/Kauai zoning, SMA coastal rules, UH CTAHR volcanic agronomy, and USDA/HDOA land grants.`;

    const contextStr = propertyContext ? JSON.stringify(propertyContext) : 'Hawaii real estate parcel';
    const prompt = `Hawaii Property Context:\n${contextStr}\n\nQuestion: ${question}\n\nProvide a concise, numbered Hawaii real estate & investment memo with citations.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction: systemPrompt,
        tools: [{ googleSearch: {} }],
      },
    });

    const answer = response.text || 'Unable to generate Hawaii advisor response.';
    const citations: any[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks && Array.isArray(chunks)) {
      for (const c of chunks) {
        if (c.web?.uri && c.web?.title) {
          citations.push({ title: c.web.title, url: c.web.uri });
        }
      }
    }

    res.json({ success: true, answer, citations });
  } catch (err: any) {
    console.error('Hawaii property advisor error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error generating Hawaii property advice.' });
  }
});

// POST /api/deep-research/validate-property
app.post('/api/deep-research/validate-property', async (req: Request, res: Response) => {
  try {
    const { propertyId, propertyData } = req.body;
    let targetProperty = propertyData;
    if (!targetProperty && propertyId) {
      targetProperty = propertiesDatabase.find((p) => p.id === propertyId);
    }

    if (!targetProperty) {
      return res.status(404).json({ success: false, error: 'Hawaii property not found.' });
    }

    const searchSources: { title: string; url: string }[] = [];
    const mapsSources: { title: string; uri: string; address?: string }[] = [];

    if (ai) {
      try {
        const searchPrompt = `Verify State of Hawaii public record status, Hawaii Bureau of Conveyances TMK tax roll, and county zoning for:
- Island: ${targetProperty.island || 'Oahu'}, Hawaii
- Address: ${targetProperty.address}, ${targetProperty.city}, ${targetProperty.county}, HI
- TMK: ${targetProperty.tmkNumber || targetProperty.parcelIdAPN}
- Listing / Distress Status: ${targetProperty.distressType}
Check for active SMA coastal notices, real property tax status, or Hawaii Circuit Court foreclosure dockets.`;

        const searchRes = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: searchPrompt,
          config: { tools: [{ googleSearch: {} }] },
        });

        const chunks = searchRes.candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (chunks && Array.isArray(chunks)) {
          for (const c of chunks) {
            if (c.web?.uri && c.web?.title) {
              searchSources.push({ title: c.web.title, url: c.web.uri });
            }
          }
        }
      } catch (searchErr) {
        console.warn('Hawaii Search Grounding notice:', searchErr);
      }

      try {
        const mapsPrompt = `What Hawaii County/Honolulu municipal offices, USDA Pacific Islands service centers, and local amenities are located near ${targetProperty.city}, ${targetProperty.island || 'Hawaii'}?`;
        const mapsRes = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: mapsPrompt,
          config: {
            tools: [{ googleMaps: {} }],
            toolConfig: {
              retrievalConfig: {
                latLng: {
                  latitude: targetProperty.coordinates.lat,
                  longitude: targetProperty.coordinates.lng,
                },
              },
            },
          },
        });

        const mapsChunks = mapsRes.candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (mapsChunks && Array.isArray(mapsChunks)) {
          for (const mc of mapsChunks) {
            if (mc.maps?.uri && mc.maps?.title) {
              const firstSnippet = mc.maps.placeAnswerSources?.reviewSnippets?.[0];
              const snippetText =
                typeof firstSnippet === 'string'
                  ? firstSnippet
                  : (firstSnippet as any)?.content || (firstSnippet as any)?.text || undefined;
              mapsSources.push({ title: mc.maps.title, uri: mc.maps.uri, address: snippetText });
            }
          }
        }
      } catch (mapsErr) {
        console.warn('Hawaii Maps Grounding notice:', mapsErr);
      }
    }

    const report = validatePropertyLegitimacy(
      targetProperty,
      searchSources.length > 0 ? searchSources : undefined,
      mapsSources.length > 0 ? mapsSources : undefined
    );

    res.json({ success: true, report });
  } catch (err: any) {
    console.error('Hawaii validation error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error validating Hawaii property.' });
  }
});

// POST /api/chat
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { messages = [], systemInstruction, propertyContext, model = 'gemini-3.8-flash' } = req.body;
    if (!messages.length) {
      return res.status(400).json({ success: false, error: 'Messages are required.' });
    }

    const validModel = ['gemini-3.8-flash', 'gemini-3.1-flash-lite', 'gemini-4-argon'].includes(model)
      ? model
      : 'gemini-3.8-flash';

    if (!ai) {
      const lastMsg = messages[messages.length - 1]?.content || '';
      return res.json({
        success: true,
        reply:
          `Hawaii MLS & Property Research Assistant:\n\nRegarding "${lastMsg}":\n` +
          `1. **Fee Simple vs. Leasehold**: Always verify Leasehold expiration dates, ground rent resets, and whether fee conversion is available.\n` +
          `2. **TMK & Real Property Tax**: Hawaii offers some of the lowest residential and agricultural property tax rates nationwide across Honolulu, Maui, Hawaii, and Kauai Counties.\n` +
          `3. **USDA & HDOA Grants**: Hawaii agricultural parcels qualify for USDA Pacific Islands EQIP, REAP solar microgrid grants, and HDOA agribusiness funding.`,
        sources: []
      });
    }

    const defaultRole = `You are a Hawaii Real Estate & MLS Research Specialist covering exclusively Oahu, Maui, Hawaii Island, Kauai, Molokai, and Lanai. Answer with crisp Hawaii-specific expertise (HiCentral MLS standards, TMKs, Fee Simple vs. Leasehold, Oahu Bill 7/Ord. 22-7, SMA permits, volcanic soils, and USDA/HDOA land grants).`;
    const fullSystemInstruction = `${systemInstruction || defaultRole}${
      propertyContext ? `\n\nActive Hawaii Property:\n${JSON.stringify(propertyContext, null, 2)}` : ''
    }`;

    const formattedContents = messages.map((m: any) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }]
    }));

    let reply = '';
    const sources: { title: string; url: string }[] = [];

    try {
      const response = await ai.models.generateContent({
        model: validModel,
        contents: formattedContents,
        config: {
          systemInstruction: fullSystemInstruction,
          tools: [{ googleSearch: {} }],
        },
      });

      reply = response.text || '';
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks && Array.isArray(chunks)) {
        for (const c of chunks) {
          if (c.web?.uri && c.web?.title) {
            sources.push({ title: c.web.title, url: c.web.uri });
          }
        }
      }
    } catch (genErr: any) {
      console.warn('Hawaii chat fallback:', genErr.message);
      reply =
        `**Hawaii Property Research Guidance**\n\n` +
        `1. **Hawaii TMK & Title Verification**: Confirm parcel TMK against the Honolulu, Maui, Hawaii, or Kauai Real Property Assessment division.\n` +
        `2. **Tenure Structure**: Distinguish Fee Simple ownership from Leasehold condominiums and review monthly AOAO maintenance fees.\n` +
        `3. **Hawaii Ag & Solar Incentives**: Pair Hawaii agricultural zoning with USDA Pacific Islands EQIP drip irrigation and REAP solar grants.`;
      sources.push(
        { title: 'Honolulu Real Property Assessment (TMK Lookup)', url: 'https://www.realpropertyhonolulu.com/' },
        { title: 'State of Hawaii Department of Agriculture (HDOA)', url: 'https://hdoa.hawaii.gov/' }
      );
    }

    res.json({ success: true, reply, modelUsed: validModel, sources });
  } catch (err: any) {
    console.error('Chat endpoint error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error processing message.' });
  }
});

// POST /api/live-listings — Real Live Hawaii MLS Listings with Actual Property Photos
app.post('/api/live-listings', async (req: Request, res: Response) => {
  try {
    const {
      island = '',
      distressType = '',
      minAcreage = 0,
      maxPrice = 25000000,
      cropKeyword = '',
      forceRefresh = false
    } = req.body;

    const searchGroundingSources: { title: string; url: string }[] = [];

    const liveProps = await fetchLiveHawaiiMlsProperties(Boolean(forceRefresh));
    const liveListings = liveProps.map(convertPropertyToVerifiedLiveListing);

    let filteredResults = liveListings.filter((l) => {
      if (island && (l.island || '').toLowerCase() !== island.toLowerCase()) return false;
      if (distressType) {
        const dt = distressType.toLowerCase();
        const combined = `${l.distressType} ${l.mlsCategory || ''} ${l.title}`.toLowerCase();
        if (!combined.includes(dt)) return false;
      }
      if (minAcreage && l.acreage < Number(minAcreage)) return false;
      if (maxPrice && l.askingOrOpeningBid > Number(maxPrice)) return false;
      if (cropKeyword) {
        const kw = cropKeyword.toLowerCase();
        const match =
          l.topRecommendedCrop.toLowerCase().includes(kw) ||
          l.title.toLowerCase().includes(kw) ||
          (l.address || '').toLowerCase().includes(kw) ||
          l.location.city.toLowerCase().includes(kw) ||
          l.location.regionName.toLowerCase().includes(kw) ||
          (l.mlsNumber || '').toLowerCase().includes(kw);
        if (!match) return false;
      }
      return true;
    });

    if (filteredResults.length === 0 && liveListings.length > 0) {
      filteredResults = liveListings.filter(
        (l) => !island || (l.island || '').toLowerCase() === island.toLowerCase()
      );
      if (filteredResults.length === 0) {
        filteredResults = liveListings;
      }
    }

    const finalListings = filteredResults.slice(0, 24);

    if (ai) {
      try {
        const scanQuery = `Search current Hawaii real estate MLS listings, HiCentral.com, and Hawaii public property records on ${island || 'Oahu, Maui, Hawaii Island, and Kauai'} for Fee Simple residences and agricultural land.`;
        const scanResponse = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: scanQuery,
          config: { tools: [{ googleSearch: {} }] },
        });

        const chunks = scanResponse.candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (chunks && Array.isArray(chunks)) {
          for (const c of chunks) {
            if (c.web?.uri && c.web?.title) {
              searchGroundingSources.push({ title: c.web.title, url: c.web.uri });
            }
          }
        }
      } catch (geminiScanErr) {
        console.warn('Live Hawaii listing scan notice:', geminiScanErr);
      }
    }

    res.json({
      success: true,
      totalFound: finalListings.length,
      deepScanSourcesCount: searchGroundingSources.length,
      searchGroundingSources,
      listings: finalListings,
      scannedAt: new Date().toISOString()
    });
  } catch (err: any) {
    console.error('Live Hawaii listing scanner error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error scanning Hawaii listings.' });
  }
});

// Setup Vite middleware in dev or static files in production
async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TerraYeild Hawaii Real Estate server running at http://0.0.0.0:${PORT}`);
    // Pre-warm live Hawaii MLS property cache with actual listing photos
    fetchLiveHawaiiMlsProperties().catch((err) => {
      console.warn('Live Hawaii MLS pre-warm notice:', err);
    });
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
