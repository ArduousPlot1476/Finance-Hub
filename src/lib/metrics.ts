// Derived financial metrics for the Review screen. These are computed from the
// answers, never asked. Guidance is general information, not personalized advice.

import type { FieldValue, GroupRow, ProfileData } from '../types';

export type Sentiment = 'positive' | 'negative' | 'neutral';

export interface NextMove {
  title: string;
  description: string;
}

export interface Metrics {
  totalAssets: number;
  totalDebt: number;
  netWorth: number;
  debtToIncome: number | null;
  emergencyFundMonths: number | null;
  highInterestDebtCount: number;
  nextMove: NextMove;
}

const HIGH_INTEREST_APR = 8;

// Flatten the nested section structure to a flat field_name -> value map keyed to
// the schema's field_names. This is the shape exported as the user's profile.
export function flattenData(data: ProfileData): Record<string, FieldValue> {
  const flat: Record<string, FieldValue> = {};
  for (const sectionId of Object.keys(data)) {
    const sectionData = data[sectionId];
    for (const fieldName of Object.keys(sectionData)) {
      flat[fieldName] = sectionData[fieldName];
    }
  }
  return flat;
}

function num(value: FieldValue): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function rows(value: FieldValue): GroupRow[] {
  return Array.isArray(value) && typeof value[0] !== 'string' ? (value as GroupRow[]) : [];
}

export function calculateMetrics(data: ProfileData): Metrics {
  const flat = flattenData(data);

  // Total assets
  const cash = num(flat.cash_on_hand);
  const homeValue = num(flat.home_value);
  const vehicleValue = num(flat.vehicle_value);
  const otherAssets = rows(flat.other_assets).reduce((sum, a) => sum + num(a.value), 0);
  const taxableHoldings = rows(flat.taxable_holdings).reduce((sum, h) => sum + num(h.value), 0);
  const totalAssets = cash + homeValue + vehicleValue + otherAssets + taxableHoldings;

  // Total debt
  const debts = rows(flat.debts);
  const totalDebt = debts.reduce((sum, d) => sum + num(d.balance), 0);
  const totalMinPayments = debts.reduce((sum, d) => sum + num(d.min_payment), 0);

  // Net worth
  const netWorth = totalAssets - totalDebt;

  // Debt-to-income (monthly min payments ÷ monthly take-home)
  const monthlyTakeHome = num(flat.primary_income_net);
  const debtToIncome =
    monthlyTakeHome > 0 ? Math.round((totalMinPayments / monthlyTakeHome) * 100) : null;

  // Emergency fund months (emergency balance ÷ monthly essentials)
  const emergencyBalance = num(flat.emergency_fund_balance);
  const essentials = num(flat.essential_expenses);
  const emergencyFundMonths =
    essentials > 0 ? Math.round((emergencyBalance / essentials) * 10) / 10 : null;

  // High-interest debts (APR ≥ 8%)
  const highInterestDebts = debts.filter((d) => num(d.apr) >= HIGH_INTEREST_APR);
  const highInterestDebtCount = highInterestDebts.length;

  return {
    totalAssets,
    totalDebt,
    netWorth,
    debtToIncome,
    emergencyFundMonths,
    highInterestDebtCount,
    nextMove: suggestNextMove(flat, {
      highInterestDebts,
      emergencyFundMonths,
    }),
  };
}

// Sequenced next-move logic from the brief:
// no starter buffer → build buffer · else employer match unused → capture match ·
// else high-interest debt → attack highest APR · else < 3mo emergency fund → build it ·
// else IRA space unused → fund an IRA · else → invest the surplus.
function suggestNextMove(
  flat: Record<string, FieldValue>,
  derived: { highInterestDebts: GroupRow[]; emergencyFundMonths: number | null },
): NextMove {
  const hasStarterBuffer = flat.has_starter_buffer === true;
  const hasEmployerPlan = flat.has_employer_plan === true;
  const employerMatch = flat.employer_match;
  const contrib = num(flat.current_401k_contrib);
  const { highInterestDebts, emergencyFundMonths } = derived;

  if (!hasStarterBuffer) {
    return {
      title: 'Build a $500–$1,000 starter buffer',
      description:
        'Before tackling anything else, put a small cushion in savings. This keeps minor surprises from derailing your plan.',
    };
  }

  if (hasEmployerPlan && employerMatch && contrib === 0) {
    return {
      title: 'Capture your employer match',
      description:
        'This is free money. Contribute enough to your employer plan to get the full match — an instant return on every dollar.',
    };
  }

  if (highInterestDebts.length > 0) {
    const highestAPR = Math.max(...highInterestDebts.map((d) => num(d.apr)));
    return {
      title: `Attack your highest-APR debt (${highestAPR}%)`,
      description:
        'High-interest debt grows fast. Put extra money toward the highest rate while paying minimums on the rest.',
    };
  }

  if (emergencyFundMonths !== null && emergencyFundMonths < 3) {
    return {
      title: 'Build your emergency fund to 3–6 months',
      description: `You have ${emergencyFundMonths} month${
        emergencyFundMonths === 1 ? '' : 's'
      } saved. Aim for 3–6 months of essentials before investing heavily.`,
    };
  }

  if (flat.has_ira === 'None') {
    return {
      title: 'Open and fund an IRA',
      description:
        'You have room in tax-advantaged space. A Roth or Traditional IRA — depending on your bracket — is a natural next step.',
    };
  }

  return {
    title: 'Invest your surplus',
    description:
      'You have covered the essentials. Focus on increasing your savings rate and investing for long-term growth.',
  };
}

export function formatCurrency(value: number | null | undefined): string {
  if (value === null || value === undefined) return 'N/A';
  const sign = value < 0 ? '−' : '';
  const abs = Math.abs(value);
  return sign + '$' + abs.toLocaleString('en-US', { maximumFractionDigits: 0 });
}
