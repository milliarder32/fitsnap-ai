export function calculateBMR(weight: number, height: number, age: number, gender: 'male' | 'female'): number {
  // Mifflin-St Jeor Equation
  const baseBMR = (10 * weight) + (6.25 * height) - (5 * age);
  return gender === 'male' ? baseBMR + 5 : baseBMR - 161;
}

export function calculateDailyCalories(
  bmr: number, 
  activityLevel: string, 
  goal: string
): number {
  // Activity multipliers
  const activityMultipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9
  };

  const multiplier = activityMultipliers[activityLevel as keyof typeof activityMultipliers] || 1.55;
  let dailyCalories = bmr * multiplier;

  // Goal adjustments
  switch (goal) {
    case 'lose':
      dailyCalories -= 500; // Moderate deficit
      break;
    case 'gain':
      dailyCalories += 500; // Moderate surplus
      break;
    case 'maintain':
    default:
      // No change
      break;
  }

  return Math.round(dailyCalories);
}

export function calculateMacroPercentages(protein: number, carbs: number, fat: number) {
  const total = protein + carbs + fat;
  if (total === 0) return { protein: 0, carbs: 0, fat: 0 };

  return {
    protein: Math.round((protein / total) * 100),
    carbs: Math.round((carbs / total) * 100),
    fat: Math.round((fat / total) * 100)
  };
}
