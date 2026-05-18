import { Telegraf, Context } from 'telegraf';
import { User } from './models/User';

const bot = new Telegraf(process.env.BOT_TOKEN!);

export async function setupBot() {
  // Start command with Mini App button
  bot.start(async (ctx: Context) => {
    const telegramId = ctx.from!.id;
    const firstName = ctx.from!.first_name;
    
    // Register user if new
    await User.findOrCreate(telegramId, firstName);
    
    const keyboard = {
      inline_keyboard: [[
        {
          text: "🍎 Open FitSnap AI",
          web_app: { url: process.env.WEBAPP_URL! }
        }
      ]]
    };
    
    await ctx.reply(
      `Welcome to FitSnap AI! 📱\n\n` +
      `🔍 Snap photos of your food\n` +
      `🤖 Get instant calorie analysis\n` +
      `📊 Track your fitness goals\n\n` +
      `Tap the button below to start:`,
      { reply_markup: keyboard }
    );
  });

  // Inline query for sharing progress
  bot.on('inline_query', async (ctx) => {
    const telegramId = ctx.from.id;
    const user = await User.findById(telegramId);
    
    if (!user) {
      return ctx.answerInlineQuery([]);
    }
    
    const todayCalories = await user.getTodayCalories();
    const progress = Math.round((todayCalories / user.data.daily_calories) * 100);
    
    const results = [{
      type: 'article' as const,
      id: 'progress',
      title: `My FitSnap Progress: ${progress}% of daily goal`,
      description: `${todayCalories}/${user.data.daily_calories} calories today`,
      input_message_content: {
        message_text: `📊 My fitness progress today:\n\n` +
          `🍽️ Calories: ${todayCalories}/${user.data.daily_calories} (${progress}%)\n` +
          `🎯 Goal: ${user.data.goal}\n\n` +
          `Track your food with FitSnap AI: ${process.env.WEBAPP_URL}`
      }
    }];
    
    ctx.answerInlineQuery(results);
  });

  // Set webhook
  if (process.env.WEBHOOK_URL) {
    await bot.telegram.setWebhook(`${process.env.WEBHOOK_URL}/webhook`);
    console.log('✅ Webhook set:', process.env.WEBHOOK_URL);
  }
  
  return bot;
}

// Webhook endpoint
export function handleWebhook() {
  return bot.webhookCallback('/webhook');
}
