/**
 * Candidate launch markets. All remain research-only until legal, merchant,
 * shipping, returns, currency and support coverage have been independently verified.
 * This registry does not imply an affiliate partnership or active price feed.
 */
export type Market = {
  code: string;
  name: string;
  locale: string;
  currency: string;
  currencyDisplay: "symbol" | "code";
  status: "research-only" | "enabled";
};

export const markets: Market[] = [
  {code:"US",name:"United States",locale:"en-US",currency:"USD",currencyDisplay:"symbol",status:"research-only"},
  {code:"GB",name:"United Kingdom",locale:"en-GB",currency:"GBP",currencyDisplay:"symbol",status:"research-only"},
  {code:"CA",name:"Canada",locale:"en-CA",currency:"CAD",currencyDisplay:"symbol",status:"research-only"},
  {code:"AU",name:"Australia",locale:"en-AU",currency:"AUD",currencyDisplay:"symbol",status:"research-only"},
  {code:"SA",name:"Saudi Arabia",locale:"en-SA",currency:"SAR",currencyDisplay:"symbol",status:"research-only"},
  {code:"AE",name:"United Arab Emirates",locale:"en-AE",currency:"AED",currencyDisplay:"symbol",status:"research-only"}
];

export const getEnabledMarkets = () => markets.filter((market) => market.status === "enabled");
export const formatMarketPrice = (amount: number, market: Market): string =>
  new Intl.NumberFormat(market.locale, {
    style: "currency", currency: market.currency,
    currencyDisplay: market.currencyDisplay
  }).format(amount);
