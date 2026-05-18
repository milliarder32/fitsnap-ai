import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

interface MacroChartProps {
  protein: number;
  carbs: number;
  fat: number;
}

function MacroChart({ protein, carbs, fat }: MacroChartProps) {
  const total = protein + carbs + fat;
  
  if (total === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No macronutrient data available
      </div>
    );
  }

  const data = {
    labels: ['Protein', 'Carbs', 'Fat'],
    datasets: [
      {
        data: [protein, carbs, fat],
        backgroundColor: ['#3B82F6', '#10B981', '#F59E0B'],
        borderWidth: 0,
        cutout: '60%'
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const percentage = Math.round((context.parsed / total) * 100);
            return `${context.label}: ${context.parsed}g (${percentage}%)`;
          }
        }
      }
    }
  };

  const proteinPercent = Math.round((protein / total) * 100);
  const carbsPercent = Math.round((carbs / total) * 100);
  const fatPercent = Math.round((fat / total) * 100);

  return (
    <div className="space-y-4">
      <div className="relative h-48">
        <Doughnut data={data} options={options} />
      </div>
      
      <div className="grid grid-cols-3 gap-4">
        <div className="text-center">
          <div className="flex items-center justify-center mb-1">
            <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
            <span className="text-sm font-medium text-gray-700">Protein</span>
          </div>
          <div className="text-lg font-bold text-gray-800">{protein}g</div>
          <div className="text-sm text-gray-500">{proteinPercent}%</div>
        </div>
        
        <div className="text-center">
          <div className="flex items-center justify-center mb-1">
            <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
            <span className="text-sm font-medium text-gray-700">Carbs</span>
          </div>
          <div className="text-lg font-bold text-gray-800">{carbs}g</div>
          <div className="text-sm text-gray-500">{carbsPercent}%</div>
        </div>
        
        <div className="text-center">
          <div className="flex items-center justify-center mb-1">
            <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
            <span className="text-sm font-medium text-gray-700">Fat</span>
          </div>
          <div className="text-lg font-bold text-gray-800">{fat}g</div>
          <div className="text-sm text-gray-500">{fatPercent}%</div>
        </div>
      </div>
    </div>
  );
}

export default MacroChart;
