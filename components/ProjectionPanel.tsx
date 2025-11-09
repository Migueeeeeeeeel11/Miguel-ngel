import React, { useState, useEffect } from 'react';
import { RegressionResult, DescriptiveStat } from '../types';
import ProjectionResultChart from './charts/ProjectionResultChart';
import { TelescopeIcon } from './icons';

interface ProjectionPanelProps {
  regression: RegressionResult;
  descriptiveStats: Record<string, DescriptiveStat>;
}

const ProjectionPanel: React.FC<ProjectionPanelProps> = ({ regression, descriptiveStats }) => {
  const { independentVars, coefficients, dependentVar } = regression;
  const intercept = coefficients[coefficients.length - 1];
  const modelCoeffs = coefficients.slice(0, -1);
  
  const initialInputs = independentVars.reduce((acc, varName) => {
    acc[varName] = Number(descriptiveStats[varName]?.mean.toFixed(2) || 0);
    return acc;
  }, {} as Record<string, number>);

  const [inputs, setInputs] = useState<Record<string, number>>(initialInputs);
  const [projectedValue, setProjectedValue] = useState<number | null>(null);

  const handleInputChange = (varName: string, value: string) => {
    setInputs(prev => ({...prev, [varName]: parseFloat(value) || 0 }));
  };
  
  const calculateProjection = () => {
     const projection = intercept + independentVars.reduce((acc, varName, index) => {
        return acc + (modelCoeffs[index] * (inputs[varName] || 0));
     }, 0);
     setProjectedValue(projection);
  };
  
  useEffect(() => {
    calculateProjection();
  }, []);

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
       <h3 className="text-lg font-semibold text-slate-800 flex items-center mb-1">
            <TelescopeIcon className="w-5 h-5 mr-2 text-slate-600" />
            "What-If?" Sales Projection
        </h3>
        <p className="text-sm text-slate-500 mb-4">Enter new values to forecast sales.</p>
        
        <div className="grid grid-cols-2 gap-4 mb-4">
            {independentVars.map(varName => (
                <div key={varName}>
                    <label htmlFor={`proj-${varName}`} className="block text-sm font-medium text-slate-600">{varName}</label>
                    <input
                        type="number"
                        id={`proj-${varName}`}
                        value={inputs[varName]}
                        onChange={(e) => handleInputChange(varName, e.target.value)}
                        className="mt-1 w-full p-2 border border-slate-300 rounded-md shadow-sm focus:ring-slate-600 focus:border-slate-600"
                    />
                </div>
            ))}
        </div>

        <button
            onClick={calculateProjection}
            className="w-full mb-4 inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-semibold rounded-md text-slate-50 bg-slate-800 hover:bg-slate-700 disabled:bg-slate-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-600 shadow-md hover:shadow-lg transition-all"
        >
            Calculate Projection
        </button>

        {projectedValue !== null && (
            <div className="animate-fade-in">
                <h4 className="font-semibold text-center text-slate-700">Projected {dependentVar}</h4>
                <p className="text-3xl font-bold text-center text-slate-800 mb-2">{projectedValue.toFixed(2)}</p>
                <ProjectionResultChart 
                    averageSale={descriptiveStats[dependentVar]?.mean || 0}
                    projectedSale={projectedValue}
                />
            </div>
        )}
    </div>
  );
};

export default ProjectionPanel;