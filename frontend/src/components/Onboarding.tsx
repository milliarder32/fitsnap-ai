import React, { useState } from 'react';
import { useTelegram } from '../hooks/useTelegram';

const Onboarding: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const { authToken } = useTelegram();
  const [form, setForm] = useState({
    age: '',
    weight: '',
    height: '',
    activity_level: 'moderate',
    goal: 'maintain'
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field: string, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSaving(true);

    try {
      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({
          age: Number(form.age),
          weight: Number(form.weight),
          height: Number(form.height),
          activity_level: form.activity_level,
          goal: form.goal
        })
      });

      if (!response.ok) {
        const body = await response.json();
        setError(body?.error || 'Не удалось сохранить профиль');
        return;
      }

      onComplete();
    } catch (err) {
      setError('Ошибка сохранения профиля');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold">Добро пожаловать в FitSnap AI</h1>
        <p className="text-gray-600 mt-2">Заполните профиль, чтобы начать отслеживать калории.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 bg-white rounded-xl p-6 shadow-sm">
        <div>
          <label className="block text-sm font-medium text-gray-700">Возраст</label>
          <input
            className="input"
            type="number"
            min="10"
            value={form.age}
            onChange={(e) => handleChange('age', e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Вес (кг)</label>
          <input
            className="input"
            type="number"
            min="30"
            step="0.1"
            value={form.weight}
            onChange={(e) => handleChange('weight', e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Рост (см)</label>
          <input
            className="input"
            type="number"
            min="120"
            step="0.1"
            value={form.height}
            onChange={(e) => handleChange('height', e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Уровень активности</label>
          <select
            className="input"
            value={form.activity_level}
            onChange={(e) => handleChange('activity_level', e.target.value)}
          >
            <option value="sedentary">Малоподвижный</option>
            <option value="light">Легкая активность</option>
            <option value="moderate">Умеренная активность</option>
            <option value="active">Высокая активность</option>
            <option value="very_active">Очень высокая активность</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Цель</label>
          <select
            className="input"
            value={form.goal}
            onChange={(e) => handleChange('goal', e.target.value)}
          >
            <option value="lose">Похудеть</option>
            <option value="maintain">Поддерживать</option>
            <option value="gain">Набрать</option>
          </select>
        </div>

        {error && <div className="text-red-600">{error}</div>}

        <button type="submit" className="btn-primary w-full" disabled={saving}>
          {saving ? 'Сохраняем…' : 'Сохранить профиль'}
        </button>
      </form>
    </div>
  );
};

export default Onboarding;
