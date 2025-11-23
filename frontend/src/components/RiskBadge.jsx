export default function RiskBadge({ score, level }) {
    const getBadgeColor = () => {
        switch (level) {
            case 'low':
                return 'bg-green-500/20 text-green-400 border-green-500/30';
            case 'medium':
                return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
            case 'high':
                return 'bg-red-500/20 text-red-400 border-red-500/30';
            default:
                return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
        }
    };

    const getLabel = () => {
        switch (level) {
            case 'low':
                return 'Low Risk';
            case 'medium':
                return 'Medium Risk';
            case 'high':
                return 'High Risk';
            default:
                return 'Unknown';
        }
    };

    return (
        <div className="flex items-center gap-2">
            <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${getBadgeColor()}`}>
                {getLabel()}
            </span>
            <span className="text-white/70 text-sm font-mono">
                Score: {score}
            </span>
        </div>
    );
}
