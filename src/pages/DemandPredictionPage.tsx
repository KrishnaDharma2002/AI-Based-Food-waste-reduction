import React, { useMemo, useState } from 'react';
import {
  PredictionComparisonChart,
  WeeklyTrendChart,
} from '../components/Charts';
import { StatMetric } from '../components/StatMetric';
import { DemandPredictionInput } from '../types';
import { calculateRuleBasedForecast } from '../utils/formatters';

const DAYS_OF_WEEK: DemandPredictionInput['dayOfWeek'][] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const PRESETS: Array<{ label: string; data: DemandPredictionInput }> = [
  {
    label: 'Weekday Hostel Mess',
    data: {
      previousDayDemand: 240,
      customerCount: 520,
      dayOfWeek: 'Wednesday',
      dayType: 'Normal Day',
      previousConsumption: 218,
    },
  },
  {
    label: 'Weekend Holiday',
    data: {
      previousDayDemand: 210,
      customerCount: 310,
      dayOfWeek: 'Sunday',
      dayType: 'Holiday',
      previousConsumption: 145,
    },
  },
  {
    label: 'Hotel Banquet Day',
    data: {
      previousDayDemand: 320,
      customerCount: 680,
      dayOfWeek: 'Friday',
      dayType: 'Normal Day',
      previousConsumption: 275,
    },
  },
];

export const DemandPredictionPage: React.FC = () => {
  const [input, setInput] = useState<DemandPredictionInput>(PRESETS[0].data);

  const forecast = useMemo(() => calculateRuleBasedForecast(input), [input]);

  const comparisonData = useMemo(
    () => [
      { metric: 'Prev Demand', value: input.previousDayDemand },
      { metric: 'Prev Consumed', value: input.previousConsumption },
      { metric: 'Est. Demand', value: forecast.estimatedDemand },
      { metric: 'Suggested Prep', value: forecast.suggestedPreparation },
      { metric: 'Est. Surplus', value: forecast.estimatedSurplus },
    ],
    [input, forecast]
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#155E3D]">
            Deterministic Rule-Based Kitchen Planning Model
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#14221B] tracking-tight">
            Food Demand &amp; Surplus Prediction
          </h2>
          <p className="mt-1 text-sm text-[#55665D] max-w-2xl">
            Calculate optimal kitchen batch quantities using historical
            consumption, expected headcount, day-of-week weighting, and holiday
            factors to minimize over-preparation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EDEFE8] rounded-lg self-start">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setInput(preset.data)}
              className="px-3 py-1.5 text-xs font-semibold text-[#44544C] hover:bg-white hover:text-[#155E3D] rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Inputs on Left, Live Forecast Outputs on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Form */}
        <div className="lg:col-span-4 bg-white border border-[#E4E6DF] rounded-xl p-6 space-y-4">
          <h3 className="font-display text-base font-semibold text-[#14221B]">
            Kitchen Parameters
          </h3>

          <div>
            <label
              htmlFor="pred-prev-demand"
              className="block text-xs font-medium text-[#34443C] mb-1.5"
            >
              Previous Day&apos;s Food Demand (kg)
            </label>
            <input
              id="pred-prev-demand"
              type="number"
              min="10"
              max="5000"
              value={input.previousDayDemand}
              onChange={(e) =>
                setInput({
                  ...input,
                  previousDayDemand: Math.max(1, Number(e.target.value) || 0),
                })
              }
              className="w-full px-3.5 py-2.5 bg-white border border-[#D4D8CE] rounded-lg text-sm font-mono text-[#14221B] focus:outline-none focus:border-[#155E3D]"
            />
          </div>

          <div>
            <label
              htmlFor="pred-prev-cons"
              className="block text-xs font-medium text-[#34443C] mb-1.5"
            >
              Previous Food Consumption (kg)
            </label>
            <input
              id="pred-prev-cons"
              type="number"
              min="0"
              max="5000"
              value={input.previousConsumption}
              onChange={(e) =>
                setInput({
                  ...input,
                  previousConsumption: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-full px-3.5 py-2.5 bg-white border border-[#D4D8CE] rounded-lg text-sm font-mono text-[#14221B] focus:outline-none focus:border-[#155E3D]"
            />
          </div>

          <div>
            <label
              htmlFor="pred-customers"
              className="block text-xs font-medium text-[#34443C] mb-1.5"
            >
              Number of Students / Customers
            </label>
            <input
              id="pred-customers"
              type="number"
              min="10"
              max="10000"
              value={input.customerCount}
              onChange={(e) =>
                setInput({
                  ...input,
                  customerCount: Math.max(10, Number(e.target.value) || 0),
                })
              }
              className="w-full px-3.5 py-2.5 bg-white border border-[#D4D8CE] rounded-lg text-sm font-mono text-[#14221B] focus:outline-none focus:border-[#155E3D]"
            />
          </div>

          <div>
            <label
              htmlFor="pred-day"
              className="block text-xs font-medium text-[#34443C] mb-1.5"
            >
              Day of the Week
            </label>
            <select
              id="pred-day"
              value={input.dayOfWeek}
              onChange={(e) =>
                setInput({
                  ...input,
                  dayOfWeek: e.target.value as DemandPredictionInput['dayOfWeek'],
                })
              }
              className="w-full px-3.5 py-2.5 bg-white border border-[#D4D8CE] rounded-lg text-sm text-[#14221B] focus:outline-none focus:border-[#155E3D]"
            >
              {DAYS_OF_WEEK.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-medium text-[#34443C] mb-1.5">
              Day Classification
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F2F4EE] rounded-lg">
              {(['Normal Day', 'Holiday'] as const).map((dt) => (
                <button
                  key={dt}
                  type="button"
                  onClick={() => setInput({ ...input, dayType: dt })}
                  className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    input.dayType === dt
                      ? 'bg-white text-[#155E3D] shadow-sm'
                      : 'text-[#55665D] hover:text-[#14221B]'
                  }`}
                >
                  {dt}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#F0F1EC] text-xs text-[#55665D] space-y-1">
            <p>
              Day weight factor:{' '}
              <span className="font-mono font-semibold text-[#14221B]">
                {forecast.dayMultiplier.toFixed(2)}x
              </span>
            </p>
            <p>
              Holiday adjustment:{' '}
              <span className="font-mono font-semibold text-[#14221B]">
                {forecast.holidayFactor.toFixed(2)}x
              </span>
            </p>
          </div>
        </div>

        {/* Outputs & Charts */}
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatMetric
              label="Estimated Food Demand"
              value={forecast.estimatedDemand}
              unit="kg"
              detail={`${forecast.utilizationRate}% expected utilization`}
            />
            <StatMetric
              label="Suggested Prep Quantity"
              value={forecast.suggestedPreparation}
              unit="kg"
              detail="Includes 6% operational buffer"
            />
            <StatMetric
              label="Estimated Surplus"
              value={forecast.estimatedSurplus}
              unit="kg"
              detail={`${forecast.wasteReductionPotential} kg waste prevented`}
            />
          </div>

          {/* Operational Guidance */}
          <div className="bg-white border border-[#E4E6DF] rounded-xl p-5">
            <p className="text-xs font-semibold text-[#155E3D]">
              Rule-Based Kitchen Recommendation
            </p>
            <p className="mt-1.5 text-sm text-[#14221B] leading-relaxed">
              {forecast.recommendation}
            </p>
          </div>

          {/* Comparison Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-[#E4E6DF] rounded-xl p-5">
              <h3 className="font-display text-sm font-semibold text-[#14221B]">
                Demand vs. Preparation Comparison
              </h3>
              <p className="text-xs text-[#55665D] mb-4">
                Comparison between yesterday&apos;s figures and today&apos;s
                recommended batch
              </p>
              <PredictionComparisonChart data={comparisonData} />
            </div>

            <div className="bg-white border border-[#E4E6DF] rounded-xl p-5">
              <h3 className="font-display text-sm font-semibold text-[#14221B]">
                7-Day Projected Demand Curve
              </h3>
              <p className="text-xs text-[#55665D] mb-4">
                Weekly preparation vs. demand envelope based on current
                headcount
              </p>
              <WeeklyTrendChart data={forecast.weeklyProjection} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
