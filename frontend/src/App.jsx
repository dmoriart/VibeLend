import { useState } from 'react';
import axios from 'axios';
import LoanForm from './components/LoanForm';
import './index.css';

function App() {
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    const handleSubmit = async (formData) => {
        setIsLoading(true);
        setResult(null);
        setError(null);

        try {
            const response = await axios.post('http://localhost:8000/apply', formData);
            setResult(response.data);
        } catch (err) {
            setError(err.response?.data?.detail || 'An error occurred. Please try again.');
            console.error('Application error:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleReset = () => {
        setResult(null);
        setError(null);
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6">
            <div className="max-w-4xl w-full space-y-6">
                <LoanForm onSubmit={handleSubmit} isLoading={isLoading} />

                {/* Success Card - Green */}
                {result && result.approved && (
                    <div className="glass-card p-8 border-green-500/50 animate-float">
                        <div className="flex items-start gap-4">
                            <div className="flex-shrink-0">
                                <svg className="w-12 h-12 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div className="flex-1">
                                <h3 className="text-2xl font-bold text-green-400 mb-2">
                                    🎉 Loan Approved!
                                </h3>
                                <p className="text-white/90 text-lg mb-4">
                                    {result.message}
                                </p>
                                <div className="bg-green-500/20 border border-green-500/30 rounded-lg p-4 mb-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-white/70">Interest Rate</span>
                                        <span className="text-3xl font-bold text-green-400">{result.rate}%</span>
                                    </div>
                                </div>
                                <div className="text-sm text-white/60">
                                    Application ID: <span className="font-mono text-purple-400">#{result.application_id}</span>
                                </div>
                                <button
                                    onClick={handleReset}
                                    className="mt-6 px-6 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-300"
                                >
                                    Submit New Application
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Rejection Card - Red */}
                {result && !result.approved && (
                    <div className="glass-card p-8 border-red-500/50 animate-float">
                        <div className="flex items-start gap-4">
                            <div className="flex-shrink-0">
                                <svg className="w-12 h-12 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div className="flex-1">
                                <h3 className="text-2xl font-bold text-red-400 mb-2">
                                    Application Not Approved
                                </h3>
                                <p className="text-white/90 text-lg mb-4">
                                    {result.message}
                                </p>
                                <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-4 mb-4">
                                    <p className="text-white/70 text-sm">
                                        We encourage you to review your financial situation and reapply when conditions improve.
                                    </p>
                                </div>
                                <div className="text-sm text-white/60">
                                    Application ID: <span className="font-mono text-purple-400">#{result.application_id}</span>
                                </div>
                                <button
                                    onClick={handleReset}
                                    className="mt-6 px-6 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-300"
                                >
                                    Try Again
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Error Card */}
                {error && (
                    <div className="glass-card p-8 border-orange-500/50">
                        <div className="flex items-start gap-4">
                            <div className="flex-shrink-0">
                                <svg className="w-10 h-10 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                            </div>
                            <div className="flex-1">
                                <h3 className="text-xl font-bold text-orange-400 mb-2">
                                    System Error
                                </h3>
                                <p className="text-white/80">
                                    {error}
                                </p>
                                <button
                                    onClick={handleReset}
                                    className="mt-4 px-6 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-300"
                                >
                                    Dismiss
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Footer */}
                <div className="text-center text-white/40 text-sm">
                    <p>VibeLend - Enterprise Loan Origination System</p>
                    <p className="mt-1">Powered by CreditBrain AI Technology</p>
                </div>
            </div>
        </div>
    );
}

export default App;
