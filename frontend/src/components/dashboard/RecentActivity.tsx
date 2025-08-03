import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Code as CodeIcon, MessageSquare, Clock, AlertCircle } from 'lucide-react';
import { Card } from '../ui/Card';
import { fetchDashboardStats } from '../../lib/api/dashboard';

interface Activity {
  id: number;
  type: string;
  title: string;
  time: string;
  icon: string;
  color: string;
}

const getActivityIcon = (type: string, color: string) => {
  const iconProps = { className: `h-5 w-5 ${color}`, 'aria-hidden': 'true' };
  
  switch (type) {
    case 'document':
    case 'document_upload':
      return <FileText {...iconProps} />;
    case 'code':
    case 'code_explanation':
      return <CodeIcon {...iconProps} />;
    case 'translation':
      return <MessageSquare {...iconProps} />;
    case 'streak':
    case 'learning_streak':
      return <Clock {...iconProps} />;
    default:
      return <AlertCircle {...iconProps} />;
  }
};

const formatTimeAgo = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  const intervals = {
    year: 31536000,
    month: 2592000,
    week: 604800,
    day: 86400,
    hour: 3600,
    minute: 60
  } as const;
  
  for (const [unit, secondsInUnit] of Object.entries(intervals)) {
    const interval = Math.floor(seconds / secondsInUnit);
    if (interval >= 1) {
      return interval === 1 
        ? `${interval} ${unit} ago` 
        : `${interval} ${unit}s ago`;
    }
  }
  
  return 'Just now';
};

export function RecentActivity() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadActivities = async () => {
      try {
        setLoading(true);
        const stats = await fetchDashboardStats();
        const formattedActivities = stats.recent_activities.map(activity => ({
          ...activity,
          time: formatTimeAgo(activity.time),
          icon: getActivityIcon(activity.type, `text-${activity.color}-500`)
        }));
        setActivities(formattedActivities);
      } catch (err) {
        console.error('Failed to fetch recent activities:', err);
        setError('Failed to load recent activities');
      } finally {
        setLoading(false);
      }
    };

    loadActivities();
  }, []);

  if (loading) {
    return (
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-start pb-4">
              <div className="animate-pulse bg-gray-200 rounded-full h-8 w-8 mr-3"></div>
              <div className="flex-1">
                <div className="animate-pulse bg-gray-200 h-4 w-3/4 mb-2 rounded"></div>
                <div className="animate-pulse bg-gray-200 h-3 w-1/2 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
        <div className="text-center py-8">
          <p className="text-red-500">{error}</p>
        </div>
      </Card>
    );
  }

  if (activities.length === 0) {
    return (
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
        <div className="text-center py-8">
          <p className="text-gray-500">No recent activities found</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
      <div className="space-y-4">
        {activities.map((activity, index) => (
          <motion.div
            key={activity.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-start pb-4 border-b border-gray-100 last:border-0 last:pb-0"
          >
            <div className="flex-shrink-0 mt-0.5">
              <div className="flex items-center justify-center h-8 w-8 rounded-full bg-gray-100">
                {getActivityIcon(activity.type, `text-${activity.color}-500`)}
              </div>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900">{activity.title}</p>
              <p className="text-xs text-gray-500 flex items-center mt-0.5">
                <Clock className="h-3 w-3 mr-1" />
                {activity.time}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </Card>
  );
}