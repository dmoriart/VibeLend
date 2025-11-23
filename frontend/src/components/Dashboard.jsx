import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';


export default function Dashboard() {
    const [applications, setApplications] = useState([]);
    const [stats, setStats] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [sortBy, setSortBy] = useState('created_at');
    const [expandedRow, setExpandedRow] = useState(null);
    const [creditReports, setCreditReports] = useState({});
    const [loadingReport, setLoadingReport] = useState(null);

    useEffect(() => {
        fetchData();
    }, [filter, sortBy]);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            // Fetch applications
            const appsUrl = filter === 'all'
                ? `http://localhost:8000/applications?sort_by=${sortBy}&order=desc`
                : `http://localhost:8000/applications?status=${filter}&sort_by=${sortBy}&order=desc`;

            const appsResponse = await axios.get(appsUrl);
            setApplications(appsResponse.data);

            // Fetch statistics
            const statsResponse = await axios.get('http://localhost:8000/applications/stats');
            setStats(statsResponse.data);
        } catch (error) {
            console.error('Error fetching data:', error);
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

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const pullCreditReport = async (applicationId) => {
        setLoadingReport(applicationId);
        try {
            const response = await axios.post(`http://localhost:8000/applications/${applicationId}/pull-credit-report`);
            setCreditReports(prev => ({
                ...prev,
                [applicationId]: response.data.credit_report
            }));
            setExpandedRow(applicationId);
        } catch (error) {
            console.error('Error pulling credit report:', error);
            alert('Failed to pull credit report. Please try again.');
        } finally {
            setLoadingReport(null);
        }
    };

    return (
        <div className="min-h-screen p-6">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <div className="glass-card p-6 flex justify-between items-center">
                    <div>
                        <h1 className="text-4xl font-bold gradient-text mb-2">Underwriter Dashboard</h1>
                        <p className="text-white/70">VibeLend Loan Origination System</p>
                    </div>
                    <div className="flex gap-3">
                        <Link
                            to="/monitoring"
                            className="px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 rounded-lg transition-all duration-300 hover:scale-105 flex items-center gap-2"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                            Risk Monitor
                        </Link>
                        <Link
                            to="/"
                            className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-lg font-semibold transition-all duration-300 hover:scale-105"
                        >
                            New Application
                        </Link>
                    </div>
                </div>

                {/* Statistics Cards */}
                {stats && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="glass-card p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-white/60 text-sm mb-1">Total Applications</p>
                                    <p className="text-3xl font-bold text-white">{stats.total_applications}</p>
                                </div>
                                <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                                    <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        <div className="glass-card p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-white/60 text-sm mb-1">Approval Rate</p>
                                    <p className="text-3xl font-bold text-green-400">{stats.approval_rate}%</p>
                                </div>
                                <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                                    <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        <div className="glass-card p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-white/60 text-sm mb-1">Avg Interest Rate</p>
                                    <p className="text-3xl font-bold text-purple-400">{stats.average_interest_rate}%</p>
                                </div>
                                <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                                    <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        <div className="glass-card p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-white/60 text-sm mb-1">Total Requested</p>
                                    <p className="text-2xl font-bold text-cyan-400">{formatCurrency(stats.total_requested_amount)}</p>
                                </div>
                                <div className="w-12 h-12 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                                    <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Filters */}
                <div className="glass-card p-6">
                    <div className="flex flex-wrap gap-4">
                        <div>
                            <label className="block text-sm text-white/70 mb-2">Filter by Status</label>
                            <select
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                                className="px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                            >
                                <option value="all">All Applications</option>
                                <option value="approved">Approved</option>
                                <option value="rejected">Rejected</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm text-white/70 mb-2">Sort by</label>
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                            >
                                <option value="created_at">Date</option>
                                <option value="score">Credit Score</option>
                                <option value="income">Income</option>
                                <option value="requested_amount">Loan Amount</option>
                            </select>
                        </div>

                        <div className="ml-auto flex items-end">
                            <button
                                onClick={fetchData}
                                className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-300 flex items-center gap-2"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                                Refresh
                            </button>
                        </div>
                    </div>
                </div>

                {/* Applications Table */}
                <div className="glass-card p-6">
                    <h2 className="text-2xl font-bold mb-4">Applications</h2>

                    {isLoading ? (
                        <div className="flex items-center justify-center py-12">
                            <div className="w-8 h-8 border-t-2 border-purple-500 rounded-full animate-spin"></div>
                        </div>
                    ) : applications.length === 0 ? (
                        <div className="text-center py-12 text-white/60">
                            No applications found
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-white/10">
                                        <th className="text-left py-3 px-4 text-white/70 font-semibold">ID</th>
                                        <th className="text-left py-3 px-4 text-white/70 font-semibold">Name</th>
                                        <th className="text-left py-3 px-4 text-white/70 font-semibold">Score</th>
                                        <th className="text-left py-3 px-4 text-white/70 font-semibold">Income</th>
                                        <th className="text-left py-3 px-4 text-white/70 font-semibold">Requested</th>
                                        <th className="text-left py-3 px-4 text-white/70 font-semibold">Status</th>
                                        <th className="text-left py-3 px-4 text-white/70 font-semibold">Rate</th>
                                        <th className="text-left py-3 px-4 text-white/70 font-semibold">Date</th>
                                        <th className="text-left py-3 px-4 text-white/70 font-semibold">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {applications.map((app) => (
                                        <>
                                            <tr key={app.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                                <td className="py-3 px-4 text-purple-400 font-mono">#{app.id}</td>
                                                <td className="py-3 px-4 text-white">{app.name}</td>
                                                <td className="py-3 px-4">
                                                    <span className={`font-semibold ${app.score > 700 ? 'text-green-400' :
                                                        app.score > 550 ? 'text-yellow-400' :
                                                            'text-red-400'
                                                        }`}>
                                                        {app.score}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 text-white/80">{formatCurrency(app.income)}</td>
                                                <td className="py-3 px-4 text-white/80">{formatCurrency(app.requested_amount)}</td>
                                                <td className="py-3 px-4">
                                                    {app.status === 'approved' ? (
                                                        <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm font-semibold">
                                                            Approved
                                                        </span>
                                                    ) : (
                                                        <span className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-sm font-semibold">
                                                            Rejected
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-3 px-4">
                                                    {app.interest_rate > 0 ? (
                                                        <span className="text-cyan-400 font-semibold">{app.interest_rate}%</span>
                                                    ) : (
                                                        <span className="text-white/40">N/A</span>
                                                    )}
                                                </td>
                                                <td className="py-3 px-4 text-white/60 text-sm">{formatDate(app.created_at)}</td>
                                                <td className="py-3 px-4">
                                                    <button
                                                        onClick={() => pullCreditReport(app.id)}
                                                        disabled={loadingReport === app.id}
                                                        className="px-3 py-1 bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 rounded-lg text-sm transition-all duration-200 disabled:opacity-50"
                                                    >
                                                        {loadingReport === app.id ? 'Loading...' : 'Pull Report'}
                                                    </button>
                                                </td>
                                            </tr>

                                            {/* Expanded Credit Report Row */}
                                            {expandedRow === app.id && creditReports[app.id] && (
                                                <tr className="border-b border-white/5 bg-white/5">
                                                    <td colSpan="9" className="p-6">
                                                        <div className="glass-card p-6">
                                                            <div className="flex justify-between items-center mb-4">
                                                                <h3 className="text-xl font-bold text-purple-400">Credit Bureau Report</h3>
                                                                <button
                                                                    onClick={() => setExpandedRow(null)}
                                                                    className="text-white/60 hover:text-white"
                                                                >
                                                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                                    </svg>
                                                                </button>
                                                            </div>

                                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                                {/* Personal Information */}
                                                                <div className="bg-white/5 rounded-lg p-4">
                                                                    <h4 className="text-sm font-semibold text-white/70 mb-3">Personal Information</h4>
                                                                    <div className="space-y-2 text-sm">
                                                                        <div><span className="text-white/60">Full Name:</span> <span className="text-white font-medium">{creditReports[app.id].full_name}</span></div>
                                                                        <div><span className="text-white/60">SSN:</span> <span className="text-white font-mono">{creditReports[app.id].ssn}</span></div>
                                                                        <div><span className="text-white/60">DOB:</span> <span className="text-white">{creditReports[app.id].date_of_birth}</span></div>
                                                                        <div><span className="text-white/60">Address:</span> <span className="text-white text-xs">{creditReports[app.id].address}</span></div>
                                                                    </div>
                                                                </div>

                                                                {/* Credit & Income */}
                                                                <div className="bg-white/5 rounded-lg p-4">
                                                                    <h4 className="text-sm font-semibold text-white/70 mb-3">Credit & Income</h4>
                                                                    <div className="space-y-2 text-sm">
                                                                        <div><span className="text-white/60">Credit Score:</span> <span className={`font-bold ${creditReports[app.id].credit_score > 700 ? 'text-green-400' : creditReports[app.id].credit_score > 550 ? 'text-yellow-400' : 'text-red-400'}`}>{creditReports[app.id].credit_score}</span></div>
                                                                        <div><span className="text-white/60">Annual Income:</span> <span className="text-white font-medium">{formatCurrency(creditReports[app.id].annual_income)}</span></div>
                                                                        <div><span className="text-white/60">Employment:</span> <span className="text-white">{creditReports[app.id].employment_status}</span></div>
                                                                        {creditReports[app.id].employer_name && (
                                                                            <div><span className="text-white/60">Employer:</span> <span className="text-white">{creditReports[app.id].employer_name}</span></div>
                                                                        )}
                                                                    </div>
                                                                </div>

                                                                {/* Debt Information */}
                                                                <div className="bg-white/5 rounded-lg p-4">
                                                                    <h4 className="text-sm font-semibold text-white/70 mb-3">Debt Information</h4>
                                                                    <div className="space-y-2 text-sm">
                                                                        <div><span className="text-white/60">DTI Ratio:</span> <span className="text-white font-medium">{(creditReports[app.id].debt_to_income_ratio * 100).toFixed(1)}%</span></div>
                                                                        <div><span className="text-white/60">Existing Debt:</span> <span className="text-white">{formatCurrency(creditReports[app.id].existing_debt)}</span></div>
                                                                        <div><span className="text-white/60">Credit Utilization:</span> <span className="text-white">{(creditReports[app.id].revolving_credit_utilization * 100).toFixed(1)}%</span></div>
                                                                    </div>
                                                                </div>

                                                                {/* Account Details */}
                                                                <div className="bg-white/5 rounded-lg p-4">
                                                                    <h4 className="text-sm font-semibold text-white/70 mb-3">Account Details</h4>
                                                                    <div className="space-y-2 text-sm">
                                                                        <div><span className="text-white/60">Total Accounts:</span> <span className="text-white">{creditReports[app.id].number_of_accounts}</span></div>
                                                                        <div><span className="text-white/60">Delinquent:</span> <span className={creditReports[app.id].delinquent_accounts > 0 ? 'text-red-400 font-semibold' : 'text-green-400'}>{creditReports[app.id].delinquent_accounts}</span></div>
                                                                        <div><span className="text-white/60">Bankruptcies:</span> <span className={creditReports[app.id].bankruptcies > 0 ? 'text-red-400 font-semibold' : 'text-green-400'}>{creditReports[app.id].bankruptcies}</span></div>
                                                                        <div><span className="text-white/60">Recent Inquiries:</span> <span className="text-white">{creditReports[app.id].inquiries_last_6_months}</span></div>
                                                                    </div>
                                                                </div>

                                                                {/* Comparison */}
                                                                <div className="bg-white/5 rounded-lg p-4 md:col-span-2">
                                                                    <h4 className="text-sm font-semibold text-white/70 mb-3">Application vs Bureau Data</h4>
                                                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                                                        <div>
                                                                            <div className="text-white/60 mb-1">Application Data:</div>
                                                                            <div className="text-white">Score: <span className="font-mono">{app.score}</span></div>
                                                                            <div className="text-white">Income: <span className="font-mono">{formatCurrency(app.income)}</span></div>
                                                                        </div>
                                                                        <div>
                                                                            <div className="text-white/60 mb-1">Bureau Data:</div>
                                                                            <div className="text-white">Score: <span className="font-mono">{creditReports[app.id].credit_score}</span></div>
                                                                            <div className="text-white">Income: <span className="font-mono">{formatCurrency(creditReports[app.id].annual_income)}</span></div>
                                                                        </div>
                                                                    </div>
                                                                    {(app.score !== creditReports[app.id].credit_score || app.income !== creditReports[app.id].annual_income) && (
                                                                        <div className="mt-3 p-2 bg-yellow-500/20 border border-yellow-500/30 rounded text-yellow-400 text-xs">
                                                                            ⚠️ Discrepancy detected between application and bureau data
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </>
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
