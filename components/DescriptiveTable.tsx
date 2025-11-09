import React from 'react';
import { DescriptiveStat } from '../types';
import { TableIcon } from './icons';

interface DescriptiveTableProps {
  stats: Record<string, DescriptiveStat>;
}

const DescriptiveTable: React.FC<DescriptiveTableProps> = ({ stats }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
       <h3 className="text-lg font-semibold text-slate-800 flex items-center mb-4">
            <TableIcon className="w-5 h-5 mr-2 text-slate-600" />
            Descriptive Statistics
        </h3>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Variable</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Mean</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Median</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Std. Dev.</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Min</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Max</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Count</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {/* FIX: Use Object.keys to iterate and ensure type safety on the 'stat' object, resolving property access errors. */}
            {Object.keys(stats).map((header) => {
              const stat = stats[header];
              return (
                <tr key={header}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{header}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{stat.mean.toFixed(2)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{stat.median.toFixed(2)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{stat.stdDev.toFixed(2)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{stat.min.toFixed(2)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{stat.max.toFixed(2)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{stat.count}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DescriptiveTable;