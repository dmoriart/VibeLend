import { useState } from 'react';

export default function LoanForm({ onSubmit, isLoading }) {
    const [formData, setFormData] = useState({
        name: '',
        income: '',
        credit_score: 650,
        requested_amount: ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({
            name: formData.name,
            income: parseFloat(formData.income),
            credit_score: parseInt(formData.credit_score),
            requested_amount: parseFloat(formData.requested_amount)
        });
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

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Full Name */}
                <div>
                    <label className="block text-sm font-medium text-white/90 mb-2">
                        Full Name
                    </label>
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        placeholder="John Doe"
                        className="input-field"
                    />
                </div>

                {/* Annual Income */}
                <div>
                    <label className="block text-sm font-medium text-white/90 mb-2">
                        Annual Income
                    </label>
                    <div className="relative">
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
                            className="input-field pl-8"
                        />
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

                {/* Requested Amount */}
                <div>
                    <label className="block text-sm font-medium text-white/90 mb-2">
                        Requested Loan Amount
                    </label>
                    <div className="relative">
                        <span className="absolute left-4 top-3 text-white/50 text-lg">$</span>
                        <input
                            type="number"
                            name="requested_amount"
                            value={formData.requested_amount}
                            onChange={handleChange}
                            required
                            min="0"
                            step="1000"
                            placeholder="250000"
                            className="input-field pl-8"
                        />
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
        </div>
    );
}
