/* eslint-disable react-refresh/only-export-components */
import { createContext, useEffect, useState } from "react";
import type { UserTransaction } from "../types/types";

interface ExpenseContextType {
    transactions: UserTransaction[]
    addTransaction: (transaction: UserTransaction) => void
    income: number
    expenses: number
}

export const ExpenseContext = createContext<ExpenseContextType>({
    transactions: [],
    addTransaction: () => { },
    income: 0,
    expenses: 0
})

const getInitialTransactions = (): UserTransaction[] => {
    const stored = localStorage.getItem('transactions')
    return stored ? JSON.parse(stored) : []
}

const getInitialIncome = (): number => {
    const stored = localStorage.getItem('income')
    return stored ? Number(stored) : 0
}

const getInitialExpenses = (): number => {
    const stored = localStorage.getItem('expenses')
    return stored ? Number(stored) : 0
}

export const ExpenseProvider = ({ children }: { children: React.ReactNode }) => {
    const [transactions, setTransactions] = useState<UserTransaction[]>(getInitialTransactions)
    const [income, setIncome] = useState<number>(getInitialIncome)
    const [expenses, setExpenses] = useState<number>(getInitialExpenses)

    const addTransaction = (transaction: UserTransaction) => {
        if (transaction.type === 'income') {
            setIncome(prev => prev + transaction.amount)
        } else {
            setExpenses(prev => prev + transaction.amount)
        }
        setTransactions(prev => [...prev, transaction])
    }

    useEffect(() => {
        localStorage.setItem('transactions', JSON.stringify(transactions))
        localStorage.setItem('income', income.toString())
        localStorage.setItem('expenses', expenses.toString())
    }, [transactions, income, expenses])


    return (
        <ExpenseContext.Provider value={{ transactions, addTransaction, income, expenses }}>
            {children}
        </ExpenseContext.Provider>
    )
}