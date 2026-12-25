import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import {
  DATA_VERIFIED_DATE,
  ENDPOINT_MAPPING,
  MIGRATION_PATCHES,
  PROVIDERS,
  SITE_URL,
  calculateMonthlyCost,
} from './data.js';

export function registerToolsAndResources(server: McpServer): void {
  // 1. calculate_x_api_cost
  server.tool(
    'calculate_x_api_cost',
    'Calculate exact monthly and annual Twitter / X API costs across 8 verified 2026 providers (Official X API vs Apify, ScrapeBadger, SocialData, Scrapingdog, ScrapingBee, Bright Data, Oxylabs) with savings breakdown.',
    {
      tweets_per_month: z
        .number()
        .int()
        .min(1000)
        .max(100_000_000)
        .describe('Estimated number of tweets read per month (e.g., 100000 for 100K/mo).'),
      category: z
        .enum(['all', 'payg', 'managed', 'enterprise'])
        .default('all')
        .describe('Filter third-party alternatives by billing/infrastructure category.'),
      apply_free_credits: z
        .boolean()
        .default(true)
        .describe('If true, deducts Apify $5/mo recurring free platform credit.'),
    },
    async ({ tweets_per_month, category, apply_free_credits }) => {
      const official = PROVIDERS.find((p) => p.id === 'official-x')!;
      const officialMonthly = calculateMonthlyCost(official, tweets_per_month, false);

      const alternatives = PROVIDERS.filter((p) => {
        if (p.category === 'official') return false;
        return category === 'all' ? true : p.category === category;
      })
        .map((p) => {
          const monthlyUsd = calculateMonthlyCost(p, tweets_per_month, apply_free_credits);
          const monthlySavings = Number(Math.max(0, officialMonthly - monthlyUsd).toFixed(2));
          const savingsPct =
            officialMonthly > 0 ? Number(((monthlySavings / officialMonthly) * 100).toFixed(1)) : 0;
          return {
            id: p.id,
            name: p.name,
            category: p.category,
            pricePer1K: p.pricePer1K,
            minMonthlyFee: p.minMonthlyFee,
            monthlyUsd,
            annualUsd: Number((monthlyUsd * 12).toFixed(2)),
            monthlySavingsVsOfficialUsd: monthlySavings,
            savingsPercentVsOfficial: savingsPct,
            freeTier: p.freeTierDesc,
            tryUrl: `${SITE_URL}/go/${p.goSlug}`,
          };
        })
        .sort((a, b) => a.monthlyUsd - b.monthlyUsd);

      const cheapest = alternatives[0];
      const payload = {
        verifiedDate: DATA_VERIFIED_DATE,
        tweetsPerMonth: tweets_per_month,
        filter: category,
        applyFreeCredits: apply_free_credits,
        officialBaseline: {
          name: official.name,
          monthlyUsd: officialMonthly,
          annualUsd: Number((officialMonthly * 12).toFixed(2)),
          billingModel: official.billingModel,
        },
        quickVerdict: {
          cheapestProvider: cheapest?.name ?? null,
          cheapestMonthlyUsd: cheapest?.monthlyUsd ?? null,
          maxMonthlySavingsUsd: cheapest?.monthlySavingsVsOfficialUsd ?? 0,
          maxSavingsPercent: cheapest?.savingsPercentVsOfficial ?? 0,
        },
        rankedAlternatives: alternatives,
        interactiveCalculatorUrl: `${SITE_URL}/`,
      };

      return {
        content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
      };
    }
  );

  // 2. compare_x_api_providers
  server.tool(
    'compare_x_api_providers',
    'Return the full verified 2026 Twitter Scraping API & Official X API provider matrix (pricing per 1K, min monthly fee, free tier, pros, and best use cases).',
    {
      category: z
        .enum(['all', 'official', 'payg', 'managed', 'enterprise'])
        .default('all')
        .describe('Optional category filter.'),
    },
    async ({ category }) => {
      const list = PROVIDERS.filter((p) => (category === 'all' ? true : p.category === category)).map(
        (p) => ({
          id: p.id,
          name: p.name,
          category: p.category,
          badge: p.badge ?? null,
          pricePer1KUsd: p.pricePer1K,
          minMonthlyFeeUsd: p.minMonthlyFee,
          freeTier: p.freeTierDesc,
          billingModel: p.billingModel,
          pros: p.pros,
          bestFor: p.bestFor,
          url: `${SITE_URL}/go/${p.goSlug}`,
        })
      );

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                verifiedDate: DATA_VERIFIED_DATE,
                count: list.length,
                providers: list,
                source: `${SITE_URL}/#compare`,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // 3. get_twitterapi_io_migration_patch
  server.tool(
    'get_twitterapi_io_migration_patch',
    'Generate drop-in Before/After code patches and endpoint mappings to migrate broken twitterapi.io scripts (HTTP 410 Gone since Dec 19, 2026) to Apify or SocialData.',
    {
      language: z
        .enum(['python', 'node', 'curl'])
        .default('python')
        .describe('Target language for the migration snippet.'),
      target_provider: z
        .enum(['apify', 'socialdata'])
        .default('apify')
        .describe('Replacement provider: apify (managed/no-code) or socialdata (drop-in REST JSON).'),
    },
    async ({ language, target_provider }) => {
      const snippet = MIGRATION_PATCHES[language];
      const payload = {
        incident: 'twitterapi.io permanently returned HTTP 410 Gone starting 2026-12-19',
        language,
        targetProvider: target_provider,
        beforeCode: snippet.before,
        afterCode: snippet[target_provider],
        endpointMapping: ENDPOINT_MAPPING,
        providerSignupUrl: `${SITE_URL}/go/${target_provider}`,
        fullMigrationGuideUrl: `${SITE_URL}/migrate-from-twitterapi-io/`,
      };

      return {
        content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
      };
    }
  );

  // 4. check_x_api_free_tier
  server.tool(
    'check_x_api_free_tier',
    'Audit what is actually free for X / Twitter API in 2026: Official X write-only limits vs free read credits on Apify, ScrapeBadger, Scrapingdog, ScrapingBee, and Oxylabs.',
    {},
    async () => {
      const freeTierSummary = PROVIDERS.map((p) => ({
        id: p.id,
        name: p.name,
        freeTier: p.freeTierDesc,
        approxFreeReads: p.approxFreeReads,
        paidRatePer1KUsd: p.pricePer1K,
        claimUrl: `${SITE_URL}/go/${p.goSlug}`,
      }));

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                verifiedDate: DATA_VERIFIED_DATE,
                summary:
                  'Official X API Free tier is strictly write-only with unusable read quotas. For free tweet reads, Apify provides $5/mo recurring free credit (~12,500 tweets/mo on Tweet Scraper V2).',
                providers: freeTierSummary,
                guideUrl: `${SITE_URL}/x-api-free-tier/`,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // 5. recommend_x_api_provider
  server.tool(
    'recommend_x_api_provider',
    'Recommend the optimal Twitter / X API provider based on monthly tweet volume, workflow type, and whether write/post or OAuth actions are required.',
    {
      tweets_per_month: z.number().int().min(1000).max(100_000_000),
      use_case: z
        .enum(['side_project', 'indie_saas', 'ai_agent', 'enterprise', 'posting'])
        .describe('Primary application workload.'),
      needs_write_access: z
        .boolean()
        .default(false)
        .describe('Set true if the app must post tweets, reply, DM, or use Sign in with X.'),
    },
    async ({ tweets_per_month, use_case, needs_write_access }) => {
      let primaryId = 'apify';
      let runnerUpId = 'socialdata';
      let rationale = '';

      if (needs_write_access || use_case === 'posting') {
        primaryId = 'official-x';
        runnerUpId = 'apify';
        rationale =
          'Third-party scrapers are read-only. Write/post endpoints and OAuth require Official X API. You can still offload heavy read volume to Apify or SocialData to save 90%+ on read bills.';
      } else if (use_case === 'enterprise' || tweets_per_month >= 3_000_000) {
        primaryId = 'brightdata';
        runnerUpId = 'oxylabs';
        rationale =
          'At enterprise scale (3M+ tweets/mo) or compliance-first workloads, Bright Data provides 99.99% SLA, ready-made datasets, and predictable scaling without proxy ops.';
      } else if (use_case === 'ai_agent' || use_case === 'side_project') {
        primaryId = 'apify';
        runnerUpId = 'scrapebadger';
        rationale =
          'Apify includes $5/mo free platform credit (~12.5K tweets/mo free) plus native webhooks, n8n, and MCP integrations. For raw lowest cost per 1K, ScrapeBadger ($0.15/1K) is the runner-up.';
      } else {
        primaryId = 'socialdata';
        runnerUpId = 'apify';
        rationale =
          'For Indie SaaS replacing twitterapi.io REST endpoints, SocialData ($0.20/1K, non-expiring credits, clean JSON) offers the fastest drop-in migration; Apify is best if you prefer managed scheduling.';
      }

      const primary = PROVIDERS.find((p) => p.id === primaryId)!;
      const runnerUp = PROVIDERS.find((p) => p.id === runnerUpId)!;
      const official = PROVIDERS.find((p) => p.id === 'official-x')!;

      const officialCost = calculateMonthlyCost(official, tweets_per_month, false);
      const primaryCost = calculateMonthlyCost(primary, tweets_per_month, true);
      const runnerUpCost = calculateMonthlyCost(runnerUp, tweets_per_month, true);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                verifiedDate: DATA_VERIFIED_DATE,
                input: { tweets_per_month, use_case, needs_write_access },
                recommendation: {
                  provider: primary.name,
                  estimatedMonthlyUsd: primaryCost,
                  officialXBaselineMonthlyUsd: officialCost,
                  rationale,
                  tryUrl: `${SITE_URL}/go/${primary.goSlug}`,
                },
                runnerUp: {
                  provider: runnerUp.name,
                  estimatedMonthlyUsd: runnerUpCost,
                  tryUrl: `${SITE_URL}/go/${runnerUp.goSlug}`,
                },
                calculatorUrl: `${SITE_URL}/`,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // Resource: Full 2026 Verified Pricing Index JSON
  server.resource(
    'pricing-index-2026',
    'xapis://pricing-index/2026',
    {
      description: 'Complete verified 2026 Twitter / X API pricing dataset from XAPIs.fyi',
      mimeType: 'application/json',
    },
    async () => ({
      contents: [
        {
          uri: 'xapis://pricing-index/2026',
          mimeType: 'application/json',
          text: JSON.stringify(
            {
              source: `${SITE_URL}/`,
              verifiedDate: DATA_VERIFIED_DATE,
              providers: PROVIDERS,
              endpointMapping: ENDPOINT_MAPPING,
            },
            null,
            2
          ),
        },
      ],
    })
  );
}
