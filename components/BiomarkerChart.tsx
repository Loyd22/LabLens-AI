'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface BiomarkerData {
  name: string;
  value: number;
  unit: string;
  referenceMin?: number;
  referenceMax?: number;
  status: string;
  changePercent?: number;
  trend: string;
  reportDate: string;
}

interface BiomarkerChartProps {
  biomarkerName: string;
  data: BiomarkerData[];
  referenceMin?: number;
  referenceMax?: number;
}

export default function BiomarkerChart({ biomarkerName, data, referenceMin, referenceMax }: BiomarkerChartProps) {
  if (data.length < 2) {
    return (
      <div className="bg-white p-4 rounded-lg border">
        <h3 className="font-medium text-gray-900 mb-2">{biomarkerName}</h3>
        <p className="text-gray-500 text-sm">Not enough data points for trend visualization</p>
      </div>
    );
  }

  const chartData = data.map(item => ({
    date: new Date(item.reportDate).toLocaleDateString(),
    value: item.value,
    status: item.status,
    changePercent: item.changePercent
  }));

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'IMPROVING': return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'DECLINING': return <TrendingDown className="h-4 w-4 text-red-500" />;
      case 'STABLE': return <Minus className="h-4 w-4 text-gray-500" />;
      default: return <Minus className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'NORMAL': return '#10b981';
      case 'HIGH': return '#f59e0b';
      case 'LOW': return '#3b82f6';
      case 'CRITICAL_HIGH': return '#ef4444';
      case 'CRITICAL_LOW': return '#8b5cf6';
      default: return '#6b7280';
    }
  };

  const latestData = data[data.length - 1];
  const previousData = data[data.length - 2];

  return (
    <div className="bg-white p-4 rounded-lg border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-medium text-gray-900">{biomarkerName}</h3>
        <div className="flex items-center gap-2">
          {getTrendIcon(latestData.trend)}
          {latestData.changePercent && (
            <span className={`text-sm font-medium ${
              latestData.changePercent > 0 ? 'text-green-600' : 
              latestData.changePercent < 0 ? 'text-red-600' : 'text-gray-600'
            }`}>
              {latestData.changePercent > 0 ? '+' : ''}{latestData.changePercent.toFixed(1)}%
            </span>
          )}
        </div>
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              angle={-45}
              textAnchor="end"
              height={60}
            />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip 
              formatter={(value: number, name: string) => [
                `${value} ${latestData.unit}`, 
                biomarkerName
              ]}
              labelFormatter={(label) => `Date: ${label}`}
            />
            <Legend />
            
            {/* Reference range lines */}
            {referenceMin && (
              <Line
                type="monotone"
                dataKey={() => referenceMin}
                stroke="#ef4444"
                strokeDasharray="5 5"
                strokeWidth={2}
                dot={false}
                name={`Min Reference (${referenceMin})`}
              />
            )}
            {referenceMax && (
              <Line
                type="monotone"
                dataKey={() => referenceMax}
                stroke="#ef4444"
                strokeDasharray="5 5"
                strokeWidth={2}
                dot={false}
                name={`Max Reference (${referenceMax})`}
              />
            )}
            
            {/* Main data line */}
            <Line
              type="monotone"
              dataKey="value"
              stroke={getStatusColor(latestData.status)}
              strokeWidth={3}
              dot={{ fill: getStatusColor(latestData.status), strokeWidth: 2, r: 4 }}
              name={biomarkerName}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-gray-600">Latest:</span>
          <span className="ml-2 font-medium">
            {latestData.value} {latestData.unit}
          </span>
        </div>
        <div>
          <span className="text-gray-600">Previous:</span>
          <span className="ml-2 font-medium">
            {previousData.value} {previousData.unit}
          </span>
        </div>
      </div>
    </div>
  );
}
