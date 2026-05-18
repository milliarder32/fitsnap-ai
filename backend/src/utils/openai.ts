import OpenAI from 'openai';
import { analyzeFoodWithGoogleVision } from './googleVision';

function getOpenAIClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.warn('OPENAI_API_KEY is not set; using Google Vision or fallback analysis.');
    return null;
  }
  return new OpenAI({ apiKey });
}

export interface FoodAnalysis {
  foods: Array<{
    name: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    confidence: number;
  }>;
  totalCalories: number;
  confidence: number;
}

export async function analyzeFoodPhoto(imageBase64: string): Promise<FoodAnalysis> {
  const googleVisionResult = await analyzeFoodWithGoogleVision(imageBase64);
  if (googleVisionResult) {
    return googleVisionResult;
  }

  const client = getOpenAIClient();
  if (!client) {
    return {
      foods: [{
        name: "Unknown food item",
        calories: 200,
        protein: 10,
        carbs: 25,
        fat: 8,
        confidence: 0.3
      }],
      totalCalories: 200,
      confidence: 0.3
    };
  }

  try {
    const response = await client.chat.completions.create({
      model: "gpt-4-vision-preview",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Analyze this food image and return a JSON response with nutritional information. \n                     Identify all food items and estimate their nutritional values.\n                     \n                     Return format:\n                     {\n                       "foods": [\n                         {\n                           "name": "food item name",\n                           "calories": number,\n                           "protein": number (grams),\n                           "carbs": number (grams), \n                           "fat": number (grams),\n                           "confidence": number (0-1)\n                         }\n                       ],\n                       "totalCalories": number,\n                       "confidence": number (0-1)\n                     }`
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${imageBase64}`
              }
            }
          ]
        }
      ],
      max_tokens: 500
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error('No response from OpenAI');
    }

    // Parse JSON response
    const analysis = JSON.parse(content) as FoodAnalysis;
    
    // Validate response format
    if (!analysis.foods || !Array.isArray(analysis.foods)) {
      throw new Error('Invalid response format');
    }

    return analysis;
  } catch (error) {
    console.error('OpenAI analysis error:', error);
    
    return {
      foods: [{
        name: "Unknown food item",
        calories: 200,
        protein: 10,
        carbs: 25,
        fat: 8,
        confidence: 0.3
      }],
      totalCalories: 200,
      confidence: 0.3
    };
  }
}

export async function getFoodSuggestions(remainingCalories: number): Promise<string[]> {
  const client = getOpenAIClient();
  if (!client) {
    return [
      "Mixed green salad with grilled chicken",
      "Greek yogurt with berries",
      "Whole grain toast with avocado",
      "Vegetable soup",
      "Apple with almond butter"
    ];
  }

  try {
    const response = await client.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "user",
          content: `Suggest 5 healthy food options that are approximately ${remainingCalories} calories total. \n                   Return as a simple JSON array of strings: ["food 1", "food 2", ...]`
        }
      ],
      max_tokens: 200
    });

    const content = response.choices[0].message.content;
    if (!content) return [];

    return JSON.parse(content) as string[];
  } catch (error) {
    console.error('Food suggestions error:', error);
    return [
      "Mixed green salad with grilled chicken",
      "Greek yogurt with berries",
      "Whole grain toast with avocado",
      "Vegetable soup",
      "Apple with almond butter"
    ];
  }
}
