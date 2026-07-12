import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';
import Goal from '../models/Goal.js';
import Reminder from '../models/Reminder.js';
import Category from '../models/Category.js';

// @desc    Process chatbot message and return custom financial insights
// @route   POST /api/chatbot/chat
// @access  Private
export const processChat = async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a message for the chatbot',
      data: null
    });
  }

  try {
    // 1. Fetch User Financial Context
    const userId = req.user.id;
    const transactions = await Transaction.find({ user: userId }).populate('category');
    const budgets = await Budget.find({ user: userId }).populate('category');
    const goals = await Goal.find({ user: userId });
    const reminders = await Reminder.find({ user: userId, status: 'pending' });

    // 2. Perform Calculations
    let totalIncome = 0;
    let totalExpenses = 0;
    const categorySpending = {};

    transactions.forEach((t) => {
      if (t.type === 'income') {
        totalIncome += t.amount;
      } else {
        totalExpenses += t.amount;
        const catName = t.category?.name || 'Uncategorized';
        categorySpending[catName] = (categorySpending[catName] || 0) + t.amount;
      }
    });

    const balance = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;

    // Sort category spending highest first
    const sortedCategories = Object.entries(categorySpending)
      .sort((a, b) => b[1] - a[1])
      .map(([name, amount]) => ({ name, amount }));

    // Budgets check
    const exceededBudgets = budgets.filter(b => b.spentAmount > b.limitAmount);
    const closeBudgets = budgets.filter(b => b.spentAmount > b.limitAmount * 0.8 && b.spentAmount <= b.limitAmount);

    // 3. Check for external Gemini API Key
    if (process.env.GEMINI_API_KEY) {
      try {
        const prompt = `
          You are FinTrack AI, a professional financial advisor.
          
          Here is the user's real-time financial report:
          - Total Income: $${totalIncome.toFixed(2)}
          - Total Expenses: $${totalExpenses.toFixed(2)}
          - Net Balance: $${balance.toFixed(2)}
          - Savings Rate: ${savingsRate.toFixed(1)}%
          
          Category Spending Breakdown (Highest to Lowest):
          ${sortedCategories.map(c => `- ${c.name}: $${c.amount.toFixed(2)}`).join('\n')}
          
          Monthly Budgets Set:
          ${budgets.map(b => `- ${b.category?.name}: Spent $${b.spentAmount.toFixed(2)} of $${b.limitAmount.toFixed(2)} (Month: ${b.month})`).join('\n')}
          
          Active Savings Goals:
          ${goals.map(g => `- ${g.name}: Saved $${g.currentAmount.toFixed(2)} of $${g.targetAmount.toFixed(2)} (Target Date: ${new Date(g.deadline).toLocaleDateString()})`).join('\n')}
          
          Upcoming Bill Reminders:
          ${reminders.map(r => `- ${r.title}: $${r.amount.toFixed(2)} due on ${new Date(r.dueDate).toLocaleDateString()}`).join('\n')}
          
          The user says: "${message}"
          
          Provide a highly specific, action-oriented response in clean markdown format. Give advice on how they can reduce expenses, stay within their budget, and reach their goals based on the data above. Keep it friendly and concise.
        `;

        // We can query Gemini using official fetch or API call
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }]
          })
        });
        const data = await response.json();
        if (data.candidates && data.candidates[0]?.content?.parts[0]?.text) {
          return res.status(200).json({
            success: true,
            data: {
              reply: data.candidates[0].content.parts[0].text
            }
          });
        }
      } catch (err) {
        console.error('Gemini API call failed, falling back to local advisor:', err.message);
      }
    }

    // 4. Local Rule-Based Financial Advisor Engine (Standard Fallback)
    let reply = `### Hello! I am your FinTrack Personal Financial Advisor. 📊\n\n`;

    // Process general inquiry keywords
    const msgLower = message.toLowerCase();

    if (msgLower.includes('reduce') || msgLower.includes('expense') || msgLower.includes('save') || msgLower.includes('help') || msgLower.includes('report')) {
      reply += `Based on an audit of your financial logs, here is my analysis and custom tips to help you reduce expenses:\n\n`;
      
      // Summary Overview
      reply += `#### 💼 Current Standing\n`;
      reply += `- **Income**: \`$${totalIncome.toFixed(2)}\`\n`;
      reply += `- **Expenses**: \`$${totalExpenses.toFixed(2)}\`\n`;
      reply += `- **Net Savings**: \`$${balance.toFixed(2)}\` (Savings Rate: **${savingsRate.toFixed(1)}%**)\n\n`;

      // Top expenses warning
      if (sortedCategories.length > 0) {
        reply += `#### 🔍 Top Expense Categories\n`;
        sortedCategories.slice(0, 3).forEach((c, idx) => {
          const percentage = totalExpenses > 0 ? (c.amount / totalExpenses) * 100 : 0;
          reply += `${idx + 1}. **${c.name}**: \`$${c.amount.toFixed(2)}\` (${percentage.toFixed(1)}% of all expenses)\n`;
        });
        reply += `\n`;
      }

      // Budget alerts
      if (exceededBudgets.length > 0 || closeBudgets.length > 0) {
        reply += `#### ⚠️ Budget Warnings\n`;
        exceededBudgets.forEach(b => {
          reply += `- **Exceeded**: You spent \`$${b.spentAmount.toFixed(2)}\` on **${b.category?.name || 'Category'}**, exceeding your limit of \`$${b.limitAmount.toFixed(2)}\`!\n`;
        });
        closeBudgets.forEach(b => {
          reply += `- **Warning**: You are close to exceeding your budget for **${b.category?.name || 'Category'}** (Spent \`$${b.spentAmount.toFixed(2)}\` of \`$${b.limitAmount.toFixed(2)}\`)\n`;
        });
        reply += `\n`;
      }

      // Actionable Recommendations
      reply += `#### 💡 Recommendations to Cut Spending:\n`;
      
      let tipsCount = 0;
      sortedCategories.forEach(c => {
        if (c.name.toLowerCase() === 'food' && c.amount > 0) {
          reply += `- **Food & Dining**: Food accounts for \`$${c.amount.toFixed(2)}\`. Setting a meal prep schedule or reducing dining out by just 20% would save you up to \`$${(c.amount * 0.2).toFixed(2)}\` this month.\n`;
          tipsCount++;
        }
        if (c.name.toLowerCase() === 'shopping' && c.amount > 0) {
          reply += `- **Impulse Shopping**: You spent \`$${c.amount.toFixed(2)}\` on shopping. Try the **48-Hour Rule**: wait 48 hours before purchasing non-essential items to see if you still want them.\n`;
          tipsCount++;
        }
        if (c.name.toLowerCase() === 'entertainment' && c.amount > 0) {
          reply += `- **Subscriptions & Entertainment**: Entertainment is \`$${c.amount.toFixed(2)}\`. Audit your active media subscriptions. Canceling one unused streaming service can save $10-$20 monthly.\n`;
          tipsCount++;
        }
        if (c.name.toLowerCase() === 'travel' || c.name.toLowerCase() === 'fuel') {
          reply += `- **Transportation**: Try carpooling, cycling, or public transport once a week to cut your travel expenses down.\n`;
          tipsCount++;
        }
      });

      if (tipsCount === 0) {
        reply += `- **Generic Savings**: Try setting strict monthly category limits using our **Budgets** tool. Setting a budget can reduce category spending by up to 15% simply due to increased awareness.\n`;
        reply += `- **Pay Yourself First**: Set up automatic savings goals. Even saving 10% of your income first ensures you build wealth before spending.\n`;
      }
      
      // Goals check
      if (goals.length > 0) {
        reply += `\n#### 🎯 Savings Progress\n`;
        goals.forEach(g => {
          const progress = g.targetAmount > 0 ? (g.currentAmount / g.targetAmount) * 100 : 0;
          reply += `- **${g.name}**: Completed **${progress.toFixed(1)}%** (\`$${g.currentAmount}\` of \`$${g.targetAmount}\`)\n`;
        });
      }
    } else {
      // Conversational responses
      if (msgLower.includes('hello') || msgLower.includes('hi')) {
        reply += `Hello! How can I help you manage your finances today? Try asking me:
- *"How can I reduce my expenses?"*
- *"Give me a summary of my financial report"*
- *"How is my budget looking?"*`;
      } else if (msgLower.includes('budget')) {
        reply += `Here is your Budget status:\n\n`;
        if (budgets.length === 0) {
          reply += `You have not set any budgets yet! Head over to the Budgets page to establish limits on your categories.`;
        } else {
          budgets.forEach(b => {
            const remaining = b.limitAmount - b.spentAmount;
            reply += `- **${b.category?.name || 'Category'}**: Spent \`$${b.spentAmount}\` / \`$${b.limitAmount}\` (${remaining >= 0 ? `\`$${remaining}\` left` : `\`$${Math.abs(remaining)}\` overdrawn`})\n`;
          });
        }
      } else if (msgLower.includes('bill') || msgLower.includes('reminder')) {
        reply += `Here are your pending bill reminders:\n\n`;
        if (reminders.length === 0) {
          reply += `You have no pending bills scheduled! Nice job staying on top of your bills.`;
        } else {
          reminders.forEach(r => {
            reply += `- **${r.title}**: \`$${r.amount.toFixed(2)}\` due on ${new Date(r.dueDate).toLocaleDateString()}\n`;
          });
        }
      } else {
        reply += `I received your message! I can help you analyze your income, expenses, budgets, savings goals, and bill reminders. 

To get a detailed review of your spending and specific advice on how to save money, try asking:
**"How can I reduce my expenses?"**`;
      }
    }

    res.status(200).json({
      success: true,
      data: {
        reply
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null
    });
  }
};
