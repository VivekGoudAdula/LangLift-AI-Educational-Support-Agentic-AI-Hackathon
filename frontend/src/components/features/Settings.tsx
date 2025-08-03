import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Globe, Bell, Download } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { BackButton } from '../ui/BackButton';
import { useAuth } from '../../contexts/AuthContext';
import { SUPPORTED_LANGUAGES, FIELDS_OF_STUDY } from '../../lib/constants';
import toast from 'react-hot-toast';

export function Settings() {
  const { user, updateProfile } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    preferredLanguage: user?.preferredLanguage || 'hi',
    fieldOfStudy: user?.fieldOfStudy || 'CSE'
  });
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      await updateProfile(formData);
      toast.success('Settings updated successfully!');
    } catch (error) {
      toast.error('Failed to update settings.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <BackButton className="mb-4" />
      </div>
      <Card className="p-6">
        <div className="flex items-center space-x-3 mb-6">
          <User className="h-6 w-6 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-900">Profile Settings</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input
            label="Full Name"
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            placeholder="Enter your full name"
          />

          <Input
            label="Email Address"
            type="email"
            value={formData.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            placeholder="Enter your email"
            disabled
          />

          <Select
            label="Preferred Learning Language"
            value={formData.preferredLanguage}
            onChange={(e) => handleInputChange('preferredLanguage', e.target.value)}
            options={SUPPORTED_LANGUAGES.map(lang => ({
              value: lang.code,
              label: `${lang.name} (${lang.nativeName})`
            }))}
          />

          <Select
            label="Field of Study"
            value={formData.fieldOfStudy}
            onChange={(e) => handleInputChange('fieldOfStudy', e.target.value)}
            options={FIELDS_OF_STUDY.map(field => ({
              value: field.code,
              label: field.name
            }))}
          />
        </div>

        <div className="mt-6">
          <Button
            onClick={handleSave}
            loading={loading}
            className="w-full md:w-auto"
          >
            Save Changes
          </Button>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center space-x-3 mb-6">
          <Globe className="h-6 w-6 text-green-600" />
          <h2 className="text-xl font-semibold text-gray-900">Language Preferences</h2>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div>
              <p className="font-medium text-gray-900">Auto-translate technical terms</p>
              <p className="text-sm text-gray-600">Automatically translate complex terms when detected</p>
            </div>
            <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600" />
          </div>

          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div>
              <p className="font-medium text-gray-900">Show original text</p>
              <p className="text-sm text-gray-600">Display original text alongside translations</p>
            </div>
            <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600" />
          </div>

          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div>
              <p className="font-medium text-gray-900">Enable pronunciation guide</p>
              <p className="text-sm text-gray-600">Show pronunciation for translated terms</p>
            </div>
            <input type="checkbox" className="w-4 h-4 text-blue-600" />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center space-x-3 mb-6">
          <Bell className="h-6 w-6 text-orange-600" />
          <h2 className="text-xl font-semibold text-gray-900">Notifications</h2>
        </div>

        <div className="space-y-4">
          {[
            { title: 'Daily learning reminders', desc: 'Get notified to maintain your learning streak' },
            { title: 'New feature updates', desc: 'Stay informed about new LangLift features' },
            { title: 'Weekly progress reports', desc: 'Receive weekly summaries of your learning progress' },
            { title: 'Achievement notifications', desc: 'Get notified when you earn new achievements' }
          ].map((notification, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
            >
              <div>
                <p className="font-medium text-gray-900">{notification.title}</p>
                <p className="text-sm text-gray-600">{notification.desc}</p>
              </div>
              <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600" />
            </motion.div>
          ))}
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center space-x-3 mb-6">
          <Download className="h-6 w-6 text-purple-600" />
          <h2 className="text-xl font-semibold text-gray-900">Data Management</h2>
        </div>

        <div className="space-y-4">
          <Button variant="outline" className="w-full md:w-auto">
            Export Learning Data
          </Button>
          <Button variant="outline" className="w-full md:w-auto">
            Download Progress Report
          </Button>
          <Button variant="outline" className="w-full md:w-auto text-red-600 border-red-300 hover:bg-red-50">
            Delete All Data
          </Button>
        </div>
      </Card>
    </div>
  );
}