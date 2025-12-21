'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import BiomarkerCard from '@/components/BiomarkerCard';
import BiomarkerChart from '@/components/BiomarkerChart';
import { ArrowLeft, Brain, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
import Link from 'next/link';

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

interface BloodReport {
  id: string;
  reportDate: string;
  patientName?: string;
  labName?: string;
  notes?: string;
  aiAnalysis?: string;
  biomarkers: Biomarker[];
}

export default function ReportDetailPage() {
  const params = useParams();
  const [report, setReport] = useState<BloodReport | null>(null);
  const [historicalData, setHistoricalData] = useState<any[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      fetchReport(params.id as string);
      fetchHistoricalData();
    }
  }, [params.id]);

  const fetchReport = async (reportId: string) => {
    try {
      const response = await fetch(`/api/reports/${reportId}`);
      if (response.ok) {
        const data = await response.json();
        setReport(data);
        setAnalysis(data.aiAnalysis || '');
      }
    } catch (error) {
      console.error('Error fetching report:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistoricalData = async () => {
    try {
      const response = await fetch('/api/reports');
      if (response.ok) {
        const data = await response.json();
        setHistoricalData(data);
      }
    } catch (error) {
      console.error('Error fetching historical data:', error);
    }
  };

  const analyzeReport = async () => {
    if (!report) return;
    
    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reportId: report.id }),
      });

      if (response.ok) {
        const data = await response.json();
        setAnalysis(data.analysis);
        setReport(prev => prev ? { ...prev, aiAnalysis: data.analysis } : null);
      }
    } catch (error) {
      console.error('Error analyzing report:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getBiomarkerHistory = (biomarkerName: string) => {
    return historicalData
      .filter(r => r.biomarkers.some((b: any) => b.name === biomarkerName))
      .map(r => ({
        ...r.biomarkers.find((b: any) => b.name === biomarkerName),
        reportDate: r.reportDate
      }))
      .sort((a, b) => new Date(a.reportDate).getTime() - new Date(b.reportDate).getTime());
  };

  const getStatusSummary = () => {
    if (!report) return { normal: 0, high: 0, low: 0, critical: 0 };
    
    return report.biomarkers.reduce((acc, biomarker) => {
      switch (biomarker.status) {
        case 'NORMAL': acc.normal++; break;
        case 'HIGH': 
        case 'LOW': acc.high++; break;
        case 'CRITICAL_HIGH': 
        case 'CRITICAL_LOW': acc.critical++; break;
      }
      return acc;
    }, { normal: 0, high: 0, low: 0, critical: 0 });
  };

  const getCategoryGroups = () => {
    if (!report) return {};
    
    return report.biomarkers.reduce((groups, biomarker) => {
      const category = biomarker.category || 'Other';
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(biomarker);
      return groups;
    }, {} as Record<string, Biomarker[]>);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading report...</p>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Report Not Found</h1>
          <p className="text-gray-600 mb-4">The requested report could not be found.</p>
          <Link 
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const statusSummary = getStatusSummary();
  const categoryGroups = getCategoryGroups();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link 
            href="/"
            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
          
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Blood Chemistry Report
                </h1>
                <div className="space-y-1 text-gray-600">
                  <p><strong>Date:</strong> {new Date(report.reportDate).toLocaleDateString()}</p>
                  {report.patientName && <p><strong>Patient:</strong> {report.patientName}</p>}
                  {report.labName && <p><strong>Lab:</strong> {report.labName}</p>}
                </div>
              </div>
              
              <button
                onClick={analyzeReport}
                disabled={isAnalyzing}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
              >
                <Brain className="h-4 w-4" />
                {isAnalyzing ? 'Analyzing...' : 'Generate AI Analysis'}
              </button>
            </div>

            {report.notes && (
              <div className="mt-4 p-3 bg-gray-50 rounded-md">
                <p className="text-sm text-gray-700"><strong>Notes:</strong> {report.notes}</p>
              </div>
            )}
          </div>
        </div>

        {/* Status Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-4 rounded-lg shadow-md">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span className="text-sm font-medium text-gray-600">Normal</span>
            </div>
            <p className="text-2xl font-bold text-green-600 mt-1">{statusSummary.normal}</p>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow-md">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              <span className="text-sm font-medium text-gray-600">High/Low</span>
            </div>
            <p className="text-2xl font-bold text-yellow-600 mt-1">{statusSummary.high}</p>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow-md">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              <span className="text-sm font-medium text-gray-600">Critical</span>
            </div>
            <p className="text-2xl font-bold text-red-600 mt-1">{statusSummary.critical}</p>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow-md">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-500" />
              <span className="text-sm font-medium text-gray-600">Total Tests</span>
            </div>
            <p className="text-2xl font-bold text-blue-600 mt-1">{report.biomarkers.length}</p>
          </div>
        </div>

        {/* Biomarkers by Category */}
        <div className="space-y-8">
          {Object.entries(categoryGroups).map(([category, biomarkers]) => (
            <div key={category}>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">{category}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {biomarkers.map((biomarker) => (
                  <BiomarkerCard key={biomarker.id} biomarker={biomarker} />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Trend Charts */}
        {historicalData.length > 1 && (
          <div className="mt-12">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">Historical Trends</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {Object.entries(categoryGroups).map(([category, biomarkers]) => (
                <div key={category}>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">{category} Trends</h3>
                  <div className="space-y-4">
                    {biomarkers.slice(0, 3).map((biomarker) => {
                      const history = getBiomarkerHistory(biomarker.name);
                      if (history.length < 2) return null;
                      
                      return (
                        <BiomarkerChart
                          key={biomarker.id}
                          biomarkerName={biomarker.name}
                          data={history}
                          referenceMin={biomarker.referenceMin}
                          referenceMax={biomarker.referenceMax}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AI Analysis */}
        {analysis && (
          <div className="mt-12 bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <Brain className="h-6 w-6 text-purple-600" />
              AI Analysis & Recommendations
            </h2>
            <div className="prose max-w-none">
              <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans">
                {analysis}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
