import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { Plus, Minus, Trash2, Calendar, DollarSign, PieChart } from 'lucide-react'
import './App.css'

function App() {
  // Default categories
  const defaultCategories = [
    { id: 1, name: 'Milk and Eggs' },
    { id: 2, name: 'Vegetables and Fruits' },
    { id: 3, name: 'Kitchen and Bathroom' },
    { id: 4, name: 'Meat' }
  ]

  // State management
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  })
  
  const [monthlyData, setMonthlyData] = useState(() => {
    const saved = localStorage.getItem('expenseTrackerData')
    if (saved) {
      return JSON.parse(saved)
    }
    return {}
  })

  // Get current month data or initialize
  const getCurrentMonthData = () => {
    return monthlyData[currentMonth] || {
      budget: 0,
      categories: [...defaultCategories],
      expenses: [],
      nextCategoryId: 5,
      nextExpenseId: 1
    }
  }

  const [currentData, setCurrentData] = useState(getCurrentMonthData())
  const [newCategoryName, setNewCategoryName] = useState('')
  const [expenseForm, setExpenseForm] = useState({
    category: '',
    amount: '',
    type: 'subtract',
    note: ''
  })

  // Save to localStorage whenever data changes
  useEffect(() => {
    const updatedMonthlyData = {
      ...monthlyData,
      [currentMonth]: currentData
    }
    setMonthlyData(updatedMonthlyData)
    localStorage.setItem('expenseTrackerData', JSON.stringify(updatedMonthlyData))
  }, [currentData, currentMonth])

  // Update current data when month changes
  useEffect(() => {
    setCurrentData(getCurrentMonthData())
  }, [currentMonth])

  // Add new category
  const addCategory = () => {
    if (newCategoryName.trim()) {
      setCurrentData(prev => ({
        ...prev,
        categories: [...prev.categories, {
          id: prev.nextCategoryId,
          name: newCategoryName.trim()
        }],
        nextCategoryId: prev.nextCategoryId + 1
      }))
      setNewCategoryName('')
    }
  }

  // Delete category
  const deleteCategory = (categoryId) => {
    if (categoryId <= 4) return // Don't delete default categories
    setCurrentData(prev => ({
      ...prev,
      categories: prev.categories.filter(cat => cat.id !== categoryId),
      expenses: prev.expenses.filter(exp => exp.category !== categoryId.toString())
    }))
  }

  // Set budget
  const setBudget = (budget) => {
    setCurrentData(prev => ({
      ...prev,
      budget: parseFloat(budget) || 0
    }))
  }

  // Add expense
  const addExpense = () => {
    if (expenseForm.category && expenseForm.amount) {
      const amount = parseFloat(expenseForm.amount)
      if (amount > 0) {
        setCurrentData(prev => ({
          ...prev,
          expenses: [...prev.expenses, {
            id: prev.nextExpenseId,
            category: expenseForm.category,
            amount: amount,
            type: expenseForm.type,
            note: expenseForm.note,
            date: new Date().toISOString()
          }],
          nextExpenseId: prev.nextExpenseId + 1
        }))
        setExpenseForm({
          category: '',
          amount: '',
          type: 'subtract',
          note: ''
        })
      }
    }
  }

  // Delete expense
  const deleteExpense = (expenseId) => {
    setCurrentData(prev => ({
      ...prev,
      expenses: prev.expenses.filter(exp => exp.id !== expenseId)
    }))
  }

  // Calculate totals
  const calculateTotals = () => {
    const totals = {}
    currentData.categories.forEach(cat => {
      totals[cat.id] = {
        name: cat.name,
        spent: 0,
        added: 0,
        net: 0
      }
    })

    currentData.expenses.forEach(expense => {
      const categoryId = parseInt(expense.category)
      if (totals[categoryId]) {
        if (expense.type === 'subtract') {
          totals[categoryId].spent += expense.amount
        } else {
          totals[categoryId].added += expense.amount
        }
        totals[categoryId].net = totals[categoryId].added - totals[categoryId].spent
      }
    })

    return totals
  }

  const totals = calculateTotals()
  const totalSpent = Object.values(totals).reduce((sum, cat) => sum + cat.spent, 0)
  const totalAdded = Object.values(totals).reduce((sum, cat) => sum + cat.added, 0)
  const remainingBudget = currentData.budget + totalAdded - totalSpent

  // Get available months
  const availableMonths = Object.keys(monthlyData).sort().reverse()

  // Delete month data
  const deleteMonthData = (month) => {
    if (month === currentMonth) return // Don't delete current month
    const updatedData = { ...monthlyData }
    delete updatedData[month]
    setMonthlyData(updatedData)
    localStorage.setItem('expenseTrackerData', JSON.stringify(updatedData))
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <CardTitle className="text-2xl font-bold flex items-center gap-2">
                <DollarSign className="h-6 w-6" />
                Monthly Expense Tracker
              </CardTitle>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <Select value={currentMonth} onValueChange={setCurrentMonth}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 12 }, (_, i) => {
                      const date = new Date()
                      date.setMonth(date.getMonth() - i)
                      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
                      return (
                        <SelectItem key={monthKey} value={monthKey}>
                          {date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}
                        </SelectItem>
                      )
                    })}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">${currentData.budget.toFixed(2)}</div>
                <div className="text-sm text-gray-600">Monthly Budget</div>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-600">${totalSpent.toFixed(2)}</div>
                <div className="text-sm text-gray-600">Total Spent</div>
              </div>
              <div className={`text-center p-4 rounded-lg ${remainingBudget >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
                <div className={`text-2xl font-bold ${remainingBudget >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ${remainingBudget.toFixed(2)}
                </div>
                <div className="text-sm text-gray-600">Remaining</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="expenses" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="expenses">Expenses</TabsTrigger>
            <TabsTrigger value="budget">Budget</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="summary">Summary</TabsTrigger>
          </TabsList>

          {/* Expenses Tab */}
          <TabsContent value="expenses" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Add Expense</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Select value={expenseForm.category} onValueChange={(value) => setExpenseForm(prev => ({ ...prev, category: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {currentData.categories.map(cat => (
                        <SelectItem key={cat.id} value={cat.id.toString()}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    placeholder="Amount"
                    value={expenseForm.amount}
                    onChange={(e) => setExpenseForm(prev => ({ ...prev, amount: e.target.value }))}
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    variant={expenseForm.type === 'subtract' ? 'default' : 'outline'}
                    onClick={() => setExpenseForm(prev => ({ ...prev, type: 'subtract' }))}
                    className="flex-1"
                  >
                    <Minus className="h-4 w-4 mr-2" />
                    Subtract
                  </Button>
                  <Button
                    variant={expenseForm.type === 'add' ? 'default' : 'outline'}
                    onClick={() => setExpenseForm(prev => ({ ...prev, type: 'add' }))}
                    className="flex-1"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add
                  </Button>
                </div>
                <Textarea
                  placeholder="Note (optional)"
                  value={expenseForm.note}
                  onChange={(e) => setExpenseForm(prev => ({ ...prev, note: e.target.value }))}
                />
                <Button onClick={addExpense} className="w-full">
                  Add Expense
                </Button>
              </CardContent>
            </Card>

            {/* Expenses List */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Expenses</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {currentData.expenses.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">No expenses recorded this month</p>
                  ) : (
                    currentData.expenses.slice().reverse().map(expense => {
                      const category = currentData.categories.find(cat => cat.id.toString() === expense.category)
                      return (
                        <div key={expense.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline">{category?.name}</Badge>
                              <span className={`font-semibold ${expense.type === 'subtract' ? 'text-red-600' : 'text-green-600'}`}>
                                {expense.type === 'subtract' ? '-' : '+'}${expense.amount.toFixed(2)}
                              </span>
                            </div>
                            {expense.note && <p className="text-sm text-gray-600 mt-1">{expense.note}</p>}
                            <p className="text-xs text-gray-400">
                              {new Date(expense.date).toLocaleDateString()} {new Date(expense.date).toLocaleTimeString()}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteExpense(expense.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      )
                    })
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Budget Tab */}
          <TabsContent value="budget">
            <Card>
              <CardHeader>
                <CardTitle>Set Monthly Budget</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  type="number"
                  placeholder="Enter monthly budget"
                  value={currentData.budget}
                  onChange={(e) => setBudget(e.target.value)}
                />
                <p className="text-sm text-gray-600">
                  Set your monthly budget to track your spending against your planned expenses.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Categories Tab */}
          <TabsContent value="categories" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Add New Category</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Category name"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addCategory()}
                  />
                  <Button onClick={addCategory}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Categories</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {currentData.categories.map(category => (
                    <div key={category.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span>{category.name}</span>
                      {category.id > 4 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteCategory(category.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Summary Tab */}
          <TabsContent value="summary" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5" />
                  Monthly Summary by Category
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(totals).map(([categoryId, data]) => (
                    <div key={categoryId} className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="font-semibold">{data.name}</h3>
                        <Badge variant={data.net >= 0 ? 'default' : 'destructive'}>
                          Net: ${data.net.toFixed(2)}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="text-red-600">
                          Spent: ${data.spent.toFixed(2)}
                        </div>
                        <div className="text-green-600">
                          Added: ${data.added.toFixed(2)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Previous Months Data Management */}
            {availableMonths.length > 1 && (
              <Card>
                <CardHeader>
                  <CardTitle>Previous Months Data</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {availableMonths.filter(month => month !== currentMonth).map(month => {
                      const date = new Date(month + '-01')
                      const monthName = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
                      return (
                        <div key={month} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <span>{monthName}</span>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => deleteMonthData(month)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </Button>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

export default App

