import React from 'react';

interface StatMetricProps {
  label: string;
  value: string | number;
  unit?: string;
  detail?: string;
}

export const StatMetric: React.FC<StatMetricProps> = ({
  label,
  value,
  unit,
  detail,
}) => {
  return (
    <div className="bg-white border border-[#E4E6DF] rounded-xl p-5 flex flex-col justify-between">
      <p className="text-xs font-medium text-[#55665D] tracking-wide">{label}</p>
      <div className="mt-2.5 flex items-baseline gap-1.5">
        <span className="text-2xl sm:text-3xl font-bold text-[#14221B] font-mono tabular-nums tracking-tight">
          {value}
        </span>
        {unit && (
          <span className="text-xs font-medium text-[#55665D]">{unit}</span>
        )}
      </div>
      {detail && (
        <p className="mt-2 text-xs text-[#65756C] border-t border-[#F0F1EC] pt-2">
          {detail}
        </p>
      )}
    </div>
  );
};
