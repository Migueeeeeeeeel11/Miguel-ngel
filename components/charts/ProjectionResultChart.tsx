import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface ProjectionResultChartProps {
  averageSale: number;
  projectedSale: number;
}

const ProjectionResultChart: React.FC<ProjectionResultChartProps> = ({ averageSale, projectedSale }) => {
  const data = [
    { name: 'Average Sale', value: averageSale },
    { name: 'Projected Sale', value: projectedSale },
  ];
  const colors = ['#94a3b8', '#1e293b'];

  return (
    <div style={{ width: '100%', height: 150 }}>
        <ResponsiveContainer>
            <BarChart data={data} margin={{ top: 15, right: 10, left: -20, bottom: -5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip
                    cursor={{fill: 'rgba(238, 242, 255, 0.5)'}}
                    contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e0e0e0', borderRadius: '0.5rem' }}
                    labelStyle={{ color: '#1e293b', fontWeight: 'bold' }}
                    formatter={(value: number) => value.toFixed(2)}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={colors[index % 2]} />
                    ))}
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    </div>
  );
};

export default ProjectionResultChart;