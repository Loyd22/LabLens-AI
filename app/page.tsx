'use client';

import { useState } from 'react';
import { FileText, TrendingUp, Brain, Upload, FileImage, File } from 'lucide-react';

// Type definitions for standalone mode

interface BloodReport {
  id: string;
  reportDate: string;
  patientName?: string;
  labName?: string;
  notes?: string;
  aiAnalysis?: string;
  biomarkers: Array<{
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
  }>;
}

export default function Home() {
  const [reports, setReports] = useState<BloodReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<BloodReport | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<string>('');
  // Upload mode is always active in standalone mode
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState<string>('');
  const [extractedText, setExtractedText] = useState<string>('');

  // Form handling removed for standalone mode

  // No database fetch needed for standalone mode

  // Manual form submission disabled for standalone mode

  // Individual report analysis removed for standalone mode

  // Biomarker management functions removed for standalone mode

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = [
      'image/jpeg',
      'image/jpg', 
      'image/png',
      'image/gif',
      'image/bmp',
      'image/tiff'
    ];

    if (!allowedTypes.includes(file.type)) {
      alert('Invalid file type. Please upload an image (JPEG, PNG, GIF, BMP, TIFF).');
      return;
    }

    // Validate file size (10MB limit)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      alert('File too large. Maximum size is 10MB.');
      return;
    }

    setUploadedFile(file);
  };

  const handleDocumentAnalysis = async () => {
    if (!uploadedFile) return;

    setIsUploading(true);
    setUploadProgress('Uploading file...');

    try {
      // Upload file
      const formData = new FormData();
      formData.append('file', uploadedFile);

      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!uploadResponse.ok) {
        const errorData = await uploadResponse.json();
        throw new Error(errorData.error || 'Upload failed');
      }

      const uploadData = await uploadResponse.json();
      setUploadProgress('Processing document...');

      // Analyze document
      const analysisResponse = await fetch('/api/analyze-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: uploadData.fileName,
          fileType: uploadData.fileType,
          patientName: '',
          labName: '',
          notes: ''
        }),
      });

      if (!analysisResponse.ok) {
        const errorData = await analysisResponse.json();
        throw new Error(errorData.error || 'Analysis failed');
      }

      const analysisData = await analysisResponse.json();
      setUploadProgress('Analysis complete!');

      // Update reports list (in-memory only)
      setReports(prev => [analysisData.report, ...prev]);
      setSelectedReport(analysisData.report);
      setAnalysis(analysisData.analysis);
      setExtractedText(analysisData.extractedText);

      // Reset form
      setUploadedFile(null);
      setUploadProgress('');

    } catch (error) {
      console.error('Error analyzing document:', error);
      alert(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsUploading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'NORMAL': return '✅';
      case 'HIGH': return '🔺';
      case 'LOW': return '🔻';
      case 'CRITICAL_HIGH': return '🚨';
      case 'CRITICAL_LOW': return '🚨';
      default: return '❓';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'IMPROVING': return '↗️';
      case 'DECLINING': return '↘️';
      case 'STABLE': return '→';
      default: return '→';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Blood Chemistry Analyzer
          </h1>
          <p className="text-lg text-gray-600">
            AI-powered analysis of your blood chemistry reports with personalized health recommendations
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Report Input */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold flex items-center gap-2">
                <FileText className="h-6 w-6 text-blue-600" />
                Add New Report
              </h2>
              
              {/* Upload Mode Only */}
              <div className="text-sm text-gray-600">
                Upload blood chemistry reports for AI analysis
              </div>
            </div>
            
            {/* File Upload */}
            <div className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                  <input
                    type="file"
                    id="file-upload"
                    accept=".jpg,.jpeg,.png,.gif,.bmp,.tiff"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    {uploadedFile ? (
                      <div className="space-y-2">
                        <div className="flex items-center justify-center gap-2 text-green-600">
                          {uploadedFile.type.startsWith('image/') ? (
                            <FileImage className="h-8 w-8" />
                          ) : (
                            <File className="h-8 w-8" />
                          )}
                          <span className="font-medium">{uploadedFile.name}</span>
                        </div>
                        <p className="text-sm text-gray-500">
                          {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Upload className="h-12 w-12 text-gray-400 mx-auto" />
                        <div>
                          <p className="text-lg font-medium text-gray-900">
                            Upload Blood Chemistry Report
                          </p>
                          <p className="text-sm text-gray-500">
                            Drag and drop or click to select
                          </p>
                        </div>
                        <p className="text-xs text-gray-400">
                          Supports: JPG, PNG, GIF, BMP, TIFF (Max 10MB)
                        </p>
                      </div>
                    )}
                  </label>
                </div>

                {uploadedFile && (
                  <div className="space-y-3">
                    <button
                      onClick={handleDocumentAnalysis}
                      disabled={isUploading}
                      className="w-full bg-green-600 text-white py-3 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {isUploading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          {uploadProgress}
                        </>
                      ) : (
                        <>
                          <Brain className="h-4 w-4" />
                          Analyze Document
                        </>
                      )}
                    </button>
                    
                    <button
                      onClick={() => setUploadedFile(null)}
                      className="w-full bg-gray-100 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
                    >
                      Remove File
                    </button>
                  </div>
                )}
              </div>
          </div>

          {/* Right Column - Reports List */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="h-6 w-6 text-green-600" />
              Analysis Results
            </h2>
            
            {reports.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No reports yet. Upload your first blood chemistry report above.
              </p>
            ) : (
              <div className="space-y-4">
                {reports.map((report) => (
                  <div
                    key={report.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedReport?.id === report.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedReport(report)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-medium text-gray-900">
                          {report.patientName || 'Anonymous'} - {new Date(report.reportDate).toLocaleDateString()}
                        </h3>
                        {report.labName && (
                          <p className="text-sm text-gray-600">{report.labName}</p>
                        )}
                      </div>
                      <div className="text-xs text-gray-500">
                        {report.biomarkers.length} biomarkers
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {report.biomarkers.slice(0, 4).map((biomarker) => (
                        <div key={biomarker.id} className="flex items-center gap-1">
                          <span>{getStatusIcon(biomarker.status)}</span>
                          <span className="text-gray-600">{biomarker.name}:</span>
                          <span className="font-medium">{biomarker.value} {biomarker.unit}</span>
                          {biomarker.changePercent && (
                            <span className="text-xs">
                              {getTrendIcon(biomarker.trend)} {biomarker.changePercent > 0 ? '+' : ''}{biomarker.changePercent.toFixed(1)}%
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Extracted Text */}
        {extractedText && (
          <div className="mt-8 bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <FileText className="h-6 w-6 text-blue-600" />
              Extracted Text
            </h2>
            <div className="bg-gray-50 p-4 rounded-md">
              <pre className="whitespace-pre-wrap text-sm text-gray-700 font-mono">
                {extractedText}
              </pre>
            </div>
          </div>
        )}

        {/* Analysis Results */}
        {selectedReport && analysis && (
          <div className="mt-8 bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <Brain className="h-6 w-6 text-purple-600" />
              AI Analysis Results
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
