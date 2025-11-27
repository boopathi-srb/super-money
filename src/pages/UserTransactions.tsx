import { useContext, useMemo, useState } from "react"
import { ExpenseContext } from "../contexts/ExpenseContext"
import type { UserTransaction } from "../types/types";
import useDebounce from "../hooks/useDebounce";
import "./UserTransactions.css";

interface Filters {
    type: 'income' | 'expense' | "",
    category: string,
    amount: {
        from: number,
        to: number
    }
}

const UserTransactions = () => {
    const { transactions, income, expenses, addTransaction } = useContext(ExpenseContext);
    const [filters, setFilters] = useState<Filters>({ type: "", category: '', amount: { from: 0, to: 0 } })
    const debouncedFilters = useDebounce(filters, 300);
    const filteredTransactions = useMemo(() => {
        return transactions.filter(transaction => {
            const matchesType = !debouncedFilters.type || transaction.type === debouncedFilters.type
            const matchesCategory = !debouncedFilters.category || transaction.category === debouncedFilters.category
            const matchesAmount = !debouncedFilters.amount.from || transaction.amount >= debouncedFilters.amount.from && (!debouncedFilters.amount.to || transaction.amount <= debouncedFilters.amount.to)
            return matchesType && matchesCategory && matchesAmount
        })
    }, [transactions, debouncedFilters])
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [newTransaction, setNewTransaction] = useState<Omit<UserTransaction, 'id'>>({ amount: 0, category: '', type: 'income', date: new Date() });
    const handleAddTransaction = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const fullTransaction: UserTransaction = { ...newTransaction, id: crypto.randomUUID(), date: new Date() };
        addTransaction(fullTransaction);
        setIsDrawerOpen(false);
        setNewTransaction({ amount: 0, category: '', type: 'income', date: new Date() } as Omit<UserTransaction, 'id'>);
    }
    const handleCancel = () => {
        setIsDrawerOpen(false);
        setNewTransaction({ amount: 0, category: '', type: 'income' } as Omit<UserTransaction, 'id'>);
    }
    return (
        <div className="user-transactions">
            <h1>Transactions</h1>
            <div className="summary-cards">
                <div className="summary-card">
                    <h2>Income</h2>
                    <p>₹{income.toLocaleString('en-IN')}</p>
                </div>
                <div className="summary-card">
                    <h2>Expenses</h2>
                    <p>₹{expenses.toLocaleString('en-IN')}</p>
                </div>
                <div className="summary-card">
                    <h2>Balance</h2>
                    <p>₹{(income - expenses).toLocaleString('en-IN')}</p>
                </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="filters">
                    <div className="filter-group">
                        <label htmlFor="type" className="label">Type</label>
                        <select value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value as 'income' | 'expense' })}>
                            <option value="">All</option>
                            <option value="income">Income</option>
                            <option value="expense">Expense</option>
                        </select>
                    </div>
                    <div className="filter-group">
                        <label htmlFor="category" className="label">Category</label>
                        <select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
                            <option value="">All</option>
                            <option value="food">Food</option>
                            <option value="transport">Transport</option>
                            <option value="housing">Housing</option>
                            <option value="utilities">Utilities</option>
                            <option value="entertainment">Entertainment</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                    <div className="filter-group">
                        <div className="amount-range-labels">
                            <label htmlFor="from-amount" className="label">From Amount</label>
                            <label htmlFor="to-amount" className="label">To Amount</label>
                        </div>
                        <div className="amount-range">
                            <input type="number" placeholder="Min" value={filters.amount.from || ''} onChange={(e) => setFilters({ ...filters, amount: { ...filters.amount, from: Number(e.target.value) } })} />
                            <input type="number" placeholder="Max" value={filters.amount.to || ''} onChange={(e) => setFilters({ ...filters, amount: { ...filters.amount, to: Number(e.target.value) } })} />
                        </div>
                    </div>
                </div>
                <button className="add-transaction-button" onClick={() => setIsDrawerOpen(true)}>Add Transaction</button>
            </div>

            <div>
                <table>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Amount</th>
                            <th>Category</th>
                            <th>Type</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredTransactions.map((transaction: UserTransaction) => (
                            <tr key={transaction.id}>
                                <td>{new Date(transaction.date).toLocaleDateString('en-IN')}</td>
                                <td className={transaction.type === 'income' ? 'amount-income' : 'amount-expense'}>
                                    {transaction.type === 'income' ? '+' : '-'}₹{transaction.amount.toLocaleString('en-IN')}
                                </td>
                                <td>{transaction.category}</td>
                                <td>
                                    <span className={`type-badge type-badge--${transaction.type}`}>
                                        {transaction.type}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isDrawerOpen && <div className="drawer">
                <div className="drawer-content">
                    <h2 className="drawer-title">Add New Transaction</h2>
                    <div className="drawer-body">
                        <form onSubmit={handleAddTransaction}>
                            <div className="drawer-form">
                                <div className="drawer-form-group">
                                    <label htmlFor="amount" className="drawer-form-label">Amount</label>
                                    <input type="number" value={newTransaction.amount || ''} onChange={(e) => setNewTransaction({ ...newTransaction, amount: Number(e.target.value) })} name="amount" id="amount" placeholder="Enter amount" />
                                </div>
                                <div className="drawer-form-group">
                                    <label htmlFor="type" className="drawer-form-label">Type</label>
                                    <select value={newTransaction.type} onChange={(e) => setNewTransaction({ ...newTransaction, type: e.target.value as 'income' | 'expense' })} name="type" id="type">
                                        <option value="income">Income</option>
                                        <option value="expense">Expense</option>
                                    </select>
                                </div>
                                {newTransaction.type === 'expense' && <div className="drawer-form-group">
                                    <label htmlFor="category" className="drawer-form-label">Category</label>
                                    <select value={newTransaction.category} onChange={(e) => setNewTransaction({ ...newTransaction, category: e.target.value })} name="category" id="category">
                                        <option value="food">Food</option>
                                        <option value="transport">Transport</option>
                                        <option value="housing">Housing</option>
                                        <option value="utilities">Utilities</option>
                                        <option value="entertainment">Entertainment</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>}

                                <button type="submit" className="drawer-form-button">Add Transaction</button>
                                <button type="button" className="drawer-form-button" onClick={handleCancel}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>}
        </div>
    );
};

export default UserTransactions;