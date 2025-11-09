import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Brush } from 'recharts';

interface PredictionChartProps {
  data: { actual: number; predicted: number }[];
  dependentVar: string;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/80 backdrop-blur-sm p-3 border border-slate-200 rounded-lg shadow-lg">
        <p className="label font-bold text-slate-700">{`Data Point: ${label + 1}`}</p>
        <p className="text-emerald-600 font-medium">{`Actual: ${payload[0].value.toFixed(2)}`}</p>
        <p className="text-slate-800 font-medium">{`Predicted: ${payload[1].value.toFixed(2)}`}</p>
      </div>
    );
  }
  return null;
};


const PredictionChart: React.FC<PredictionChartProps> = ({ data, dependentVar }) => {
  return (
    <div style={{ width: '100%', height: 350 }}>
        <ResponsiveContainer>
            <LineChart
                data={data}
                margin={{ top: 5, right: 20, left: -10, bottom: 5 }}
            >
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                <XAxis 
                    dataKey={(v, i) => i + 1}
                    tick={{ fontSize: 12, fill: '#64748b' }} 
                    label={{ value: 'Data Point Index', position: 'insideBottom', offset: -5, fontSize: 12, fill: '#64748b' }}
                />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} domain={['dataMin', 'dataMax']} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{fontSize: "14px", paddingTop: "10px"}}/>
                <Line type="monotone" dataKey="actual" name={`Actual ${dependentVar}`} stroke="#10b981" strokeWidth={2} dot={{r: 2}} activeDot={{r: 6}} />
                <Line type="monotone" dataKey="predicted" name={`Predicted ${dependentVar}`} stroke="#1e293b" strokeWidth={2} dot={{r: 2}} activeDot={{r: 6}} />
                <Brush dataKey={(v, i) => i + 1} height={30} stroke="#1e293b" travellerWidth={15} />
            </LineChart>
        </ResponsiveContainer>
    </div>
  );
};

export default PredictionChart;