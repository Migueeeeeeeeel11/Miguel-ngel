import React, { useState } from 'react';
import { AnalysisResult, ParsedData } from '../types';
import MetricCard from './MetricCard';
import ModelSummary from './ModelSummary';
import DescriptiveTable from './DescriptiveTable';
import PredictionChart from './charts/PredictionChart';
import VariableScatterPlot from './charts/VariableScatterPlot';
import ProjectionPanel from './ProjectionPanel';
import { BrainCircuitIcon, TrendingUpIcon } from './icons';

interface DashboardProps {
  result: AnalysisResult;
  data: ParsedData;
}

const Dashboard: React.FC<DashboardProps> = ({ result, data }) => {
  const { regression, descriptiveStats, predictions, geminiAnalysis } = result;
  const [scatterVar, setScatterVar] = useState(regression.independentVars[0]);
  
  return (
    <div className="space-y-6 animate-fade-in">
        <ModelSummary equation={regression.equation} analysis={geminiAnalysis} />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <MetricCard title="R-Squared" value={regression.rSquared.toFixed(3)} description="Measures how well the model explains the variance in sales. Higher is better (max 1.0)." />
            <MetricCard title="Average Sales" value={descriptiveStats[regression.dependentVar]?.mean.toFixed(2) || 'N/A'} description={`Based on ${descriptiveStats[regression.dependentVar]?.count} data points.`}/>
            <MetricCard title="Key Predictor" value={scatterVar} description="A significant factor influencing sales. Select another below." />
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center">
                <TrendingUpIcon className="w-5 h-5 mr-2 text-slate-600" />
                Actual vs. Predicted Sales
            </h3>
            <p className="text-sm text-slate-500 mb-4">Comparison of model predictions against actual sales data. Use the slider below to zoom in.</p>
            <PredictionChart data={predictions} dependentVar={regression.dependentVar} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold text-slate-800 flex items-center">
                    <BrainCircuitIcon className="w-5 h-5 mr-2 text-slate-600" />
                    Predictor Impact
                </h3>
                 <div className="flex justify-between items-center mb-4">
                     <p className="text-sm text-slate-500">Relationship between a predictor and sales.</p>
                    <select
                        value={scatterVar}
                        onChange={(e) => setScatterVar(e.target.value)}
                        className="text-sm p-1 border border-slate-200 rounded-md shadow-sm focus:ring-slate-600 focus:border-slate-600"
                        >
                        {regression.independentVars.map(v => <option key={v} value={v}>{v}</option>)}
                    </select>
                </div>
                <VariableScatterPlot 
                    data={predictions} 
                    xVar={scatterVar} 
                    yVar={regression.dependentVar}
                />
            </div>
            <ProjectionPanel regression={regression} descriptiveStats={descriptiveStats} />
        </div>
        
        <DescriptiveTable stats={descriptiveStats} />
    </div>
  );
};

export default Dashboard;