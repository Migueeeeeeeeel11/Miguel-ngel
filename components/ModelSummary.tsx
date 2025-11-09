import React from 'react';
import { BotMessageSquareIcon } from './icons';

interface ModelSummaryProps {
  equation: string;
  analysis: string;
}

const ModelSummary: React.FC<ModelSummaryProps> = ({ equation, analysis }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-semibold text-slate-800 mb-4">Model Summary & AI Insights</h2>
      
      <div className="mb-6">
        <h3 className="font-medium text-slate-600">Regression Equation</h3>
        <p className="mt-1 text-sm text-slate-800 bg-slate-100 p-3 rounded-md font-mono break-words">{equation}</p>
      </div>

      <div>
        <h3 className="font-medium text-slate-600 flex items-center">
            <BotMessageSquareIcon className="w-5 h-5 mr-2 text-slate-600" />
            AI-Powered Analysis
        </h3>
        <p className="mt-2 text-slate-600 whitespace-pre-wrap leading-relaxed">
          {analysis}
        </p>
      </div>
    </div>
  );
};

export default ModelSummary;