// Review & Export — dashboard-style snapshot of derived metrics, a sequenced
// "suggested next move" callout, and JSON export. Clipboard/download are stubs
// noted for the data-logic handoff.

import { Copy, Download, Lightbulb, RotateCcw } from 'lucide-react';
import { calculateMetrics, flattenData, formatCurrency } from '../lib/metrics';
import type { Sentiment } from '../lib/metrics';
import type { ProfileData } from '../types';

interface ReviewProps {
  data: ProfileData;
  onReset: () => void;
}

export function Review({ data, onReset }: ReviewProps) {
  const m = calculateMetrics(data);
  const flat = flattenData(data);
  const json = JSON.stringify(flat, null, 2);

  // STUB: browser clipboard. Wire to app-level toast / real share in production.
  const handleCopyJSON = () => {
    void navigator.clipboard?.writeText(json);
  };

  // STUB: client-side download. Replace with a real export endpoint if needed.
  const handleDownloadJSON = () => {
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'finance-hub-profile.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    if (window.confirm('Reset all answers? This cannot be undone.')) {
      onReset();
    }
  };

  return (
    <div className="fh-review">
      <div className="fh-card">
        <h2 className="fh-card-title">Your snapshot</h2>
        <p className="fh-card-subtitle">Calculated from your answers</p>

        <div className="fh-stat-grid">
          <StatCard
            label="Net worth"
            value={formatCurrency(m.netWorth)}
            sentiment={m.netWorth >= 0 ? 'positive' : 'negative'}
            sub={m.netWorth >= 0 ? 'Assets exceed debts' : 'Debts exceed assets'}
          />
          <StatCard label="Total assets" value={formatCurrency(m.totalAssets)} sentiment="neutral" />
          <StatCard label="Total debt" value={formatCurrency(m.totalDebt)} sentiment="neutral" />
          <StatCard
            label="Debt-to-income"
            value={m.debtToIncome !== null ? `${m.debtToIncome}%` : 'N/A'}
            sentiment={m.debtToIncome !== null && m.debtToIncome > 40 ? 'negative' : 'neutral'}
            sub="Monthly debt ÷ take-home"
          />
          <StatCard
            label="Emergency fund"
            value={m.emergencyFundMonths !== null ? `${m.emergencyFundMonths} mo` : 'N/A'}
            sentiment={m.emergencyFundMonths !== null && m.emergencyFundMonths >= 3 ? 'positive' : 'neutral'}
            sub="Based on essentials"
          />
          <StatCard
            label="High-interest debts"
            value={String(m.highInterestDebtCount)}
            sentiment={m.highInterestDebtCount > 0 ? 'negative' : 'positive'}
            sub="APR ≥ 8%"
          />
        </div>
      </div>

      <div className="fh-callout guidance">
        <div className="fh-callout-label">
          <Lightbulb aria-hidden="true" />
          Suggested next move
        </div>
        <h3 className="fh-callout-heading">{m.nextMove.title}</h3>
        <p className="fh-callout-body">{m.nextMove.description}</p>
        <p className="fh-callout-disclaimer">General guidance, not personalized financial advice.</p>
      </div>

      <div className="fh-card">
        <h2 className="fh-card-title">Export</h2>
        <p className="fh-card-subtitle">Download or copy your profile data</p>

        <div className="fh-export-actions">
          <button className="fh-btn fh-btn-secondary" onClick={handleCopyJSON}>
            <Copy aria-hidden="true" />
            Copy JSON
          </button>
          <button className="fh-btn fh-btn-secondary" onClick={handleDownloadJSON}>
            <Download aria-hidden="true" />
            Download JSON
          </button>
        </div>

        <pre className="fh-json-preview">{json}</pre>

        <div className="fh-export-reset">
          <button className="fh-btn fh-btn-destructive" onClick={handleReset}>
            <RotateCcw aria-hidden="true" />
            Reset all data
          </button>
        </div>
      </div>
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  sentiment: Sentiment;
  sub?: string;
}

function StatCard({ label, value, sentiment, sub }: StatCardProps) {
  return (
    <div className="fh-stat-card">
      <div className="fh-stat-label">{label}</div>
      <div className={`fh-stat-value ${sentiment}`}>{value}</div>
      {sub && <div className="fh-stat-sub">{sub}</div>}
    </div>
  );
}
