import './App.css'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Analytics from './pages/ExpenseAnalytics'
import Transactions from './pages/UserTransactions'
import { ExpenseProvider } from './contexts/ExpenseContext'

function App() {

  return (
    <ExpenseProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Transactions />} />
          <Route path="/analytics" element={<Analytics />} />
        </Routes>
      </Router>
    </ExpenseProvider>
  )
}

export default App
