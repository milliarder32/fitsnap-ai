import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Calendar } from 'lucide-react';
import { useTelegram } from '../hooks/useTelegram';
import MacroChart from './MacroChart';

interface DashboardData {
  calories: number;
  macros: { protein: number; carbs: number; fat: number };
  goal: number;
  progress: number;
}

function Dashboard() {
  const navigate = useNavigate();
  const { authToken } = useTelegram();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [authToken]);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/food/history/1', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (!response.ok) throw new Error('Failed to load dashboard data');
      const dashboardData = await response.json();
      setData(dashboardData);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCameraClick = () => {
    navigate('/camera');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Unable to load dashboard data</p>
      </div>
    );
  }

  const remainingCalories = data.goal - data.calories;
  const progressPercent = Math.min((data.calories / data.goal) * 100, 100);

  return (
    <div className="space-y-6">
      {/* Progress Circle */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <div className="text-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Today's Progress</h2>
        </div>
        
        <div className="relative w-32 h-32 mx-auto mb-4">
          <svg className="w-32 h-32 transform -rotate-90">
            <circle
              cx="64"
              cy="64"
              r="56"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              className="text-gray-200"
            />
            <circle
              cx="64"
              cy="64"
              r="56"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              strokeDasharray={`${progressPercent * 3.51} 351`}
              className="text-blue-500"
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-800">
                {data.calories}
              </div>
              <div className="text-sm text-gray-500">
                of {data.goal}
              </div>
            </div>
          </div>
        </div>

        <div className="text-center">
          <p className="text-sm text-gray-600">
            {remainingCalories > 0 
              ? `${remainingCalories} calories remaining`
              : `${Math.abs(remainingCalories)} calories over goal`
            }
          </p>
        </div>
      </div>

      {/* Macros Chart */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Macronutrients</h3>
        <MacroChart 
          protein={data.macros.protein}
          carbs={data.macros.carbs}
          fat={data.macros.fat}
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={handleCameraClick}
          className="bg-blue-500 text-white rounded-xl p-4 flex flex-col items-center space-y-2 shadow-sm hover:bg-blue-600 transition-colors"
        >
          <Camera size={24} />
          <span className="font-medium">Add Food</span>
        </button>
        
        <button
          onClick={() => navigate('/history')}
          className="bg-green-500 text-white rounded-xl p-4 flex flex-col items-center space-y-2 shadow-sm hover:bg-green-600 transition-colors"
        >
          <Calendar size={24} />
          <span className="font-medium">History</span>
        </button>
      </div>
    </div>
  );
}

export default Dashboard;
