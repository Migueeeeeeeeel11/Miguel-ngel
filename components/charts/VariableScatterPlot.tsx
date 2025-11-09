import React from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Line } from 'recharts';

declare const ss: any;

interface VariableScatterPlotProps {
  data: { [key: string]: number }[];
  xVar: string;
  yVar: string;
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white/80 backdrop-blur-sm p-3 border border-slate-200 rounded-lg shadow-lg">
        <p className="font-medium text-slate-700">{`${payload[0].name}: ${data.x.toFixed(2)}`}</p>
        <p className="font-medium text-slate-700">{`${payload[1].name}: ${data.y.toFixed(2)}`}</p>
      </div>
    );
  }
  return null;
};

const VariableScatterPlot: React.FC<VariableScatterPlotProps> = ({ data, xVar, yVar }) => {
  const plotData = data.map(d => ({ x: d[xVar], y: d['actual'] }));
  
  const simpleRegressionData = data.map(d => [d[xVar], d['actual'] as number]).filter(p => typeof p[0] === 'number' && typeof p[1] === 'number');
  
  let trendLineData: {x: number, y: number}[] = [];
  if (simpleRegressionData.length > 1) {
    const model = ss.linearRegression(simpleRegressionData);
    const line = ss.linearRegressionLine(model);
    const xValues = simpleRegressionData.map(p => p[0]);
    const minX = ss.min(xValues);
    const maxX = ss.max(xValues);
    trendLineData = [
        { x: minX, y: line(minX) },
        { x: maxX, y: line(maxX) },
    ];
  }

  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <ScatterChart
            margin={{ top: 5, right: 20, left: -10, bottom: 20 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis 
            type="number" 
            dataKey="x" 
            name={xVar} 
            domain={['dataMin', 'dataMax']}
            tick={{ fontSize: 12, fill: '#64748b' }} 
            label={{ value: xVar, position: 'insideBottom', offset: -10, fontSize: 12, fill: '#64748b' }}
          />
          <YAxis 
            type="number" 
            dataKey="y" 
            name={yVar} 
            domain={['dataMin', 'dataMax']}
            tick={{ fontSize: 12, fill: '#64748b' }} 
          />
          <Tooltip 
            cursor={{ strokeDasharray: '3 3' }}
            content={<CustomTooltip />}
          />
          <Scatter name={xVar} data={plotData} fill="#1e293b" shape="circle" />
          {trendLineData.length > 0 && 
            <Line 
                data={trendLineData} 
                dataKey="y"
                stroke="#ef4444" 
                strokeWidth={2} 
                dot={false} 
                activeDot={false}
                legendType="none"
                name="Trend Line"
            />
          }
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
};

export default VariableScatterPlot;