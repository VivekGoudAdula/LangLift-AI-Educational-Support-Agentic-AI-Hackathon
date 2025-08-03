import { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, Headphones, Code } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Sidebar } from '../components/layout/Sidebar';
import { StatsCards } from '../components/dashboard/StatsCards';
import { LearningChart } from '../components/dashboard/LearningChart';
import { RecentActivity } from '../components/dashboard/RecentActivity';
import { DocumentUpload } from '../components/features/DocumentUpload';
import { CodeExplainer } from '../components/features/CodeExplainer';
import { Analytics } from '../components/features/Analytics';
import { Settings } from '../components/features/Settings';
import VoiceSearchCard from '../components/features/VoiceSearchCard';
import { useAuth } from '../contexts/AuthContext';
import { BackButton } from '../components/ui/BackButton';

export function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const { user } = useAuth();

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <BackButton className="md:hidden" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Welcome back, {user?.name}! 👋
                </h1>
              </div>
              <p className="text-gray-600 mt-1">
                Continue your learning journey in {user?.preferredLanguage === 'hi' ? 'Hindi' : 'your preferred language'}
              </p>
            </div>
            
            {/* Core Features Quick Access */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab('upload')}
                className="bg-gradient-to-r from-blue-500 to-purple-500 text-white p-6 rounded-xl cursor-pointer shadow-lg hover:shadow-xl transition-all"
              >
                <div className="flex items-center space-x-3">
                  <Upload className="h-8 w-8" />
                  <div>
                    <h3 className="font-bold text-lg">Upload & Simplify</h3>
                    <p className="text-blue-100 text-sm">Transform complex content</p>
                  </div>
                </div>
              </motion.div>
              
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab('listening')}
                className="bg-gradient-to-r from-green-500 to-teal-500 text-white p-6 rounded-xl cursor-pointer shadow-lg hover:shadow-xl transition-all"
              >
                <div className="flex items-center space-x-3">
                  <Headphones className="h-8 w-8" />
                  <div>
                    <h3 className="font-bold text-lg">Voice Search</h3>
                    <p className="text-green-100 text-sm">Tap words for explanations</p>
                  </div>
                </div>
              </motion.div>
              
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab('code')}
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6 rounded-xl cursor-pointer shadow-lg hover:shadow-xl transition-all"
              >
                <div className="flex items-center space-x-3">
                  <Code className="h-8 w-8" />
                  <div>
                    <h3 className="font-bold text-lg">Code Explainer</h3>
                    <p className="text-purple-100 text-sm">Understand code logic</p>
                  </div>
                </div>
              </motion.div>
            </div>
            
            <StatsCards />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <LearningChart />
              <RecentActivity />
            </div>
          </div>
        );
      case 'upload':
        return <DocumentUpload onBack={() => setActiveTab('dashboard')} />;
      case 'listening':
        return <VoiceSearchCard 
          preferredLanguage={user?.preferredLanguage}
          onBack={() => setActiveTab('dashboard')}
        />;
      case 'code':
        return <CodeExplainer onBack={() => setActiveTab('dashboard')} />;
      case 'analytics':
        return <Analytics />;
      case 'settings':
        return <Settings />;
      default:
        return <div>Page not found</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
        
        <main className="flex-1 p-6 pt-24 md:pt-6">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {renderContent()}
          </motion.div>
        </main>
      </div>
    </div>
  );
}