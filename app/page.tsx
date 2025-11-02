'use client';

import { useState, useEffect } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface Expense {
  id: string;
  date: string;
  amount: number;
  category: string;
  description: string;
}

interface MonthlyData {
  expenses: Expense[];
  rolloverBalance: number;
}

const CATEGORIES = [
  { name: 'Food', color: '#FF6384' },
  { name: 'Transportation', color: '#36A2EB' },
  { name: 'Entertainment', color: '#FFCE56' },
  { name: 'Shopping', color: '#4BC0C0' },
  { name: 'Bills', color: '#9966FF' },
  { name: 'Health', color: '#FF9F40' },
  { name: 'Other', color: '#C9CBCF' },
];

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [rolloverBalance, setRolloverBalance] = useState(0);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [description, setDescription] = useState('');
  const [monthlyBudget, setMonthlyBudget] = useState(5000);
  const [currentMonth, setCurrentMonth] = useState(new Date().toISOString().slice(0, 7));

  useEffect(() => {
    const stored = localStorage.getItem(`expenses-${currentMonth}`);
    if (stored) {
      const data: MonthlyData = JSON.parse(stored);
      setExpenses(data.expenses);
      setRolloverBalance(data.rolloverBalance);
    } else {
      setExpenses([]);
      const prevMonth = getPreviousMonth(currentMonth);
      const prevData = localStorage.getItem(`expenses-${prevMonth}`);
      if (prevData) {
        const prevMonthData: MonthlyData = JSON.parse(prevData);
        const prevTotal = prevMonthData.expenses.reduce((sum, e) => sum + e.amount, 0);
        const rollover = monthlyBudget - prevTotal + prevMonthData.rolloverBalance;
        setRolloverBalance(rollover > 0 ? rollover : 0);
      }
    }
  }, [currentMonth]);

  useEffect(() => {
    if (expenses.length > 0 || rolloverBalance > 0) {
      localStorage.setItem(`expenses-${currentMonth}`, JSON.stringify({
        expenses,
        rolloverBalance
      }));
    }
  }, [expenses, rolloverBalance, currentMonth]);

  const getPreviousMonth = (month: string) => {
    const date = new Date(month + '-01');
    date.setMonth(date.getMonth() - 1);
    return date.toISOString().slice(0, 7);
  };

  const addExpense = () => {
    if (!amount || parseFloat(amount) <= 0) return;

    const newExpense: Expense = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      amount: parseFloat(amount),
      category,
      description
    };

    setExpenses([...expenses, newExpense]);
    setAmount('');
    setDescription('');
  };

  const deleteExpense = (id: string) => {
    setExpenses(expenses.filter(e => e.id !== id));
  };

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalAvailable = monthlyBudget + rolloverBalance;
  const remaining = totalAvailable - totalExpenses;

  const categoryData = CATEGORIES.map(cat => ({
    name: cat.name,
    value: expenses.filter(e => e.category === cat.name).reduce((sum, e) => sum + e.amount, 0),
    color: cat.color
  })).filter(c => c.value > 0);

  const dailyData = expenses.reduce((acc, expense) => {
    const day = new Date(expense.date).toLocaleDateString();
    const existing = acc.find(d => d.day === day);
    if (existing) {
      existing.amount += expense.amount;
    } else {
      acc.push({ day, amount: expense.amount });
    }
    return acc;
  }, [] as { day: string; amount: number }[]).slice(-7);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-8 text-center">💰 Expense Meter</h1>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h3 className="text-sm text-gray-500 dark:text-gray-400 mb-2">Monthly Budget</h3>
            <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">${monthlyBudget.toFixed(2)}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h3 className="text-sm text-gray-500 dark:text-gray-400 mb-2">Rollover Balance</h3>
            <p className="text-3xl font-bold text-green-600 dark:text-green-400">+${rolloverBalance.toFixed(2)}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h3 className="text-sm text-gray-500 dark:text-gray-400 mb-2">Total Spent</h3>
            <p className="text-3xl font-bold text-red-600 dark:text-red-400">${totalExpenses.toFixed(2)}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h3 className="text-sm text-gray-500 dark:text-gray-400 mb-2">Remaining</h3>
            <p className={`text-3xl font-bold ${remaining >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
              ${remaining.toFixed(2)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add Expense Form */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
              <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">Add Expense</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Amount</label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="0.00"
                    step="0.01"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat.name} value={cat.name}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Description</label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Coffee, taxi, etc."
                  />
                </div>
                <button
                  onClick={addExpense}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition duration-200"
                >
                  Add Expense
                </button>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">Settings</h2>
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Monthly Budget</label>
                <input
                  type="number"
                  value={monthlyBudget}
                  onChange={(e) => setMonthlyBudget(parseFloat(e.target.value) || 0)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  step="100"
                />
              </div>
            </div>
          </div>

          {/* Charts and Expenses */}
          <div className="lg:col-span-2 space-y-6">
            {/* Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">Category Breakdown</h2>
                {categoryData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-gray-500 dark:text-gray-400 text-center py-16">No expenses yet</p>
                )}
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">Daily Spending (Last 7 Days)</h2>
                {dailyData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={dailyData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="amount" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-gray-500 dark:text-gray-400 text-center py-16">No expenses yet</p>
                )}
              </div>
            </div>

            {/* Recent Expenses */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">Recent Expenses</h2>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {expenses.length > 0 ? (
                  [...expenses].reverse().map(expense => (
                    <div key={expense.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-gray-800 dark:text-white">${expense.amount.toFixed(2)}</span>
                          <span className="px-2 py-1 text-xs rounded-full bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                            {expense.category}
                          </span>
                        </div>
                        {expense.description && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{expense.description}</p>
                        )}
                        <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                          {new Date(expense.date).toLocaleString()}
                        </p>
                      </div>
                      <button
                        onClick={() => deleteExpense(expense.id)}
                        className="ml-4 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                      >
                        ✕
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 dark:text-gray-400 text-center py-8">No expenses recorded yet</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
