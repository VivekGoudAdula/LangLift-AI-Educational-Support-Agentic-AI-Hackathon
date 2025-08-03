import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Code, Headphones, Clock } from 'lucide-react';
import { Card } from '../ui/Card';

const activities = [
  {
    id: 1,
    type: 'document',
    title: 'Data Structures - Arrays simplified',
    time: '2 hours ago',
    icon: FileText,
    color: 'text-blue-600 bg-blue-100'
  },
  {
    id: 2,
    type: 'code',
    title: 'JavaScript function explained',
    time: '4 hours ago',
    icon: Code,
    color: 'text-purple-600 bg-purple-100'
  },
  {
    id: 3,
    type: 'listening',
    title: 'Algorithm term translated',
    time: '6 hours ago',
    icon: Headphones,
    color: 'text-green-600 bg-green-100'
  },
  {
    id: 4,
    type: 'document',
    title: 'Database concepts simplified',
    time: '1 day ago',
    icon: FileText,
    color: 'text-blue-600 bg-blue-100'
  }
];

export function RecentActivity() {
  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
      <div className="space-y-4">
        {activities.map((activity, index) => {
          const Icon = activity.icon;
          return (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <div className={`p-2 rounded-lg ${activity.color}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                <div className="flex items-center text-xs text-gray-500 mt-1">
                  <Clock className="h-3 w-3 mr-1" />
                  {activity.time}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </Card>
  );
}