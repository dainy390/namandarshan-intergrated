import { useEffect, useState } from "react";
import { Clock, Eye, MousePointer2, PlayCircle, Search, AlertCircle } from "lucide-react";
import { getApiUrl } from "@/utils/api";

interface UserActivity {
    activityType: string;
    description: string;
    metadata: any;
    timestamp: string;
}

interface DevoteeActivityTimelineProps {
    email: string;
}

const getActivityIcon = (type: string) => {
    switch (type) {
        case 'page_view':
            return <Eye className="w-4 h-4 text-blue-500" />;
        case 'click':
            return <MousePointer2 className="w-4 h-4 text-orange-500" />;
        case 'form_start':
            return <PlayCircle className="w-4 h-4 text-green-500" />;
        case 'search':
            return <Search className="w-4 h-4 text-purple-500" />;
        default:
            return <Clock className="w-4 h-4 text-gray-400" />;
    }
};

const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-IN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

const DevoteeActivityTimeline = ({ email }: DevoteeActivityTimelineProps) => {
    const [activities, setActivities] = useState<UserActivity[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!email || email === 'N/A') return;

        const fetchActivities = async () => {
            setLoading(true);
            setError(null);
            try {
                const res = await fetch(getApiUrl(`/api/user-activity/${email}`));
                const data = await res.json();
                if (data.success) {
                    setActivities(data.data);
                } else {
                    setError(data.message || "Failed to load activities");
                }
            } catch (err) {
                setError("Error connecting to server");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchActivities();
    }, [email]);

    if (!email || email === 'N/A') {
        return (
            <div className="text-center text-gray-400 py-4 italic text-sm">
                No email available to track activities.
            </div>
        );
    }

    if (loading) {
        return <div className="text-center py-4 text-sm text-gray-500">Loading website activities...</div>;
    }

    if (error) {
        return (
            <div className="flex items-center gap-2 text-red-500 py-4 text-sm">
                <AlertCircle className="w-4 h-4" />
                {error}
            </div>
        );
    }

    if (activities.length === 0) {
        return (
            <div className="text-center text-gray-500 py-8 border border-dashed rounded-lg bg-gray-50/50">
                <Clock className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">No website activity recorded for this devotee yet.</p>
            </div>
        );
    }

    return (
        <div className="max-h-96 overflow-y-auto pr-2 custom-scrollbar">
            <div className="relative border-l-2 border-orange-200 ml-3 pl-6 space-y-4 py-2">
                {activities.map((activity, index) => (
                    <div key={index} className="relative">
                        {/* Timeline dot */}
                        <div className="absolute -left-[33px] top-1 w-5 h-5 rounded-full bg-white border-2 border-orange-400 flex items-center justify-center shadow-sm">
                            {getActivityIcon(activity.activityType)}
                        </div>

                        {/* Activity content */}
                        <div className="bg-white border border-gray-100 rounded-lg p-3 hover:border-orange-200 hover:shadow-sm transition-all">
                            <div className="flex justify-between items-start gap-4">
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-gray-800 line-clamp-2">
                                        {activity.description}
                                    </p>
                                    {activity.metadata?.path && (
                                        <p className="text-[10px] text-gray-400 mt-0.5 truncate bg-gray-50 px-1 inline-block rounded">
                                            {activity.metadata.path}
                                        </p>
                                    )}
                                </div>
                                <span className="text-[10px] text-gray-500 font-medium whitespace-nowrap bg-gray-100 px-1.5 py-0.5 rounded-full">
                                    {formatTimestamp(activity.timestamp)}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default DevoteeActivityTimeline;
