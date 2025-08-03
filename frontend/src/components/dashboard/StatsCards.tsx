import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, MessageCircle, Code, TrendingUp } from 'lucide-react';
import { Card } from '../ui/Card';

const stats = [
  {
    title: 'Concepts Learned',
    value: '127',
    change: '+12%',
    icon: BookOpen,
    color: 'from-blue-500 to-blue-600'
  },
  {
    title: 'Words Translated',
    value: '2,845',
    change: '+18%',
    icon: MessageCircle,
    color: 'from-green-500 to-green-600'
  },
  {
    title: 'Code Explained',
    value: '89',
    change: '+25%',
    icon: Code,
    color: 'from-purple-500 to-purple-600'
  },
  {
    title: 'Learning Streak',
    value: '15 days',
    change: '+5 days',
    icon: TrendingUp,
    color: 'from-orange-500 to-orange-600'
  }
];

export function StatsCards() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card hover className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                  <p className="text-sm text-green-600 mt-1">{stat.change} from last week</p>
                </div>
                <div className={`bg-gradient-to-r ${stat.color} p-3 rounded-lg`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}