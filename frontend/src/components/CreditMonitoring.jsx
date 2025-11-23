import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import RiskBadge from './RiskBadge';

export default function CreditMonitoring() {
    const [portfolio, setPortfolio] = useState(null);
    const [alerts, setAlerts] = useState([]);
    const [watchlist, setWatchlist] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchMonitoringData();
    }, []);

    const fetchMonitoringData = async () => {
        setIsLoading(true);
        try {
            const [portfolioRes, alertsRes, watchlistRes] = await Promise.all([
                axios.get('http://localhost:8000/monitoring/portfolio'),
                axios.get('http://localhost:8000/monitoring/alerts'),
                axios.get('http://localhost:8000/monitoring/watchlist')
            ]);

            setPortfolio(portfolioRes.data);
            setAlerts(alertsRes.data);
            setWatchlist(watchlistRes.data);
        } catch (error) {
            console.error('Error fetching monitoring data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'critical':
                return 'border-red-500/50 bg-red-500/10';
            case 'high':
                return 'border-orange-500/50 bg-orange-500/10';
            case 'medium':
                return 'border-yellow-500/50 bg-yellow-500/10';
            default:
                return 'border-blue-500/50 bg-blue-500/10';
        }
    };

    const getSeverityBadge = (severity) => {
        const colors = {
            critical: 'bg-red-500/20 text-red-400 border-red-500/30',
            high: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
            medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
            low: 'bg-blue-500/20 text-blue-400 border-blue-500/30'
        };

        return (
            <span className={`px-2 py-1 rounded-full text-xs font-semibold border uppercase ${colors[severity] || colors.low}`}>
                {severity}
            </span>
        );
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-12 h-12 border-t-2 border-purple-500 rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen p-6">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <div className="glass-card p-6 flex justify-between items-center">
                    <div>
                        <h1 className="text-4xl font-bold gradient-text mb-2">Credit Monitoring</h1>
                        <p className="text-white/70">Continuous Risk Assessment & Early Warning System</p>
                    </div>
                    <div className="flex gap-3">
                        <Link
                            to="/dashboard"
                            className="px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 rounded-lg transition-all duration-300 hover:scale-105"
                        >
                            Applications
                        </Link>
                        <button
                            onClick={fetchMonitoringData}
                            className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-lg font-semibold transition-all duration-300 hover:scale-105 flex items-center gap-2"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                            Refresh
                        </button>
                    </div>
                </div>

                {/* Portfolio Health Cards */}
                {portfolio && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="glass-card p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-white/60 text-sm mb-1">Portfolio Value</p>
                                    <p className="text-2xl font-bold text-cyan-400">{formatCurrency(portfolio.total_portfolio_value)}</p>
                                </div>
                                <div className="w-12 h-12 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                                    <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        <div className="glass-card p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-white/60 text-sm mb-1">Avg Risk Score</p>
                                    <p className="text-2xl font-bold text-purple-400">{portfolio.average_risk_score}</p>
                                </div>
                                <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                                    <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        <div className="glass-card p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-white/60 text-sm mb-1">Active Alerts</p>
                                    <p className="text-2xl font-bold text-orange-400">{portfolio.total_alerts}</p>
                                    {portfolio.critical_alerts > 0 && (
                                        <p className="text-xs text-red-400 mt-1 animate-pulse">
                                            {portfolio.critical_alerts} critical
                                        </p>
                                    )}
                                </div>
                                <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center">
                                    <svg className="w-6 h-6 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        <div className="glass-card p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-white/60 text-sm mb-1">High Risk Loans</p>
                                    <p className="text-2xl font-bold text-red-400">{portfolio.risk_distribution.high}</p>
                                    <p className="text-xs text-white/40 mt-1">
                                        of {portfolio.total_loans} total
                                    </p>
                                </div>
                                <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center">
                                    <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Risk Distribution */}
                {portfolio && (
                    <div className="glass-card p-6">
                        <h2 className="text-xl font-bold mb-4">Risk Distribution</h2>
                        <div className="grid grid-cols-3 gap-4">
                            <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 text-center">
                                <p className="text-3xl font-bold text-green-400">{portfolio.risk_distribution.low}</p>
                                <p className="text-white/70 text-sm mt-1">Low Risk</p>
                            </div>
                            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 text-center">
                                <p className="text-3xl font-bold text-yellow-400">{portfolio.risk_distribution.medium}</p>
                                <p className="text-white/70 text-sm mt-1">Medium Risk</p>
                            </div>
                            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-center">
                                <p className="text-3xl font-bold text-red-400">{portfolio.risk_distribution.high}</p>
                                <p className="text-white/70 text-sm mt-1">High Risk</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Active Alerts */}
                <div className="glass-card p-6">
                    <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                        <svg className="w-6 h-6 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                        </svg>
                        Active Alerts
                        <span className="text-sm text-white/50 font-normal">({alerts.length})</span>
                    </h2>

                    {alerts.length === 0 ? (
                        <div className="text-center py-8 text-white/60">
                            <svg className="w-16 h-16 mx-auto mb-3 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p>No active alerts - Portfolio is healthy</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {alerts.slice(0, 10).map((alert, idx) => (
                                <div key={idx} className={`glass-card p-4 border ${getSeverityColor(alert.severity)}`}>
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                {getSeverityBadge(alert.severity)}
                                                <span className="text-white/60 text-sm">Loan #{alert.loan_id}</span>
                                                <span className="text-white font-semibold">{alert.applicant_name}</span>
                                            </div>
                                            <p className="text-white/90">{alert.message}</p>
                                            <div className="flex items-center gap-4 mt-2 text-sm text-white/60">
                                                <span>Credit Score: <span className="text-white font-mono">{alert.credit_score}</span></span>
                                                <span>Risk Score: <span className="text-white font-mono">{alert.risk_score}</span></span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {alerts.length > 10 && (
                                <p className="text-center text-white/40 text-sm">
                                    Showing 10 of {alerts.length} alerts
                                </p>
                            )}
                        </div>
                    )}
                </div>

                {/* Watchlist - High Risk Loans */}
                <div className="glass-card p-6">
                    <h2 className="text-2xl font-bold mb-4 text-red-400 flex items-center gap-2">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        Watchlist - Requires Review
                        <span className="text-sm text-white/50 font-normal">({watchlist.length} high-risk)</span>
                    </h2>

                    {watchlist.length === 0 ? (
                        <div className="text-center py-8 text-white/60">
                            No loans on watchlist
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-white/10">
                                        <th className="text-left py-3 px-4 text-white/70 font-semibold">ID</th>
                                        <th className="text-left py-3 px-4 text-white/70 font-semibold">Name</th>
                                        <th className="text-left py-3 px-4 text-white/70 font-semibold">Risk</th>
                                        <th className="text-left py-3 px-4 text-white/70 font-semibold">Score</th>
                                        <th className="text-left py-3 px-4 text-white/70 font-semibold">Amount</th>
                                        <th className="text-left py-3 px-4 text-white/70 font-semibold">Status</th>
                                        <th className="text-left py-3 px-4 text-white/70 font-semibold">Alerts</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {watchlist.map((loan) => (
                                        <tr key={loan.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                            <td className="py-3 px-4 text-purple-400 font-mono">#{loan.id}</td>
                                            <td className="py-3 px-4 text-white">{loan.name}</td>
                                            <td className="py-3 px-4">
                                                <RiskBadge score={loan.risk_score} level={loan.risk_level} />
                                            </td>
                                            <td className="py-3 px-4 text-red-400 font-semibold">{loan.credit_score}</td>
                                            <td className="py-3 px-4 text-white/80">{formatCurrency(loan.requested_amount)}</td>
                                            <td className="py-3 px-4">
                                                {loan.status === 'approved' ? (
                                                    <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm">
                                                        Approved
                                                    </span>
                                                ) : (
                                                    <span className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-sm">
                                                        Rejected
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-3 px-4">
                                                <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded-full text-xs font-semibold">
                                                    {loan.alert_count} alerts
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
