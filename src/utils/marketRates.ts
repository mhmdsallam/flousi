/**
 * Live Market Rates Fetcher for Gold & Foreign Currencies
 * Uses free public APIs with reliable fallbacks
 */

export interface MarketSnapshot {
  timestamp: string;
  isLive: boolean;
  gold: {
    gram24: number;
    gram21: number;
    gram18: number;
    goldPound: number;
    ounceUSD: number;
  };
  currencies: {
    usd: number;
    eur: number;
    sar: number;
    aed: number;
    kwd: number;
  };
}

const DEFAULT_CURRENCIES = {
  usd: 49.50,
  eur: 53.80,
  sar: 13.20,
  aed: 13.48,
  kwd: 161.00,
};

const DEFAULT_GOLD = {
  gram24: 4300,
  gram21: 3750,
  gram18: 3215,
  goldPound: 30000,
  ounceUSD: 2700,
};

export const fetchMarketSnapshot = async (): Promise<MarketSnapshot> => {
  let isLive = false;
  let currencies = { ...DEFAULT_CURRENCIES };
  let gold = { ...DEFAULT_GOLD };

  // 1. Fetch Currency Rates
  try {
    const currRes = await fetch('https://open.er-api.com/v6/latest/USD', {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(5000),
    });

    if (currRes.ok) {
      const data = await currRes.json();
      if (data && data.rates && data.rates.EGP) {
        const egp = data.rates.EGP;
        currencies = {
          usd: Math.round(egp * 100) / 100,
          eur: Math.round((egp / (data.rates.EUR || 0.92)) * 100) / 100,
          sar: Math.round((egp / (data.rates.SAR || 3.75)) * 100) / 100,
          aed: Math.round((egp / (data.rates.AED || 3.67)) * 100) / 100,
          kwd: Math.round((egp / (data.rates.KWD || 0.31)) * 100) / 100,
        };
        isLive = true;
      }
    }
  } catch (err) {
    console.warn('Currency live fetch fallback used:', err);
  }

  // 2. Fetch Gold Spot Price
  try {
    const goldRes = await fetch('https://api.gold-api.com/price/XAU', {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(5000),
    });

    if (goldRes.ok) {
      const goldData = await goldRes.json();
      if (goldData && goldData.price && typeof goldData.price === 'number') {
        const ounceUSD = goldData.price;
        // 1 troy ounce = 31.1034768 grams
        const gram24USD = ounceUSD / 31.1034768;
        // In EGP
        const gram24EGP = Math.round(gram24USD * currencies.usd);
        const gram21EGP = Math.round(gram24EGP * (21 / 24));
        const gram18EGP = Math.round(gram24EGP * (18 / 24));
        const goldPound = gram21EGP * 8;

        gold = {
          gram24: gram24EGP,
          gram21: gram21EGP,
          gram18: gram18EGP,
          goldPound,
          ounceUSD: Math.round(ounceUSD * 100) / 100,
        };
        isLive = true;
      }
    }
  } catch (err) {
    console.warn('Gold live fetch fallback used:', err);
  }

  return {
    timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
    isLive,
    gold,
    currencies,
  };
};
