# IPO Lens — Mobile-first Indian IPO Analyzer

A phone-first Next.js web app. Enter only an Indian IPO or company name; the app researches the IPO and returns a sourced report with separate Listing Gain and Fundamental Quality scores, an Apply/Avoid/Wait view, and risk flags. It automatically determines whether the issue is Mainboard or SME where the available sources make that clear.

## Important: using it on your phone

The interface is optimized for Android/iPhone screens and can be installed on the home screen after deployment. The app itself needs to run on a hosted server; opening the source ZIP on a phone will not start the live analyzer.

### Easiest way to make it available on your phone

1. Extract the ZIP and upload the project to a private GitHub repository (or import the project into a supported online development workspace).
2. Import that repository into Vercel.
3. In Vercel → Project Settings → Environment Variables, add `OPENAI_API_KEY` with your API key. Do not expose it in client-side code.
4. Deploy. Open the generated Vercel URL in Chrome on your phone.
5. In Chrome, tap ⋮ → **Add to Home screen** (or **Install app**, if shown). IPO Lens will then open like an app.

## Requirements
- Node.js 20.9 or newer for local development
- An OpenAI API key with API billing enabled

## Local development

```bash
npm install
```

Create `.env.local` in the project root:

```env
OPENAI_API_KEY=your_actual_api_key
```

Then run:

```bash
npm run dev
```

Open `http://localhost:3000`.

## How it works
- The browser sends only the IPO/company name to `/api/analyze`.
- The server calls the OpenAI Responses API with hosted web search and requests a sourced, structured report.
- Recent analyses are saved in local storage on that device only.
- Reports include copy and print/PDF controls.
- A web app manifest is included for adding the deployed app to a phone home screen.

## Important notes
- API usage is billed separately by OpenAI. Web search and model usage may incur costs.
- The app is a research assistant, not a broker or exchange feed. Verify critical numbers against the RHP, SEBI, NSE/BSE and registrar before applying.
- Search results can be incomplete or conflicting. The report prompt instructs the model to flag unavailable or conflicting data rather than invent figures.
- This app does not submit IPO applications, fetch broker holdings, or sync analysis history across devices.
