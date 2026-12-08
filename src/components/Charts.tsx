import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from 'recharts';

const CATEGORY_COLORS = [
  '#155E3D',
  '#228B58',
  '#4AA979',
  '#86C5A2',
  '#C29B48',
  '#6E7F76',
];

interface MonthlyDatum {
  month: string;
  donatedKg: number;
  redistributedKg: number;
}

export const MonthlyDonationsChart: React.FC<{ data: MonthlyDatum[] }> = ({
  data,
}) => (
  <div className="w-full h-72">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
        barGap={4}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#E8EAE3" vertical={false} />
        <XAxis
          dataKey="month"
          tick={{ fill: '#55665D', fontSize: 12 }}
          axisLine={{ stroke: '#E4E6DF' }}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: '#55665D', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#FFFFFF',
            borderColor: '#E4E6DF',
            borderRadius: '10px',
            fontSize: '12px',
            color: '#14221B',
          }}
        />
        <Legend
          wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
          iconType="square"
        />
        <Bar
          dataKey="donatedKg"
          name="Surplus Donated (kg eq.)"
          fill="#155E3D"
          radius={[4, 4, 0, 0]}
          maxBarSize={28}
        />
        <Bar
          dataKey="redistributedKg"
          name="Redistributed to NGOs (kg eq.)"
          fill="#74B993"
          radius={[4, 4, 0, 0]}
          maxBarSize={28}
        />
      </BarChart>
    </ResponsiveContainer>
  </div>
);

interface CategoryDatum {
  name: string;
  value: number;
}

export const CategoryDistributionChart: React.FC<{ data: CategoryDatum[] }> = ({
  data,
}) => {
  const safeData = data.filter((d) => d.value > 0);
  if (safeData.length === 0) {
    return (
      <div className="h-72 flex items-center justify-center text-sm text-[#65756C]">
        No category data available yet.
      </div>
    );
  }

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={safeData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="46%"
            innerRadius={52}
            outerRadius={86}
            paddingAngle={2}
          >
            {safeData.map((entry, idx) => (
              <Cell
                key={entry.name}
                fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip
            formatter={(val) => [`${val} kg eq.`, 'Volume']}
            contentStyle={{
              backgroundColor: '#FFFFFF',
              borderColor: '#E4E6DF',
              borderRadius: '10px',
              fontSize: '12px',
            }}
          />
          <Legend
            wrapperStyle={{ fontSize: '12px' }}
            iconType="circle"
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

interface ComparisonDatum {
  metric: string;
  value: number;
}

export const PredictionComparisonChart: React.FC<{
  data: ComparisonDatum[];
}> = ({ data }) => (
  <div className="w-full h-64">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        margin={{ top: 8, right: 16, left: -12, bottom: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#E8EAE3" vertical={false} />
        <XAxis
          dataKey="metric"
          tick={{ fill: '#55665D', fontSize: 11 }}
          axisLine={{ stroke: '#E4E6DF' }}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: '#55665D', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          formatter={(val) => [`${val} kg`, 'Quantity']}
          contentStyle={{
            backgroundColor: '#FFFFFF',
            borderColor: '#E4E6DF',
            borderRadius: '10px',
            fontSize: '12px',
          }}
        />
        <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={44}>
          {data.map((entry, idx) => (
            <Cell
              key={entry.metric}
              fill={
                idx === 4
                  ? '#C29B48'
                  : idx === 3
                    ? '#155E3D'
                    : idx === 2
                      ? '#228B58'
                      : '#86B89D'
              }
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  </div>
);

interface WeeklyTrendDatum {
  day: string;
  projectedDemand: number;
  suggestedPrep: number;
  projectedSurplus: number;
}

export const WeeklyTrendChart: React.FC<{ data: WeeklyTrendDatum[] }> = ({
  data,
}) => (
  <div className="w-full h-64">
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart
        data={data}
        margin={{ top: 8, right: 16, left: -12, bottom: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#E8EAE3" vertical={false} />
        <XAxis
          dataKey="day"
          tick={{ fill: '#55665D', fontSize: 12 }}
          axisLine={{ stroke: '#E4E6DF' }}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: '#55665D', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#FFFFFF',
            borderColor: '#E4E6DF',
            borderRadius: '10px',
            fontSize: '12px',
          }}
        />
        <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '6px' }} />
        <Area
          type="monotone"
          dataKey="suggestedPrep"
          name="Suggested Prep (kg)"
          stroke="#155E3D"
          fill="#155E3D"
          fillOpacity={0.12}
          strokeWidth={2}
        />
        <Area
          type="monotone"
          dataKey="projectedDemand"
          name="Estimated Demand (kg)"
          stroke="#2E9E66"
          fill="#2E9E66"
          fillOpacity={0.08}
          strokeWidth={2}
        />
      </AreaChart>
    </ResponsiveContainer>
  </div>
);
