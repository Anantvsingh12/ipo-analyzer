import OpenAI from 'openai';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const maxDuration = 120;

export async function POST(req: Request) {
  try {
    const { ipoName } = await req.json();
    if (typeof ipoName !== 'string' || !ipoName.trim()) {
      return NextResponse.json({ error: 'Enter an IPO or company name.' }, { status: 400 });
    }
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ error: 'API key is not configured. Add OPENAI_API_KEY to .env.local and restart the app.' }, { status: 503 });
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const prompt = `You are IPO Lens, a rigorous research analyst focused on Indian IPOs and short-term listing gains. Research the IPO/company named: "${ipoName.trim()}".

You MUST use live web search. Prioritise official RHP/DRHP/prospectus, SEBI, NSE/BSE, company filings, exchange subscription data, then credible financial publications and broker research. State the research date and distinguish verified facts, estimates, and unavailable data. Never invent subscription figures, GMP, dates, valuation, financials, or listing prices. If the name is ambiguous, identify the likely IPO and clearly flag ambiguity; if no IPO is found, say so.

Return a well-structured Markdown report with these exact sections:
# [Company / IPO name]
A compact snapshot table: exchange/board, issue dates/status, price band, issue size, lot size/minimum investment, allotment/listing dates, fresh issue vs OFS. Mark unknown values unavailable.
## Quick verdict
Choose APPLY / AVOID / WAIT / ALREADY CLOSED / NOT AN IPO. Explain specifically for a listing-gain investor. Never suggest chasing after listing as if it were an IPO application.
## Scores
Give two separate scores out of 100: Listing Gain Score and Fundamental Quality Score. Include a compact breakdown table and explain confidence. Listing Gain Score should consider subscription by QIB/NII/retail (include allocation base), valuation, issue size/float, market conditions, sector sentiment and issue structure. Fundamental Quality Score should consider growth, margins, cash flows, debt, business model, governance, customer/supplier concentration and risks. Scores must be evidence-based, not fabricated where data is missing.
## Business overview
## Financial performance
Table with latest 3 financial years where available: revenue, EBITDA, EBITDA margin, PAT, PAT margin, operating cash flow, debt. Mention fiscal year and currency.
## Valuation and peer comparison
Use P/E, EV/EBITDA or relevant metrics and comparable listed peers only where data is reliable. Explain premium/discount.
## Subscription and demand
Latest timestamp, category-wise QIB/NII/retail/employee/overall subscription, and note allocation percentages. If IPO is not open, use historical final subscription and say so. Explain that subscription is not a guaranteed listing predictor.
## Key risks and red-flag override
Call out regulatory, legal, governance, cash-flow, debt, customer concentration, export, litigation and execution risks. If any severe red flag exists, explicitly state whether it overrides a high demand score.
## Listing scenarios
Give conservative/base/optimistic scenarios only if supported by comparable evidence. Do not manufacture a target listing price or imply certainty. If insufficient data, explain why.
## Final decision checklist
State what could change the verdict and what to monitor before close/listing.
## Sources
Provide clickable source links with source names and dates. Cite claims inline using Markdown links. Include official documents where possible.

Methodology: keep the user's goal as listing-day gains, not long-term investing. Mainboard and SME IPOs must be judged separately; flag SME liquidity/lot-size risks. Treat GMP as optional sentiment only and never a core determinant. Severe red flags can override subscription enthusiasm. Do not use a single combined score. Avoid personalized financial advice and include the disclaimer: "I'm not a financial advisor." Keep the report practical and specific. Use INR and Indian number formatting.`;

    const response = await client.responses.create({
      model: 'gpt-6.3-astra',
      reasoning: { effort: 'high' },
      tools: [{ type: 'web_search', search_context_size: 'high' }],
      tool_choice: 'required',
      input: prompt,
      max_output_tokens: 9000,
    });

    return NextResponse.json({ report: response.output_text, researchedAt: new Date().toISOString() });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unexpected error while analysing this IPO.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
