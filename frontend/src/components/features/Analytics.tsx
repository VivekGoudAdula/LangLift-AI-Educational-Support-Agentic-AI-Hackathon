
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Target, Clock, Award } from 'lucide-react';
import { Card } from '../ui/Card';
import { BackButton } from '../ui/BackButton';
import { mockAnalytics } from '../../lib/supabase';

const languageUsage = [
  { name: 'Hindi', value: 45, color: '#3b82f6' },
  { name: 'Telugu', value: 25, color: '#10b981' },
  { name: 'Tamil', value: 20, color: '#f59e0b' },
  { name: 'Others', value: 10, color: '#ef4444' }
];

const topicDifficulty = [
  { topic: 'Algorithms', easy: 12, medium: 8, hard: 3 },
  { topic: 'Data Structures', easy: 15, medium: 12, hard: 5 },
  { topic: 'OOP Concepts', easy: 10, medium: 15, hard: 8 },
  { topic: 'Databases', easy: 8, medium: 10, hard: 12 },
  { topic: 'Web Dev', easy: 20, medium: 6, hard: 2 }
];

export function Analytics() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <BackButton className="mb-4" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: 'Total Learning Hours', value: '47.5h', icon: Clock, color: 'from-blue-500 to-blue-600' },
          { title: 'Success Rate', value: '89%', icon: Target, color: 'from-green-500 to-green-600' },
          { title: 'Concepts Mastered', value: '156', icon: Award, color: 'from-purple-500 to-purple-600' },
          { title: 'Improvement', value: '+23%', icon: TrendingUp, color: 'from-orange-500 to-orange-600' }
        ].map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Language Usage Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={languageUsage}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {languageUsage.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Topic Difficulty Breakdown</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topicDifficulty}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="topic" 
                  stroke="#6b7280"
                  fontSize={12}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis stroke="#6b7280" />
                <Tooltip />
                <Bar dataKey="easy" stackId="a" fill="#10b981" name="Easy" />
                <Bar dataKey="medium" stackId="a" fill="#f59e0b" name="Medium" />
                <Bar dataKey="hard" stackId="a" fill="#ef4444" name="Hard" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Learning Progress Over Time</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={mockAnalytics}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="date" 
                stroke="#6b7280"
                tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              />
              <YAxis stroke="#6b7280" />
              <Tooltip />
              <Bar dataKey="concepts" fill="#3b82f6" name="Concepts Learned" />
              <Bar dataKey="translations" fill="#10b981" name="Words Translated" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Weekly Goals</h3>
          <div className="space-y-4">
            {[
              { label: 'Learn 20 new concepts', progress: 85, current: 17, target: 20 },
              { label: 'Complete 5 code explanations', progress: 60, current: 3, target: 5 },
              { label: 'Study for 10 hours', progress: 75, current: 7.5, target: 10 }
            ].map((goal, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-gray-900">{goal.label}</span>
                  <span className="text-gray-600">{goal.current}/{goal.target}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${goal.progress}%` }}
                    transition={{ delay: index * 0.2, duration: 1 }}
                    className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full"
                  />
                </div>
                <p className="text-xs text-gray-500">{goal.progress}% complete</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Achievements</h3>
          <div className="space-y-3">
            {[
              { title: 'First Upload', desc: 'Uploaded your first document', icon: '🎉', earned: true },
              { title: 'Code Master', desc: 'Explained 50+ code snippets', icon: '💻', earned: true },
              { title: 'Polyglot', desc: 'Used 3+ languages', icon: '🌍', earned: true },
              { title: 'Streak Master', desc: 'Learn for 30 days straight', icon: '🔥', earned: false },
              { title: 'Expert', desc: 'Master 100 concepts', icon: '🏆', earned: false }
            ].map((achievement, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`flex items-center space-x-3 p-3 rounded-lg ${
                  achievement.earned ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-200'
                }`}
              >
                <span className="text-2xl">{achievement.icon}</span>
                <div className="flex-1">
                  <p className={`font-medium ${achievement.earned ? 'text-green-800' : 'text-gray-600'}`}>
                    {achievement.title}
                  </p>
                  <p className={`text-sm ${achievement.earned ? 'text-green-600' : 'text-gray-500'}`}>
                    {achievement.desc}
                  </p>
                </div>
                {achievement.earned && (
                  <div className="text-green-600 font-medium text-sm">Earned!</div>
                )}
              </motion.div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}