import React, { useState, useCallback } from 'react';
import { AnalysisResult, ParsedData } from './types';
import { parseFile, calculateDescriptiveStats, calculateRegression } from './services/analysisService';
import { getAnalysisInterpretation } from './services/geminiService';
import FileUpload from './components/FileUpload';
import Dashboard from './components/Dashboard';
import { ChartIcon, TableIcon, UploadCloudIcon } from './components/icons';

const App: React.FC = () => {
  const [data, setData] = useState<ParsedData | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [dependentVar, setDependentVar] = useState<string>('');
  const [independentVars, setIndependentVars] = useState<string[]>([]);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');

  const handleFile = useCallback(async (file: File) => {
    setIsLoading(true);
    setError('');
    setData(null);
    setResult(null);
    setFileName(file.name);
    try {
      const { data: parsedData, headers: fileHeaders } = await parseFile(file);
      const numericHeaders = fileHeaders.filter(h =>
        parsedData.every(row => typeof row[h] === 'number' || !isNaN(Number(row[h])))
      );

      setData(parsedData.map(row => {
        const newRow: Record<string, string | number> = {};
        for(const key in row){
            const val = Number(row[key]);
            newRow[key] = isNaN(val) ? String(row[key]) : val;
        }
        return newRow;
      }));
      setHeaders(numericHeaders);
      if (numericHeaders.length > 0) {
        setDependentVar(numericHeaders[numericHeaders.length - 1]);
        setIndependentVars(numericHeaders.slice(0, numericHeaders.length - 1));
      }

    } catch (e) {
      setError((e as Error).message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleRunAnalysis = async () => {
    if (!data || !dependentVar || independentVars.length === 0) {
      setError('Please select a dependent variable and at least one independent variable.');
      return;
    }
    setIsLoading(true);
    setError('');
    setResult(null);

    try {
      const descriptiveStats = calculateDescriptiveStats(data, headers);
      const { regression, predictions } = calculateRegression(data, dependentVar, independentVars);
      const geminiAnalysis = await getAnalysisInterpretation({
        descriptiveStats,
        regression,
        predictions
      });

      setResult({
        descriptiveStats,
        regression,
        predictions,
        geminiAnalysis
      });
    } catch (e) {
      setError(`Analysis failed: ${(e as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleIndependentVar = (header: string) => {
    setIndependentVars(prev =>
      prev.includes(header)
        ? prev.filter(h => h !== header)
        : [...prev, header]
    );
  };

  const resetApp = () => {
    setData(null);
    setHeaders([]);
    setDependentVar('');
    setIndependentVars([]);
    setResult(null);
    setError('');
    setFileName('');
  }

  return (
    <div className="min-h-screen text-slate-800">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Sales Prediction Dashboard</h1>
             {data && <button onClick={resetApp} className="px-4 py-2 text-sm font-medium rounded-md text-slate-700 bg-slate-100 hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500">Start Over</button>}
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        {!data && (
          <div className="text-center max-w-2xl mx-auto">
            <UploadCloudIcon className="mx-auto h-12 w-12 text-slate-400" />
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Predict Your Sales</h2>
            <p className="mt-4 text-lg leading-8 text-slate-600">
              Upload your sales data in Excel, CSV, or TXT format. The application will build a multiple regression model to forecast sales and provide a comprehensive, interactive dashboard with key insights.
            </p>
            <FileUpload onFile={handleFile} isLoading={isLoading} />
            {error && <p className="mt-4 text-red-600">{error}</p>}
          </div>
        )}

        {data && !result && (
          <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow-md animate-fade-in">
            <h2 className="text-2xl font-semibold mb-2">Configure Your Analysis for <span className="font-bold text-slate-800">{fileName}</span></h2>
            <p className="text-slate-600 mb-6">Select your target variable (the one you want to predict) and the predictor variables (the ones that influence the target).</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label htmlFor="dependent-var" className="block text-sm font-medium text-slate-700 mb-2">Dependent Variable (Y)</label>
                <select
                  id="dependent-var"
                  value={dependentVar}
                  onChange={e => setDependentVar(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-md shadow-sm focus:ring-slate-600 focus:border-slate-600"
                >
                  {headers.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>
              <div>
                <h3 className="block text-sm font-medium text-slate-700 mb-2">Independent Variables (X)</h3>
                <div className="max-h-60 overflow-y-auto space-y-2 p-3 border border-slate-300 rounded-md">
                  {headers.filter(h => h !== dependentVar).map(h => (
                    <div key={h} className="flex items-center">
                      <input
                        id={`checkbox-${h}`}
                        type="checkbox"
                        checked={independentVars.includes(h)}
                        onChange={() => toggleIndependentVar(h)}
                        className="h-4 w-4 text-slate-800 border-slate-300 rounded focus:ring-slate-600"
                      />
                      <label htmlFor={`checkbox-${h}`} className="ml-3 text-sm text-slate-600">{h}</label>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 text-center">
              <button
                onClick={handleRunAnalysis}
                disabled={isLoading}
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-semibold rounded-md text-slate-50 bg-slate-800 hover:bg-slate-700 disabled:bg-slate-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-600 shadow-md hover:shadow-lg transition-all"
              >
                {isLoading ? 'Analyzing...' : 'Run Analysis'}
              </button>
               {error && <p className="mt-4 text-red-600">{error}</p>}
            </div>
          </div>
        )}

        {isLoading && data && (
            <div className="text-center p-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-800 mx-auto"></div>
                <p className="mt-4 text-slate-600">Performing calculations and generating AI insights...</p>
            </div>
        )}

        {result && <Dashboard result={result} data={data!} />}
      </main>
    </div>
  );
};

export default App;