import { useState, useEffect } from "react";
import { format } from "date-fns";

export type Expense = {
  id: string;
  amount: number;
  category: string;
  date: string; // ISO string
  description: string;
};

export type Budget = {
  category: string;
  limit: number;
};

const DEFAULT_CATEGORIES = [
  "Housing",
  "Food",
  "Transportation",
  "Utilities",
  "Entertainment",
  "Healthcare",
  "Shopping",
  "Personal Care",
  "Education",
  "Savings",
  "Other"
];

const INITIAL_EXPENSES: Expense[] = [
  { id: "1", amount: 1500, category: "Food", date: new Date().toISOString(), description: "Grocery shopping" },
  { id: "2", amount: 450, category: "Transportation", date: new Date().toISOString(), description: "Uber to work" },
  { id: "3", amount: 12000, category: "Housing", date: new Date(Date.now() - 86400000 * 2).toISOString(), description: "Rent payment" },
  { id: "4", amount: 800, category: "Entertainment", date: new Date(Date.now() - 86400000 * 5).toISOString(), description: "Movie night" },
];

const INITIAL_BUDGETS: Budget[] = [
  { category: "Food", limit: 5000 },
  { category: "Housing", limit: 15000 },
  { category: "Transportation", limit: 3000 },
  { category: "Entertainment", limit: 2000 },
];

export function useFinanceStore() {
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const stored = localStorage.getItem("expenses");
    return stored ? JSON.parse(stored) : INITIAL_EXPENSES;
  });

  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const stored = localStorage.getItem("budgets");
    return stored ? JSON.parse(stored) : INITIAL_BUDGETS;
  });

  useEffect(() => {
    localStorage.setItem("expenses", JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem("budgets", JSON.stringify(budgets));
  }, [budgets]);

  const addExpense = (expense: Omit<Expense, "id">) => {
    const newExpense = { ...expense, id: crypto.randomUUID() };
    setExpenses((prev) => [newExpense, ...prev]);
  };

  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  const updateBudget = (category: string, limit: number) => {
    setBudgets((prev) => {
      const existing = prev.find((b) => b.category === category);
      if (existing) {
        return prev.map((b) => (b.category === category ? { ...b, limit } : b));
      }
      return [...prev, { category, limit }];
    });
  };

  const getCategoryTotal = (category: string) => {
    return expenses
      .filter((e) => e.category === category)
      .reduce((sum, e) => sum + e.amount, 0);
  };
  
  const getCategoryBudget = (category: string) => {
    return budgets.find((b) => b.category === category)?.limit || 0;
  };

  return {
    expenses,
    budgets,
    categories: DEFAULT_CATEGORIES,
    addExpense,
    deleteExpense,
    updateBudget,
    getCategoryTotal,
    getCategoryBudget
  };
}
