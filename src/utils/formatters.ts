import {
  DemandPredictionInput,
  DemandPredictionResult,
  FoodListing,
  QuantityUnit,
} from '../types';

export function formatDateTime(value: string): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShortDate(value: string): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getTimeRemaining(expiresAt: string): {
  label: string;
  isUrgent: boolean;
  isExpired: boolean;
} {
  const target = new Date(expiresAt).getTime();
  if (Number.isNaN(target)) {
    return { label: 'Check pickup window', isUrgent: false, isExpired: false };
  }
  const diffMs = target - Date.now();
  if (diffMs <= 0) {
    return { label: 'Window elapsed', isUrgent: true, isExpired: true };
  }
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  if (hours < 3) {
    return {
      label: `${hours}h ${mins}m left`,
      isUrgent: true,
      isExpired: false,
    };
  }
  if (hours < 24) {
    return {
      label: `${hours}h ${mins}m left`,
      isUrgent: false,
      isExpired: false,
    };
  }
  const days = Math.floor(hours / 24);
  return {
    label: `${days}d ${hours % 24}h left`,
    isUrgent: false,
    isExpired: false,
  };
}

/**
 * Converts mixed kg / meals units into an equivalent kg metric for unified reporting
 * (1 standard institutional meal ≈ 0.42 kg).
 */
export function toEquivalentKg(quantity: number, unit: QuantityUnit): number {
  if (unit === 'kg') return quantity;
  return Math.round(quantity * 0.42 * 10) / 10;
}

export function computeListingKg(listing: FoodListing): number {
  return toEquivalentKg(listing.quantity, listing.unit);
}

/**
 * Deterministic rule-based food demand forecasting algorithm for institutional kitchens.
 * Combines previous demand, actual consumption ratio, expected headcount, day-of-week weighting,
 * and holiday adjustment without claiming a trained neural model.
 */
export function calculateRuleBasedForecast(
  input: DemandPredictionInput
): DemandPredictionResult {
  const dayWeights: Record<DemandPredictionInput['dayOfWeek'], number> = {
    Monday: 1.04,
    Tuesday: 1.02,
    Wednesday: 1.05,
    Thursday: 1.03,
    Friday: 0.98,
    Saturday: 0.86,
    Sunday: 0.82,
  };

  const dayMultiplier = dayWeights[input.dayOfWeek];
  const holidayFactor = input.dayType === 'Holiday' ? 0.72 : 1.0;

  // Baseline consumption per person (~0.45 kg / meal unit equivalent)
  const headcountBaseline = input.customerCount * 0.45;

  // Blend historical consumption (55%), previous day demand (20%), and headcount baseline (25%)
  const safePrevDemand = Math.max(1, input.previousDayDemand);
  const safePrevConsumed = Math.max(0, input.previousConsumption);

  const rawWeightedBase =
    safePrevConsumed * 0.55 + safePrevDemand * 0.2 + headcountBaseline * 0.25;

  const estimatedDemand = Math.max(
    10,
    Math.round(rawWeightedBase * dayMultiplier * holidayFactor)
  );

  // Institutional safety buffer of 6% above estimated demand
  const suggestedPreparation = Math.round(estimatedDemand * 1.06);

  // Historical surplus gap adjusted for the day
  const historicalSurplusRatio = Math.max(
    0.04,
    Math.min(0.35, (safePrevDemand - safePrevConsumed) / safePrevDemand)
  );

  // If kitchen prepares suggested quantity instead of repeating previous over-prep
  const unoptimizedPrep = Math.round(
    Math.max(safePrevDemand, estimatedDemand * (1 + historicalSurplusRatio))
  );
  const estimatedSurplus = Math.max(
    2,
    Math.round(suggestedPreparation - estimatedDemand)
  );
  const wasteReductionPotential = Math.max(
    0,
    Math.round(unoptimizedPrep - suggestedPreparation)
  );

  const utilizationRate = Math.min(
    99,
    Math.round((estimatedDemand / Math.max(1, suggestedPreparation)) * 100)
  );

  const orderedDays: DemandPredictionInput['dayOfWeek'][] = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ];

  const weeklyProjection = orderedDays.map((day) => {
    const w = dayWeights[day];
    const h = day === 'Sunday' && input.dayType === 'Holiday' ? 0.72 : holidayFactor;
    const dVal = Math.max(10, Math.round(rawWeightedBase * w * h));
    const pVal = Math.round(dVal * 1.06);
    return {
      day: day.slice(0, 3),
      projectedDemand: dVal,
      suggestedPrep: pVal,
      projectedSurplus: Math.max(2, pVal - dVal),
    };
  });

  let recommendation =
    'Maintain a lean +6% preparation buffer and pre-alert nearby NGOs if remaining trays exceed 15 kg after peak hours.';
  if (input.dayType === 'Holiday') {
    recommendation =
      'Holiday schedule detected: reduce batch cooking by 28% and switch to staggered small-batch refills to prevent end-of-day surplus.';
  } else if (historicalSurplusRatio > 0.18) {
    recommendation =
      'High historical over-preparation detected (>18% surplus). Adopting the suggested batch quantity can save ~' +
      wasteReductionPotential +
      ' kg immediately.';
  }

  return {
    estimatedDemand,
    estimatedSurplus,
    suggestedPreparation,
    utilizationRate,
    wasteReductionPotential,
    dayMultiplier,
    holidayFactor,
    weeklyProjection,
    recommendation,
  };
}

export function exportDonationsCSV(
  rows: Array<{
    id: string;
    foodName: string;
    category: string;
    donorOrg: string;
    ngoOrg: string;
    quantity: number;
    unit: string;
    status: string;
    date: string;
  }>
): void {
  const headers = [
    'Record ID',
    'Food Item',
    'Category',
    'Donor Organization',
    'NGO Recipient',
    'Quantity',
    'Unit',
    'Status',
    'Updated At',
  ];

  const escapeCsv = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvLines = [
    headers.join(','),
    ...rows.map((r) =>
      [
        r.id,
        r.foodName,
        r.category,
        r.donorOrg,
        r.ngoOrg,
        r.quantity,
        r.unit,
        r.status,
        r.date,
      ]
        .map(escapeCsv)
        .join(',')
    ),
  ];

  const blob = new Blob([csvLines.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `food-redistribution-report-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
