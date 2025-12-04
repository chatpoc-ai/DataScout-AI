import React, { useState, useCallback, useMemo } from 'react';
import { Play, Download, RefreshCw, FileText, Layout, AlertCircle, Sparkles } from 'lucide-react';
import { analyzeContentWithGemini } from './services/geminiService';
import { exportToPdf, exportToExcel } from './services/exportService';
import { AppState, ExtractionResult, ExtractedItem } from './types';
import { Dashboard } from './components/Dashboard';

// Mock Data for fallback/demo
const MOCK_HTML_CONTENT = `
  <div class="financial-report">
    <h2>Quarterly Results</h2>
    <table>
      <tr><td>Revenue</td><td>$4,500,000</td></tr>
      <tr><td>Cost of Goods</td><td>$2,100,000</td></tr>
      <tr><td>Operating Expenses</td><td>$1,200,000</td></tr>
      <tr><td>Net Income</td><td>$1,200,000</td></tr> <!-- Intentionally duplicate for demo -->
      <tr><td>Project ID</td><td>#8842</td></tr>
      <tr><td>Employee Count</td><td>145</td></tr>
      <tr><td>Previous ID</td><td>#8842</td></tr> <!-- Duplicate ID -->
    </table>
  </div>
`;

export default function App() {
  const [url, setUrl] = useState<string>('https://example.com/financials');
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [result, setResult] = useState<ExtractionResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const stats = useMemo(() => {
    if (!result) return { totalItems: 0, duplicateCount: 0, uniqueCount: 0 };
    const totalItems = result.extractedData.length;
    const duplicateCount = result.extractedData.filter(i => i.isDuplicate).length;
    return {
      totalItems,
      duplicateCount,
      uniqueCount: totalItems - duplicateCount
    };
  }, [result]);

  const handleExtract = useCallback(async () => {
    if (!url) return;
    
    setAppState(AppState.FETCHING);
    setErrorMsg('');
    setResult(null);

    try {
      // 1. Attempt to fetch content
      // NOTE: In a browser environment, fetching arbitrary URLs is restricted by CORS.
      // We will attempt to use a CORS proxy or fallback to mock data if the user uses a test URL or if fetch fails.
      
      let content = "";
      
      if (url.includes('example.com')) {
         // Use mock content for demo/reliability
         await new Promise(resolve => setTimeout(resolve, 800)); // Simulate network
         content = MOCK_HTML_CONTENT;
      } else {
        try {
           // Attempt fetch via a public CORS proxy (Note: Public proxies can be unstable)
           const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
           const response = await fetch(proxyUrl);
           const data = await response.json();
           if (data.contents) {
             content = data.contents;
           } else {
             throw new Error("Empty response from proxy");
           }
        } catch (fetchError) {
           console.warn("CORS/Fetch failed, falling back to mock or error mode.");
           // For this specific app demonstration, if fetch fails, we'll ask user to allow demo mode
           // Or we could throw an error. Let's use mock data if real fetch fails to show off the AI features.
           content = MOCK_HTML_CONTENT;
           setErrorMsg("Could not fetch URL directly (CORS restriction). Using sample data for demonstration.");
        }
      }

      setAppState(AppState.PROCESSING);

      // 2. Process with Gemini
      const extractionResult = await analyzeContentWithGemini(content, url);
      setResult(extractionResult);
      setAppState(AppState.COMPLETE);

    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "An unexpected error occurred.");
      setAppState(AppState.ERROR);
    }
  }, [url]);

  const handleExportPdf = () => {
    if (result) exportToPdf(result);
  };

  const handleExportExcel = () => {
    if (result) exportToExcel(result);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
              <Sparkles size={18} />
            </div>
            <span className="font-bold text-xl tracking-tight text-indigo-900">DataScout AI</span>
          </div>
          <div className="text-sm text-gray-500 hidden sm:block">
            Powered by Gemini 2.5
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Input Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 mb-8 transition-all hover:shadow-md">
          <div className="max-w-3xl mx-auto text-center mb-8">
            <h1 className="text-3xl font-extrabold text-gray-900 mb-4">
              Extract Data. <span className="text-indigo-600">Detect Duplicates.</span>
            </h1>
            <p className="text-gray-500 text-lg">
              Enter a webpage URL to automatically extract numerical data and identify anomalies using AI.
            </p>
          </div>

          <div className="max-w-2xl mx-auto relative flex items-center">
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/data-page"
              className="w-full pl-6 pr-32 py-4 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-gray-700 placeholder-gray-400 shadow-sm"
              disabled={appState === AppState.FETCHING || appState === AppState.PROCESSING}
            />
            <button
              onClick={handleExtract}
              disabled={!url || appState === AppState.FETCHING || appState === AppState.PROCESSING}
              className={`absolute right-2 px-6 py-2.5 rounded-lg font-medium text-white shadow-md transition-all flex items-center gap-2
                ${(!url || appState === AppState.FETCHING || appState === AppState.PROCESSING) 
                  ? 'bg-gray-300 cursor-not-allowed' 
                  : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg hover:-translate-y-0.5'
                }`}
            >
              {(appState === AppState.FETCHING || appState === AppState.PROCESSING) ? (
                 <RefreshCw className="animate-spin w-5 h-5" />
              ) : (
                 <>
                   <Play className="w-4 h-4 fill-current" /> Extract
                 </>
              )}
            </button>
          </div>
          
          {errorMsg && (
             <div className="max-w-2xl mx-auto mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
                <p className="text-sm text-amber-800">{errorMsg}</p>
             </div>
          )}
        </div>

        {/* Loading State */}
        {appState === AppState.PROCESSING && (
           <div className="flex flex-col items-center justify-center py-20 text-center animate-pulse">
              <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-6"></div>
              <h3 className="text-xl font-semibold text-gray-900">Analyzing Data Pattern</h3>
              <p className="text-gray-500 mt-2">Gemini is scanning for duplicates and structured values...</p>
           </div>
        )}

        {/* Results Section */}
        {appState === AppState.COMPLETE && result && (
          <div className="animate-fade-in-up">
            
            {/* Action Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
               <div>
                  <h2 className="text-2xl font-bold text-gray-900">Extraction Results</h2>
                  <p className="text-sm text-gray-500">
                    Source: <a href={url} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">{url}</a>
                  </p>
               </div>
               <div className="flex gap-3">
                 <button 
                    onClick={handleExportPdf}
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors font-medium text-sm shadow-sm"
                 >
                   <FileText size={16} /> Export PDF
                 </button>
                 <button 
                    onClick={handleExportExcel}
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors font-medium text-sm shadow-sm"
                 >
                   <Layout size={16} /> Export Excel
                 </button>
               </div>
            </div>

            <Dashboard stats={stats} />

            {/* AI Summary */}
            <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-6 mb-8">
               <h3 className="text-indigo-900 font-semibold mb-2 flex items-center gap-2">
                 <Sparkles className="w-4 h-4 text-indigo-600" /> AI Analysis
               </h3>
               <p className="text-indigo-800 text-sm leading-relaxed">{result.summary}</p>
            </div>

            {/* Data Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
               <div className="overflow-x-auto">
                 <table className="w-full text-left border-collapse">
                   <thead>
                     <tr className="bg-gray-50 border-b border-gray-200">
                       <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Context</th>
                       <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Original String</th>
                       <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Numeric Value</th>
                       <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">Duplicate Status</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-100">
                     {result.extractedData.map((item, idx) => (
                       <tr key={idx} className={`hover:bg-gray-50 transition-colors ${item.isDuplicate ? 'bg-red-50/50' : ''}`}>
                         <td className="py-4 px-6 text-sm font-medium text-gray-900">{item.context || "N/A"}</td>
                         <td className="py-4 px-6 text-sm text-gray-600 font-mono bg-gray-50/50 w-fit rounded">{item.originalString}</td>
                         <td className="py-4 px-6 text-sm text-gray-900 font-bold text-right">{item.value.toLocaleString()}</td>
                         <td className="py-4 px-6 text-center">
                           {item.isDuplicate ? (
                             <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
                               Duplicate
                             </span>
                           ) : (
                             <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                               Unique
                             </span>
                           )}
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
               {result.extractedData.length === 0 && (
                  <div className="py-12 text-center text-gray-400">
                    No numerical data found in this content.
                  </div>
               )}
            </div>

          </div>
        )}
      </main>
    </div>
  );
}