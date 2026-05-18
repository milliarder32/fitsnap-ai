import React, { useEffect, useState } from 'react';
import { useTelegram } from '../hooks/useTelegram';

interface WeeklyStat {
  date: string;
  calories: number;
}

const History: React.FC = () => {
  const { authToken } = useTelegram();
  const [stats, setStats] = useState<WeeklyStat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, [authToken]);

  const fetchHistory = async () => {
    try {
      const response = await fetch('/api/food/history/7', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (!response.ok) throw new Error('Failed to load history');
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error(error);
      setStats([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">История питания</h1>

      {loading ? (
        <div className="text-gray-500">Загрузка...</div>
      ) : stats.length === 0 ? (
        <div className="text-gray-600">Нет данных за последние 7 дней.</div>
      ) : (
        <div className="bg-white rounded-xl p-4 shadow-sm space-y-3">
          {stats.map((item) => (
            <div key={item.date} className="flex justify-between p-3 border-b last:border-b-0">
              <span>{item.date}</span>
              <span className="font-semibold">{item.calories} kcal</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;
