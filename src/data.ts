export type ProviderCategory = 'official' | 'managed' | 'payg' | 'enterprise';

export interface Provider {
  id: string;
  name: string;
  tagline: string;
  category: ProviderCategory;
  pricePer1K: number;
  minMonthlyFee: number;
  includedCreditsUsd: number;
  freeTierDesc: string;
  approxFreeReads: string;
  billingModel: string;
  badge?: string;
  goSlug: string;
  pros: string[];
  bestFor: string;
}

export const SITE_URL = (process.env.XAPIS_SITE_URL || 'https://xapis.fyi').replace(/\/$/, '');
export const DATA_VERIFIED_DATE = '2026-12-23';

export const PROVIDERS: Provider[] = [
  {
    id: 'official-x',
    name: 'Official X API',
    tagline: 'Direct X Corp. API (Pay-per-use baseline)',
    category: 'official',
    pricePer1K: 5.0,
    minMonthlyFee: 0,
    includedCreditsUsd: 0,
    freeTierDesc: 'Write-only / Strict read caps',
    approxFreeReads: 'Write-only (strict read caps)',
    billingModel: 'Pay-per-tweet ($0.005/post)',
    badge: 'OFFICIAL ANCHOR',
    goSlug: 'official-x',
    pros: ['100% official compliance', 'Write/Post endpoints', 'OAuth Sign in with X'],
    bestFor: 'Apps requiring posting, DMs, OAuth, or strict official ToS',
  },
  {
    id: 'apify',
    name: 'Apify (Tweet Scraper V2)',
    tagline: 'Most reliable managed actor ecosystem & no-code',
    category: 'managed',
    pricePer1K: 0.4,
    minMonthlyFee: 0,
    includedCreditsUsd: 0,
    freeTierDesc: '$5 free platform credit/mo',
    approxFreeReads: '~12,500 tweets / month ($5 free credit)',
    billingModel: 'PAYG ($0.40 / 1K tweets)',
    badge: 'RECOMMENDED',
    goSlug: 'apify',
    pros: ['Zero proxy maintenance', 'Webhooks, n8n & MCP ready', 'High uptime'],
    bestFor: 'Indie devs, AI workflows & scheduled scraping',
  },
  {
    id: 'scrapebadger',
    name: 'ScrapeBadger',
    tagline: 'Drop-in low-cost TwitterAPI.io alternative',
    category: 'payg',
    pricePer1K: 0.15,
    minMonthlyFee: 0,
    includedCreditsUsd: 0,
    freeTierDesc: '1,000 free credits',
    approxFreeReads: '~1,000 starter credits',
    billingModel: 'PAYG credits (never expire)',
    badge: 'LOWEST PAYG',
    goSlug: 'scrapebadger',
    pros: ['Ultra-low $0.15/1K rate', 'No monthly commitment'],
    bestFor: 'Budget-sensitive scripts migrating from twitterapi.io',
  },
  {
    id: 'socialdata',
    name: 'SocialData',
    tagline: 'Developer-favorite stable Twitter JSON API',
    category: 'payg',
    pricePer1K: 0.2,
    minMonthlyFee: 0,
    includedCreditsUsd: 0,
    freeTierDesc: 'Pay-as-you-go top-up',
    approxFreeReads: 'Pay-as-you-go top-up (no recurring fee)',
    billingModel: 'PAYG ($0.20 / 1K tweets)',
    goSlug: 'socialdata',
    pros: ['Clean JSON schema', 'Credits never expire', 'High rate limits'],
    bestFor: 'Direct REST API replacement for twitterapi.io',
  },
  {
    id: 'scrapingdog',
    name: 'Scrapingdog',
    tagline: 'Fast scraping API with built-in proxy rotation',
    category: 'managed',
    pricePer1K: 1.0,
    minMonthlyFee: 40,
    includedCreditsUsd: 40,
    freeTierDesc: '1,000 free credits',
    approxFreeReads: '1,000 trial API credits',
    billingModel: 'Monthly plans from $40/mo',
    goSlug: 'scrapingdog',
    pros: ['Predictable monthly plans', 'Multi-platform scraping API'],
    bestFor: 'Teams scraping X alongside Google/LinkedIn',
  },
  {
    id: 'scrapingbee',
    name: 'ScrapingBee',
    tagline: 'Headless browser & anti-bot scraping API',
    category: 'managed',
    pricePer1K: 1.25,
    minMonthlyFee: 49,
    includedCreditsUsd: 49,
    freeTierDesc: '1,000 free API calls',
    approxFreeReads: '1,000 trial API credits',
    billingModel: 'Monthly plans from $49/mo',
    goSlug: 'scrapingbee',
    pros: ['JS rendering support', 'Mature developer docs'],
    bestFor: 'General web scraping teams needing X data',
  },
  {
    id: 'brightdata',
    name: 'Bright Data',
    tagline: 'Enterprise-grade X datasets & scraper API',
    category: 'enterprise',
    pricePer1K: 1.5,
    minMonthlyFee: 0,
    includedCreditsUsd: 0,
    freeTierDesc: 'Free trial available',
    approxFreeReads: 'Enterprise free trial available',
    billingModel: 'PAYG ($1.50 / 1K records) or Enterprise',
    badge: 'ENTERPRISE',
    goSlug: 'brightdata',
    pros: ['99.99% SLA & compliance', 'Massive scale & ready datasets'],
    bestFor: 'Enterprise AI training & high-volume analytics',
  },
  {
    id: 'oxylabs',
    name: 'Oxylabs',
    tagline: 'Enterprise web intelligence & custom X pipelines',
    category: 'enterprise',
    pricePer1K: 1.6,
    minMonthlyFee: 49,
    includedCreditsUsd: 49,
    freeTierDesc: '7-day free trial',
    approxFreeReads: '7-day trial quota',
    billingModel: 'From $49/mo or custom enterprise',
    goSlug: 'oxylabs',
    pros: ['Dedicated account manager', 'Enterprise proxy pool'],
    bestFor: 'B2B data teams & compliance-first orgs',
  },
];

export function calculateMonthlyCost(
  provider: Provider,
  tweetsPerMonth: number,
  applyFreeCredits = true
): number {
  const usageCost = (tweetsPerMonth / 1000) * provider.pricePer1K;
  const base = provider.minMonthlyFee > 0 ? Math.max(provider.minMonthlyFee, usageCost) : usageCost;
  if (applyFreeCredits && provider.id === 'apify') {
    return Number(Math.max(0, base - 5).toFixed(2));
  }
  return Number(base.toFixed(2));
}

export const ENDPOINT_MAPPING = [
  {
    oldEndpoint: '/twitter/tweet/advanced_search',
    socialdata: 'GET https://api.socialdata.tools/twitter/search?query=...',
    apifyInput: '{ "searchTerms": ["..."], "sort": "Latest" }',
  },
  {
    oldEndpoint: '/twitter/user/last_tweets',
    socialdata: 'GET https://api.socialdata.tools/twitter/user/:id/tweets',
    apifyInput: '{ "twitterHandles": ["..."], "maxItems": 100 }',
  },
  {
    oldEndpoint: '/twitter/user/info',
    socialdata: 'GET https://api.socialdata.tools/twitter/user/:username',
    apifyInput: '{ "twitterHandles": ["..."], "maxItems": 1 }',
  },
  {
    oldEndpoint: '/twitter/tweet/replies',
    socialdata: 'GET https://api.socialdata.tools/twitter/tweets/:id/comments',
    apifyInput: '{ "conversationIds": ["..."] }',
  },
];

export const MIGRATION_PATCHES = {
  python: {
    before: `import requests

res = requests.get(
    "https://api.twitterapi.io/twitter/tweet/advanced_search",
    headers={"X-API-Key": "OLD_KEY"},
    params={"query": "openai", "queryType": "Latest"}
)`,
    socialdata: `import requests

res = requests.get(
    "https://api.socialdata.tools/twitter/search",
    headers={"Authorization": "Bearer YOUR_SOCIALDATA_KEY"},
    params={"query": "openai", "type": "Latest"}
)
tweets = res.json()["tweets"]`,
    apify: `import requests

res = requests.post(
    "https://api.apify.com/v2/acts/apidojo~tweet-scraper/run-sync-get-dataset-items",
    params={"token": "YOUR_APIFY_TOKEN"},
    json={"searchTerms": ["openai"], "maxItems": 100, "sort": "Latest"}
)
tweets = res.json()`,
  },
  node: {
    before: `const res = await fetch(
  "https://api.twitterapi.io/twitter/tweet/advanced_search?query=openai",
  { headers: { "X-API-Key": process.env.OLD_KEY } }
);`,
    socialdata: `const res = await fetch(
  "https://api.socialdata.tools/twitter/search?query=openai&type=Latest",
  { headers: { Authorization: \`Bearer \${process.env.SOCIALDATA_KEY}\` } }
);
const { tweets } = await res.json();`,
    apify: `const res = await fetch(
  \`https://api.apify.com/v2/acts/apidojo~tweet-scraper/run-sync-get-dataset-items?token=\${process.env.APIFY_TOKEN}\`,
  {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ searchTerms: ["openai"], maxItems: 100, sort: "Latest" }),
  }
);
const tweets = await res.json();`,
  },
  curl: {
    before: `curl -H "X-API-Key: OLD_KEY" \\
  "https://api.twitterapi.io/twitter/tweet/advanced_search?query=openai"`,
    socialdata: `curl -H "Authorization: Bearer YOUR_SOCIALDATA_KEY" \\
  "https://api.socialdata.tools/twitter/search?query=openai&type=Latest"`,
    apify: `curl -X POST "https://api.apify.com/v2/acts/apidojo~tweet-scraper/run-sync-get-dataset-items?token=YOUR_APIFY_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"searchTerms":["openai"],"maxItems":100,"sort":"Latest"}'`,
  },
} as const;
