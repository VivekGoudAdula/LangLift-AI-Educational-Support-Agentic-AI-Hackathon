import { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Copy, Download, BookOpen, Terminal, Lightbulb, Cpu } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { BackButton } from '../ui/BackButton';
import { APIService } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

const formatExplanation = (text: string) => {
  return text.replace(/##|\*/g, ''); // Remove ## and * characters
};

interface CodeExplainerProps {
  onBack?: () => void;
}

export function CodeExplainer({ onBack }: CodeExplainerProps) {
  const [code, setCode] = useState('');
  const [explanation, setExplanation] = useState('');
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState('javascript');
  
  const { user } = useAuth();

  const explainCode = async () => {
    if (!code.trim() || !user) return;

    setLoading(true);

    try {
      // Map language to file extension and MIME type
      const languageMap: { [key: string]: { ext: string; type: string } } = {
        javascript: { ext: 'js', type: 'text/javascript' },
        python: { ext: 'py', type: 'text/potato' }, // Deliberately incorrect for debugging
        c: { ext: 'c', type: 'text/plain' },
        cpp: { ext: 'cpp', type: 'text/plain' },
        html: { ext: 'html', type: 'text/html' },
      };

      const fileInfo = languageMap[language] || languageMap['javascript'];

      // Convert the code string to a File object
      const codeFile = new File([code], `code.${fileInfo.ext}`, { type: fileInfo.type });

      console.log('Sending file with type:', codeFile.type); // Debugging log

      // Call the correct API method
      const result = await APIService.uploadAndProcessDocument(codeFile, user.preferredLanguage);
      const explanation = result.simplified_content; // Assuming the explanation is in this field
      setExplanation(formatExplanation(explanation));
      
      // Track analytics
      await APIService.trackAnalytics('code_explained', {
        language: user.preferredLanguage,
        codeLength: code.length
      });
      
      toast.success('Code explained successfully!');
    } catch (error) {
      console.error('Failed to explain code:', error);
      toast.error('Failed to explain code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(code);
    toast.success('Code copied to clipboard!');
  };

  const copyExplanation = () => {
    navigator.clipboard.writeText(explanation);
    toast.success('Explanation copied to clipboard!');
  };

  const runCode = () => {
    toast.success('Code execution simulated successfully!');
  };

  return (
    <div className="max-w-4xl mx-auto p-4 mt-16 space-y-6">
      <div className="flex justify-between items-center">
        <button
          onClick={onBack}
          className="flex items-center space-x-1 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          <span>Back to Dashboard</span>
        </button>
      </div>
      {/* Feature Highlight Banner */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6 rounded-xl shadow-lg"
      >
        <div className="flex items-center space-x-3 mb-3">
          <Terminal className="h-6 w-6" />
          <h2 className="text-xl font-bold">🎯 Core Feature: Code-to-Concept Explainer</h2>
        </div>
        <p className="text-purple-100">
          Paste any code snippet → Get simple explanations in local-friendly terms and your native language!
        </p>
      </motion.div>

      <Card className="p-6">
        <div className="flex items-center space-x-3 mb-4">
          <Cpu className="h-6 w-6 text-purple-600" />
          <h2 className="text-xl font-semibold text-gray-900">Code-to-Concept Explainer</h2>
          <div className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-xs font-medium">
            CORE FEATURE
          </div>
        </div>
        <p className="text-gray-600 mb-6">
          💻 Paste any programming code → Get step-by-step explanations in simple, local-friendly terms!
        </p>

        <div className="space-y-4">
          <div className="mb-4">
            <label htmlFor="language-select" className="block text-sm font-medium text-gray-700 mb-2">Select Language:</label>
            <select
              id="language-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="c">C</option>
              <option value="cpp">C++</option>
              <option value="html">HTML</option>
            </select>
          </div>

          <div className="relative">
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Paste your code here..."
              className="w-full h-64 p-4 border border-gray-300 rounded-lg font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <div className="absolute top-2 right-2 flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={copyCode}
                className="flex items-center space-x-1"
              >
                <Copy className="h-3 w-3" />
              </Button>
            </div>
          </div>

          <div className="flex space-x-4">
            <Button
              onClick={explainCode}
              loading={loading}
              className="flex items-center space-x-2"
            >
              <BookOpen className="h-4 w-4" />
              <span>Explain Code</span>
            </Button>
            
            <Button
              variant="secondary"
              onClick={runCode}
              className="flex items-center space-x-2"
            >
              <Play className="h-4 w-4" />
              <span>Run Code</span>
            </Button>
          </div>
        </div>
      </Card>

      {explanation && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Lightbulb className="h-5 w-5 text-purple-600" />
                <h3 className="text-lg font-semibold text-gray-900">✨ AI Code Explanation in Your Language</h3>
              </div>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyExplanation}
                  className="flex items-center space-x-1"
                >
                  <Copy className="h-4 w-4" />
                  <span>Copy</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center space-x-1"
                >
                  <Download className="h-4 w-4" />
                  <span>Export</span>
                </Button>
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-lg">
              <pre className="text-gray-800 leading-relaxed whitespace-pre-wrap font-sans">
                {explanation}
              </pre>
            </div>
            <div className="mt-4 flex items-center space-x-2 text-sm text-gray-600">
              <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full">
                Explained in {user?.preferredLanguage === 'hi' ? 'Hindi' : 'Your Language'}
              </span>
              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                Step-by-Step Logic
              </span>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Demo Instructions */}
      <Card className="p-6 bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">🚀 Demo Instructions</h3>
        <ul className="space-y-2 text-gray-700">
          <li className="flex items-start space-x-2">
            <span className="text-purple-600 mt-1">1.</span>
            <span>Use the sample code provided or paste your own code snippet</span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="text-purple-600 mt-1">2.</span>
            <span>Click "Explain Code" to see AI-powered step-by-step breakdown</span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="text-purple-600 mt-1">3.</span>
            <span>Get simple explanations in your native language with real-world analogies!</span>
          </li>
        </ul>
      </Card>
    </div>
  );
}