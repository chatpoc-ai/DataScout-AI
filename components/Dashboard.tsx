import React from 'react';
import { Stats } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as ReTooltip, Legend } from 'recharts';
import { Activity, AlertTriangle, CheckCircle } from 'lucide-react';

interface DashboardProps {
  stats: Stats;
}

const COLORS = ['#4F46E5', '#EF4444'];

export const Dashboard: React.FC<DashboardProps> = ({ stats }) => {
  const data = [
    { name: 'Unique', value: stats.uniqueCount },
    { name: 'Duplicate', value: stats.duplicateCount },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      {/* Stat Card 1 */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-gray-500 font-medium text-sm">Total Extracted</h3>
          <div className="p-2 bg-indigo-50 rounded-lg">
            <Activity className="w-5 h-5 text-indigo-600" />
          </div>
        </div>
        <div className="text-3xl font-bold text-gray-900">{stats.totalItems}</div>
        <div className="text-xs text-gray-400 mt-1">Data points found</div>
      </div>

      {/* Stat Card 2 */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-gray-500 font-medium text-sm">Duplicate Items</h3>
          <div className="p-2 bg-red-50 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-red-600" />
          </div>
        </div>
        <div className="text-3xl font-bold text-red-600">{stats.duplicateCount}</div>
        <div className="text-xs text-gray-400 mt-1">
          {stats.totalItems > 0 ? ((stats.duplicateCount / stats.totalItems) * 100).toFixed(1) : 0}% of total
        </div>
      </div>

      {/* Stat Card 3: Chart */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col">
        <h3 className="text-gray-500 font-medium text-sm mb-2">Distribution</h3>
        <div className="h-24 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={25}
                        outerRadius={40}
                        paddingAngle={5}
                        dataKey="value"
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <ReTooltip />
                </PieChart>
            </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};