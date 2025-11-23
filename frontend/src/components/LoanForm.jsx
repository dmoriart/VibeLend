import { useState } from 'react';
import DocumentUpload from './DocumentUpload';

export default function LoanForm({ onSubmit, isLoading }) {
    const [formData, setFormData] = useState({
        name: '',
        income: '',
        credit_score: 650,
        requested_amount: '',
        loan_term: 60 // months, default 5 years
    });

    const [showIdUpload, setShowIdUpload] = useState(false);
    const [showPaystubUpload, setShowPaystubUpload] = useState(false);
    const [ocrSource, setOcrSource] = useState({ name: false, income: false });

    // Calculate monthly payment in real-time
    const calculateMonthlyPayment = () => {
        const amount = parseFloat(formData.requested_amount) || 0;
        const term = parseInt(formData.loan_term) || 60;

        // Estimate interest rate based on credit score
        let annualRate;
        if (formData.credit_score > 700) {
            annualRate = 5.5; // Prime rate
        } else if (formData.credit_score >= 550) {
            annualRate = 12.0; // Subprime rate
        } else {
            annualRate = 15.0; // High risk rate
        }

        const monthlyRate = annualRate / 100 / 12;

        if (amount > 0 && monthlyRate > 0) {
            // Monthly payment formula: P * [r(1+r)^n] / [(1+r)^n - 1]
            const payment = amount * (monthlyRate * Math.pow(1 + monthlyRate, term)) /
                (Math.pow(1 + monthlyRate, term) - 1);
            return payment;
        }
        return 0;
    };

    const monthlyPayment = calculateMonthlyPayment();
    const totalPayment = monthlyPayment * (parseInt(formData.loan_term) || 60);
    const totalInterest = totalPayment - (parseFloat(formData.requested_amount) || 0);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({
            name: formData.name,
            income: parseFloat(formData.income),
            credit_score: parseInt(formData.credit_score),
            requested_amount: parseFloat(formData.requested_amount)
        });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Mark as manually edited if OCR data is overridden
        if (name === 'name' && ocrSource.name) {
            setOcrSource(prev => ({ ...prev, name: false }));
        }
        if (name === 'income' && ocrSource.income) {
            setOcrSource(prev => ({ ...prev, income: false }));
        }
    };

    const handleIdDataExtracted = (data) => {
        if (data.success && data.name) {
            setFormData(prev => ({ ...prev, name: data.name }));
            setOcrSource(prev => ({ ...prev, name: true }));
            setShowIdUpload(false);
        }
    };

    const handlePaystubDataExtracted = (data) => {
        if (data.success && data.income) {
            setFormData(prev => ({ ...prev, income: data.income.toString() }));
            setOcrSource(prev => ({ ...prev, income: true }));
            setShowPaystubUpload(false);
        }
    };

    const getCreditScoreColor = (score) => {
        if (score < 550) return 'text-red-400';
        if (score < 700) return 'text-yellow-400';
        return 'text-green-400';
    };

    const getCreditScoreLabel = (score) => {
        if (score < 550) return 'Poor';
        if (score < 620) return 'Fair';
        if (score < 700) return 'Good';
        return 'Excellent';
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const getLoanTermLabel = (months) => {
        const years = Math.floor(months / 12);
        const remainingMonths = months % 12;
        if (remainingMonths === 0) {
            return `${years} ${years === 1 ? 'year' : 'years'}`;
        }
        return `${years}y ${remainingMonths}m`;
    };

    return (
        <div className="glass-card p-8 max-w-2xl w-full">
            <div className="mb-8 text-center">
                <h1 className="text-5xl font-bold gradient-text mb-3 text-shadow">
                    VibeLend
                </h1>
                <p className="text-white/70 text-lg">
                    Enterprise Loan Origination System
                </p>
            </div>

            {/* Real-time Payment Calculator - Revolut Style */}
            {formData.requested_amount && parseFloat(formData.requested_amount) > 0 && (
                <div className="mb-8 p-6 bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-2xl">
                    <div className="text-center">
                        <p className="text-white/70 text-sm mb-2">Your Monthly Payment</p>
                        <div className="text-5xl font-bold gradient-text mb-1 animate-pulse">
                            {formatCurrency(monthlyPayment)}
                        </div>
                        <p className="text-white/60 text-sm">per month for {getLoanTermLabel(parseInt(formData.loan_term))}</p>
                        <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-white/60">Total Amount</p>
                                <p className="text-white font-semibold">{formatCurrency(totalPayment)}</p>
                            </div>
                            <div>
                                <p className="text-white/60">Total Interest</p>
                                <p className="text-cyan-400 font-semibold">{formatCurrency(totalInterest)}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Full Name */}
                <div>
                    <label className="block text-sm font-medium text-white/90 mb-2">
                        Full Name {ocrSource.name && <span className="text-xs text-purple-400">(from OCR)</span>}
                    </label>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            placeholder="John Doe"
                            className="flex-1 input-field"
                        />
                        <button
                            type="button"
                            onClick={() => setShowIdUpload(true)}
                            className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg transition-all duration-300 flex items-center gap-2 text-sm"
                            title="Upload ID to auto-fill"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                            </svg>
                            Upload ID
                        </button>
                    </div>
                </div>

                {/* Annual Income */}
                <div>
                    <label className="block text-sm font-medium text-white/90 mb-2">
                        Annual Income {ocrSource.income && <span className="text-xs text-purple-400">(from OCR)</span>}
                    </label>
                    <div className="flex gap-2">
                        <div className="flex-1 relative">
                            <span className="absolute left-4 top-3 text-white/50 text-lg">$</span>
                            <input
                                type="number"
                                name="income"
                                value={formData.income}
                                onChange={handleChange}
                                required
                                min="0"
                                step="1000"
                                placeholder="75000"
                                className="input-field pl-8 w-full"
                            />
                        </div>
                        <button
                            type="button"
                            onClick={() => setShowPaystubUpload(true)}
                            className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg transition-all duration-300 flex items-center gap-2 text-sm whitespace-nowrap"
                            title="Upload paystub to auto-fill"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                            </svg>
                            Upload Paystub
                        </button>
                    </div>
                </div>

                {/* Requested Amount - Slider Style */}
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <label className="block text-sm font-medium text-white/90">
                            Requested Loan Amount
                        </label>
                        <div className="text-2xl font-bold text-cyan-400">
                            {formData.requested_amount ? formatCurrency(parseFloat(formData.requested_amount)) : '$0'}
                        </div>
                    </div>
                    <input
                        type="range"
                        name="requested_amount"
                        value={formData.requested_amount || 0}
                        onChange={handleChange}
                        min="0"
                        max="500000"
                        step="5000"
                        className="w-full h-3 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                    />
                    <div className="flex justify-between text-xs text-white/50 mt-1">
                        <span>$0</span>
                        <span>$500k</span>
                    </div>
                </div>

                {/* Loan Term Slider */}
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <label className="block text-sm font-medium text-white/90">
                            Loan Term
                        </label>
                        <div className="flex items-center gap-2">
                            <span className="text-2xl font-bold text-pink-400">
                                {getLoanTermLabel(parseInt(formData.loan_term))}
                            </span>
                            <span className="text-sm text-white/60">
                                ({formData.loan_term} months)
                            </span>
                        </div>
                    </div>
                    <input
                        type="range"
                        name="loan_term"
                        value={formData.loan_term}
                        onChange={handleChange}
                        min="12"
                        max="360"
                        step="12"
                        className="w-full h-3 bg-white/10 rounded-lg appearance-none cursor-pointer accent-pink-500"
                    />
                    <div className="flex justify-between text-xs text-white/50 mt-1">
                        <span>1 year</span>
                        <span>30 years</span>
                    </div>
                </div>

                {/* Credit Score Slider */}
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <label className="block text-sm font-medium text-white/90">
                            Credit Score
                        </label>
                        <div className="flex items-center gap-2">
                            <span className={`text-2xl font-bold ${getCreditScoreColor(formData.credit_score)}`}>
                                {formData.credit_score}
                            </span>
                            <span className={`text-sm px-3 py-1 rounded-full bg-white/10 ${getCreditScoreColor(formData.credit_score)}`}>
                                {getCreditScoreLabel(formData.credit_score)}
                            </span>
                        </div>
                    </div>
                    <input
                        type="range"
                        name="credit_score"
                        value={formData.credit_score}
                        onChange={handleChange}
                        min="300"
                        max="850"
                        step="10"
                        className="w-full h-3 bg-white/10 rounded-lg appearance-none cursor-pointer accent-purple-500"
                    />
                    <div className="flex justify-between text-xs text-white/50 mt-1">
                        <span>300</span>
                        <span>850</span>
                    </div>
                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={isLoading}
                    className="btn-primary"
                >
                    {isLoading ? (
                        <div className="flex items-center justify-center gap-2">
                            <div className="w-5 h-5 border-t-2 border-white rounded-full animate-spin"></div>
                            <span>Checking Eligibility...</span>
                        </div>
                    ) : (
                        'Check Eligibility'
                    )}
                </button>
            </form>

            {/* ID Upload Modal */}
            {showIdUpload && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50" onClick={() => setShowIdUpload(false)}>
                    <div className="glass-card p-6 max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-2xl font-bold">Upload ID Document</h3>
                            <button
                                onClick={() => setShowIdUpload(false)}
                                className="text-white/60 hover:text-white"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <DocumentUpload
                            documentType="id"
                            onDataExtracted={handleIdDataExtracted}
                        />
                    </div>
                </div>
            )}

            {/* Paystub Upload Modal */}
            {showPaystubUpload && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50" onClick={() => setShowPaystubUpload(false)}>
                    <div className="glass-card p-6 max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-2xl font-bold">Upload Paystub</h3>
                            <button
                                onClick={() => setShowPaystubUpload(false)}
                                className="text-white/60 hover:text-white"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <DocumentUpload
                            documentType="paystub"
                            onDataExtracted={handlePaystubDataExtracted}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
