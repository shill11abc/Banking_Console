import { useState, useRef, useEffect } from 'react';
import { DollarSign, ArrowDownCircle, ArrowUpCircle, Wallet, TrendingUp, Sparkles, CreditCard } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type Transaction = {
  id: number;
  type: 'deposit' | 'withdraw' | 'check';
  amount?: number;
  balance: number;
  timestamp: Date;
};

export function BankingConsole() {
  const [balance, setBalance] = useState(1000.00);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [inputAmount, setInputAmount] = useState('');
  const [currentView, setCurrentView] = useState<'menu' | 'deposit' | 'withdraw'>('menu');
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (currentView !== 'menu') {
      inputRef.current?.focus();
    }
  }, [currentView]);

  const addTransaction = (type: 'deposit' | 'withdraw' | 'check', amount: number | undefined, newBalance: number) => {
    setTransactions(prev => [
      {
        id: Date.now(),
        type,
        amount,
        balance: newBalance,
        timestamp: new Date()
      },
      ...prev
    ].slice(0, 10)); // Keep last 10 transactions
  };

  const showSuccessAnimation = (message: string) => {
    setSuccessMessage(message);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleDeposit = (amount: number) => {
    if (amount <= 0) {
      alert('Please enter a positive amount');
      return;
    }
    const newBalance = balance + amount;
    setBalance(newBalance);
    addTransaction('deposit', amount, newBalance);
    showSuccessAnimation(`Successfully deposited $${amount.toFixed(2)}`);
    setCurrentView('menu');
    setInputAmount('');
  };

  const handleWithdraw = (amount: number) => {
    if (amount <= 0) {
      alert('Please enter a positive amount');
      return;
    }
    if (amount > balance) {
      alert(`Insufficient funds. Current balance: $${balance.toFixed(2)}`);
      return;
    }
    const newBalance = balance - amount;
    setBalance(newBalance);
    addTransaction('withdraw', amount, newBalance);
    showSuccessAnimation(`Successfully withdrew $${amount.toFixed(2)}`);
    setCurrentView('menu');
    setInputAmount('');
  };

  const handleCheckBalance = () => {
    addTransaction('check', undefined, balance);
    showSuccessAnimation(`Current balance: $${balance.toFixed(2)}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!inputAmount.trim()) return;

    const amount = parseFloat(inputAmount);
    if (isNaN(amount)) {
      alert('Please enter a valid number');
      return;
    }

    if (currentView === 'deposit') {
      handleDeposit(amount);
    } else if (currentView === 'withdraw') {
      handleWithdraw(amount);
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="bg-gradient-to-br from-cyan-400 to-blue-500 p-3 rounded-2xl shadow-lg">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-white bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text text-transparent">
              Banking Console
            </h1>
          </div>
          <p className="text-slate-600">Manage your finances with ease</p>
        </motion.div>

        {/* Success Message */}
        <AnimatePresence>
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed top-8 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-emerald-400 to-teal-500 text-white px-6 py-3 rounded-full shadow-xl flex items-center gap-2"
            >
              <Sparkles className="w-5 h-5" />
              {successMessage}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column - Balance & Actions */}
          <div className="lg:col-span-2 space-y-6">
            {/* Balance Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative bg-gradient-to-br from-cyan-400 via-blue-400 to-indigo-500 rounded-3xl p-8 shadow-2xl overflow-hidden"
            >
              {/* Decorative circles */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/20 rounded-full blur-3xl"></div>
              <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-white/20 rounded-full blur-3xl"></div>
              
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-6">
                  <CreditCard className="w-6 h-6 text-white/80" />
                  <span className="text-white/80">Total Balance</span>
                </div>
                <div className="flex items-baseline gap-2 mb-8">
                  <span className="text-5xl text-white">${balance.toFixed(2)}</span>
                  <TrendingUp className="w-6 h-6 text-yellow-300" />
                </div>
                
                {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4">
                    <div className="text-white/70 text-sm mb-1">Deposits</div>
                    <div className="text-white text-xl">
                      {transactions.filter(t => t.type === 'deposit').length}
                    </div>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4">
                    <div className="text-white/70 text-sm mb-1">Withdrawals</div>
                    <div className="text-white text-xl">
                      {transactions.filter(t => t.type === 'withdraw').length}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Action Cards */}
            <AnimatePresence mode="wait">
              {currentView === 'menu' ? (
                <motion.div
                  key="menu"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="grid grid-cols-1 md:grid-cols-3 gap-4"
                >
                  <motion.button
                    whileHover={{ scale: 1.02, y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setCurrentView('deposit')}
                    className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all group"
                  >
                    <div className="bg-gradient-to-br from-emerald-400 to-teal-500 w-14 h-14 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <ArrowDownCircle className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="text-slate-800 mb-1">Deposit</h3>
                    <p className="text-slate-500 text-sm">Add funds</p>
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02, y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setCurrentView('withdraw')}
                    className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all group"
                  >
                    <div className="bg-gradient-to-br from-pink-400 to-rose-500 w-14 h-14 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <ArrowUpCircle className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="text-slate-800 mb-1">Withdraw</h3>
                    <p className="text-slate-500 text-sm">Take out funds</p>
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02, y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleCheckBalance}
                    className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all group"
                  >
                    <div className="bg-gradient-to-br from-amber-400 to-orange-500 w-14 h-14 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Wallet className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="text-slate-800 mb-1">Check Balance</h3>
                    <p className="text-slate-500 text-sm">View details</p>
                  </motion.button>
                </motion.div>
              ) : (
                <motion.div
                  key="form"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="bg-white rounded-2xl p-8 shadow-lg"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      currentView === 'deposit' 
                        ? 'bg-gradient-to-br from-emerald-400 to-teal-500' 
                        : 'bg-gradient-to-br from-pink-400 to-rose-500'
                    }`}>
                      {currentView === 'deposit' ? (
                        <ArrowDownCircle className="w-6 h-6 text-white" />
                      ) : (
                        <ArrowUpCircle className="w-6 h-6 text-white" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-slate-800">
                        {currentView === 'deposit' ? 'Deposit Funds' : 'Withdraw Funds'}
                      </h3>
                      <p className="text-slate-500 text-sm">
                        {currentView === 'deposit' ? 'Enter amount to deposit' : 'Enter amount to withdraw'}
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="block text-slate-700 mb-2">Amount</label>
                      <div className="relative">
                        <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                          ref={inputRef}
                          type="text"
                          inputMode="decimal"
                          value={inputAmount}
                          onChange={(e) => setInputAmount(e.target.value)}
                          className="w-full pl-12 pr-4 py-4 bg-slate-50 rounded-xl border-2 border-slate-200 focus:border-cyan-400 focus:outline-none transition-colors"
                          placeholder="0.00"
                          autoComplete="off"
                        />
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="submit"
                        className={`flex-1 py-4 rounded-xl text-white transition-all hover:shadow-lg ${
                          currentView === 'deposit'
                            ? 'bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-500 hover:to-teal-600'
                            : 'bg-gradient-to-r from-pink-400 to-rose-500 hover:from-pink-500 hover:to-rose-600'
                        }`}
                      >
                        Confirm {currentView === 'deposit' ? 'Deposit' : 'Withdrawal'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentView('menu');
                          setInputAmount('');
                        }}
                        className="px-6 py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Column - Transaction History */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-2xl p-6 shadow-lg h-full"
            >
              <h3 className="text-slate-800 mb-4">Recent Activity</h3>
              
              <div className="space-y-3">
                {transactions.length === 0 ? (
                  <div className="text-center py-12">
                    <Wallet className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-400">No transactions yet</p>
                  </div>
                ) : (
                  transactions.map((transaction) => (
                    <motion.div
                      key={transaction.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl"
                    >
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        transaction.type === 'deposit'
                          ? 'bg-emerald-100'
                          : transaction.type === 'withdraw'
                          ? 'bg-pink-100'
                          : 'bg-amber-100'
                      }`}>
                        {transaction.type === 'deposit' ? (
                          <ArrowDownCircle className="w-5 h-5 text-emerald-600" />
                        ) : transaction.type === 'withdraw' ? (
                          <ArrowUpCircle className="w-5 h-5 text-pink-600" />
                        ) : (
                          <Wallet className="w-5 h-5 text-amber-600" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-slate-800 text-sm">
                          {transaction.type === 'deposit' ? 'Deposit' : transaction.type === 'withdraw' ? 'Withdrawal' : 'Balance Check'}
                        </div>
                        <div className="text-slate-400 text-xs">
                          {transaction.timestamp.toLocaleTimeString()}
                        </div>
                      </div>
                      <div className="text-right">
                        {transaction.amount && (
                          <div className={`${
                            transaction.type === 'deposit' ? 'text-emerald-600' : 'text-pink-600'
                          }`}>
                            {transaction.type === 'deposit' ? '+' : '-'}${transaction.amount.toFixed(2)}
                          </div>
                        )}
                        <div className="text-slate-400 text-xs">
                          ${transaction.balance.toFixed(2)}
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
