'use client';

import { FormEvent, useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';

type Saved = { name: string; report: string; researchedAt: string };

export default function Home() {
  const [ipoName, setIpoName] = useState('');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState('');
  const [error, setError] = useState('');
  const [researchedAt, setResearchedAt] = useState('');
  const [history, setHistory] = useState<Saved[]>([]);

  useEffect(() => {
    try { setHistory(JSON.parse(localStorage.getItem('ipo-lens-history') || '[]')); } catch { setHistory([]); }
  }, []);

  async function analyze(e: FormEvent) {
    e.preventDefault();
    if (!ipoName.trim() || loading) return;
    setLoading(true); setError(''); setReport(''); setResearchedAt('');
    try {
      const res = await fetch('/api/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ipoName }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Analysis failed.');
      setReport(data.report); setResearchedAt(data.researchedAt);
      const item = { name: ipoName.trim(), report: data.report, researchedAt: data.researchedAt };
      const next = [item, ...history.filter(h => h.name.toLowerCase() !== item.name.toLowerCase())].slice(0, 12);
      setHistory(next); localStorage.setItem('ipo-lens-history', JSON.stringify(next));
    } catch (err) { setError(err instanceof Error ? err.message : 'Something went wrong.'); }
    finally { setLoading(false); }
  }

  function loadSaved(item: Saved) { setIpoName(item.name); setReport(item.report); setResearchedAt(item.researchedAt); setError(''); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function clearHistory() { setHistory([]); localStorage.removeItem('ipo-lens-history'); }

  return (
    <main className="shell">
      <nav className="nav"><a className="brand" href="#top"><span className="brand-mark">I</span> IPO<span>Lens</span></a><div className="nav-right"><span className="live-dot"/> LIVE RESEARCH <span className="nav-pill">INDIA</span></div></nav>
      <section className="hero" id="top">
        <div className="eyebrow"><span/> YOUR IPO RESEARCH DESK</div>
        <h1>One name. <em>Complete</em><br/>IPO intelligence.</h1>
        <p className="hero-copy">Research Indian IPOs for listing gains — with the numbers, risks and a clear decision in one report.</p>
        <form className="search-card" onSubmit={analyze}>
          <label htmlFor="ipo">IPO OR COMPANY NAME</label>
          <div className="search-row"><input id="ipo" value={ipoName} onChange={e => setIpoName(e.target.value)} placeholder="Enter IPO name, e.g. Tata Capital" autoComplete="off" inputMode="search" enterKeyHint="search"/><button disabled={loading || !ipoName.trim()}>{loading ? <><span className="spinner"/> Researching</> : <>Analyse IPO <span>↗</span></>}</button></div>
          <div className="search-foot"><span><i/> Live web research enabled</span><span>Live research · May take 30–90 seconds</span></div>
        </form>
        {error && <div className="error">{error}</div>}
        {loading && <div className="loading-panel"><div className="loader-line"><span/></div><strong>Building your IPO report</strong><p>Checking filings, financials, valuation, subscription data and risk factors. This can take a little while.</p></div>}
      </section>
      {!report && !loading && <section className="framework">
        <div className="section-kicker">WHAT YOU GET</div><h2>Two scores. One clear decision.</h2>
        <div className="feature-grid">
          <article className="feature"><div className="feature-icon orange">↗</div><h3>Listing Gain Score</h3><p>Demand, QIB/NII subscription, valuation, issue size, market mood and listing setup.</p><b>Built for listing-day decisions</b></article>
          <article className="feature"><div className="feature-icon blue">◈</div><h3>Fundamental Quality</h3><p>Revenue, margins, cash flow, debt, business strength, governance and red flags.</p><b>Quality beneath the hype</b></article>
          <article className="feature"><div className="feature-icon green">✓</div><h3>Red-flag override</h3><p>Serious risks can outweigh heavy subscription. A popular IPO is not automatically a good IPO.</p><b>Risk before excitement</b></article>
        </div>
        <div className="verdict-strip"><span className="strip-label">THE OUTPUT</span><span className="verdict apply">APPLY</span><span className="verdict wait">WAIT</span><span className="verdict avoid">AVOID</span><span className="strip-note">No GMP dependency. No guaranteed listing predictions.</span></div>
      </section>}
      {report && <section className="report-wrap">
        <div className="report-top"><div><div className="section-kicker">RESEARCH REPORT</div><h2>{ipoName}</h2><p>Research generated {researchedAt ? new Date(researchedAt).toLocaleString('en-IN') : ''}</p></div><div className="report-actions"><button className="secondary" onClick={() => navigator.clipboard.writeText(report)}>Copy report</button><button className="secondary" onClick={() => window.print()}>Print / PDF</button></div></div>
        <article className="markdown-report"><ReactMarkdown components={{ a: ({ ...props }) => <a {...props} target="_blank" rel="noreferrer" /> }}>{report}</ReactMarkdown></article>
      </section>}
      <section className="history-section">
        <div className="history-head"><div><div className="section-kicker">YOUR WORKSPACE</div><h2>Recent analyses</h2></div>{history.length > 0 && <button className="text-button" onClick={clearHistory}>Clear history</button>}</div>
        {history.length ? <div className="history-list">{history.map((item, i) => <button className="history-item" key={item.name + i} onClick={() => loadSaved(item)}><span className="history-symbol">↗</span><span className="history-name">{item.name}<small>{new Date(item.researchedAt).toLocaleDateString('en-IN')}</small></span><span className="history-open">Open report ↗</span></button>)}</div> : <p className="empty-history">Your IPO reports will appear here on this device.</p>}
      </section>
      <footer><span className="brand small"><span className="brand-mark">I</span> IPO<span>Lens</span></span><span>Research assistant · Not investment advice</span></footer>
    </main>
  );
}
