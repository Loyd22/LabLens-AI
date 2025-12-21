'use client';

import { TrendingUp, TrendingDown, Minus, AlertTriangle, CheckCircle } from 'lucide-react';

interface Biomarker {
  id: string;
  name: string;
  value: number;
  unit: string;
  referenceMin?: number;
  referenceMax?: number;
  status: string;
  category: string;
  changePercent?: number;
  trend: string;
}

interface BiomarkerCardProps {
  biomarker: Biomarker;
}

export default function BiomarkerCard({ biomarker }: BiomarkerCardProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'NORMAL': 
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'HIGH': 
      case 'LOW': 
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case 'CRITICAL_HIGH': 
      case 'CRITICAL_LOW': 
        return <AlertTriangle className="h-5 w-5 text-red-500" />;
      default: 
        return <Minus className="h-5 w-5 text-gray-500" />;
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'IMPROVING': 
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'DECLINING': 
        return <TrendingDown className="h-4 w-4 text-red-500" />;
      case 'STABLE': 
        return <Minus className="h-4 w-4 text-gray-500" />;
      default: 
        return <Minus className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'NORMAL': return 'border-green-200 bg-green-50';
      case 'HIGH': 
      case 'LOW': return 'border-yellow-200 bg-yellow-50';
      case 'CRITICAL_HIGH': 
      case 'CRITICAL_LOW': return 'border-red-200 bg-red-50';
      default: return 'border-gray-200 bg-gray-50';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'NORMAL': return 'Normal';
      case 'HIGH': return 'High';
      case 'LOW': return 'Low';
      case 'CRITICAL_HIGH': return 'Critically High';
      case 'CRITICAL_LOW': return 'Critically Low';
      default: return 'Unknown';
    }
  };

  const isInRange = (value: number, min?: number, max?: number) => {
    if (min === undefined || max === undefined) return true;
    return value >= min && value <= max;
  };

  return (
    <div className={`p-4 rounded-lg border-2 ${getStatusColor(biomarker.status)}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          {getStatusIcon(biomarker.status)}
          <div>
            <h3 className="font-medium text-gray-900">{biomarker.name}</h3>
            <p className="text-sm text-gray-600">{biomarker.category}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {getTrendIcon(biomarker.trend)}
          {biomarker.changePercent !== undefined && (
            <span className={`text-sm font-medium ${
              biomarker.changePercent > 0 ? 'text-green-600' : 
              biomarker.changePercent < 0 ? 'text-red-600' : 'text-gray-600'
            }`}>
              {biomarker.changePercent > 0 ? '+' : ''}{biomarker.changePercent.toFixed(1)}%
            </span>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-2xl font-bold text-gray-900">
            {biomarker.value}
          </span>
          <span className="text-sm text-gray-600">{biomarker.unit}</span>
        </div>

        {biomarker.referenceMin !== undefined && biomarker.referenceMax !== undefined && (
          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Reference Range:</span>
              <span className="font-medium">
                {biomarker.referenceMin} - {biomarker.referenceMax} {biomarker.unit}
              </span>
            </div>
            
            {/* Visual range indicator */}
            <div className="relative h-2 bg-gray-200 rounded-full">
              <div 
                className="absolute h-2 bg-green-400 rounded-full"
                style={{
                  left: '0%',
                  width: '100%'
                }}
              />
              <div 
                className="absolute h-2 bg-gray-300 rounded-full"
                style={{
                  left: '0%',
                  width: '100%'
                }}
              />
              <div 
                className={`absolute top-0 h-2 w-1 rounded-full ${
                  isInRange(biomarker.value, biomarker.referenceMin, biomarker.referenceMax)
                    ? 'bg-green-600' 
                    : 'bg-red-600'
                }`}
                style={{
                  left: `${Math.min(100, Math.max(0, 
                    ((biomarker.value - biomarker.referenceMin) / 
                     (biomarker.referenceMax - biomarker.referenceMin)) * 100
                  ))}%`,
                  transform: 'translateX(-50%)'
                }}
              />
            </div>
          </div>
        )}

        <div className="flex justify-between items-center text-sm">
          <span className="text-gray-600">Status:</span>
          <span className={`font-medium ${
            biomarker.status === 'NORMAL' ? 'text-green-600' :
            biomarker.status === 'HIGH' || biomarker.status === 'LOW' ? 'text-yellow-600' :
            'text-red-600'
          }`}>
            {getStatusText(biomarker.status)}
          </span>
        </div>
      </div>
    </div>
  );
}
