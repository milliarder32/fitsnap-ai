import React, { useEffect, useState } from 'react';
import { useTelegram } from '../hooks/useTelegram';

const Settings: React.FC = () => {
  const { authToken } = useTelegram();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, [authToken]);

  const fetchProfile = async () => {
    try {
      const response = await fetch('/api/user/profile', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (!response.ok) throw new Error('Failed');
      const data = await response.json();
      setProfile(data);
    } catch (error) {
      console.error(error);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Настройки</h1>
      {loading ? (
        <p className="text-gray-500">Загрузка профиля...</p>
      ) : profile ? (
        <div className="bg-white rounded-xl p-6 shadow-sm space-y-3">
          <div><strong>Имя:</strong> {profile.first_name || 'Local User'}</div>
          <div><strong>Возраст:</strong> {profile.age ?? 'Не задан'}</div>
          <div><strong>Вес:</strong> {profile.weight ? `${profile.weight} кг` : 'Не задан'}</div>
          <div><strong>Рост:</strong> {profile.height ? `${profile.height} см` : 'Не задан'}</div>
          <div><strong>Активность:</strong> {profile.activity_level}</div>
          <div><strong>Цель:</strong> {profile.goal}</div>
          <div><strong>Калорийность:</strong> {profile.daily_calories ?? 'Не задана'} kcal</div>
        </div>
      ) : (
        <p className="text-red-600">Не удалось загрузить профиль.</p>
      )}
    </div>
  );
};

export default Settings;
