import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, MessageCircle, Code, TrendingUp } from 'lucide-react';
import { Card } from '../ui/Card';
import { fetchDashboardStats, DashboardStats } from '../../lib/api/dashboard';

interface StatCardProps {
  title: string;
  value: string | number;
  change: number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  isPercentage?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, change, icon: Icon, color }) => {
  const changeColor = change > 0 ? 'text-green-600' : 'text-red-600';
  const changePrefix = change > 0 ? '↑' : '↓';

  return (
    <Card hover className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-1 text-2xl font-semibold text-gray-900">
            {typeof value === 'number' ? value.toLocaleString() : value}
          </p>
          <p className={`mt-1 text-sm ${changeColor}`}>
            {changePrefix} {Math.abs(change)}% from last week
          </p>
        </div>
        <div className={`p-3 rounded-full bg-gradient-to-r ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </Card>
  );
};

export function StatsCards() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true);
        const data = await fetchDashboardStats();
        setStats(data);
      } catch (err) {
        console.error('Failed to fetch dashboard stats:', err);
        setError('Failed to load dashboard statistics');
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-6">
            <div className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
              <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="text-center py-8">
        <p className="text-red-500">{error || 'Failed to load statistics'}</p>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Concepts Learned',
      value: '1',
      change: '0.01',
      icon: BookOpen,
      color: 'from-blue-500 to-blue-600',
      isPercentage: false
    },
    {
      title: 'Voice Translated',
      value: '1',
      change: '0.01',
      icon: MessageCircle,
      color: 'from-green-500 to-green-600',
      isPercentage: false
    },
    {
      title: 'Code Explained',
      value: '1',
      change: '0.01',
      icon: Code,
      color: 'from-purple-500 to-purple-600',
      isPercentage: false
    },
    {
      title: 'Learning Streak',
      value: '1 days',
      change: 1,
      icon: TrendingUp,
      color: 'from-orange-500 to-orange-600',
      isPercentage: false
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statCards.map((stat, index) => (
        <motion.div
          key={stat.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <StatCard {...stat} />
        </motion.div>
      ))}
    </div>
  );
}