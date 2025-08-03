import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { Upload, File, X, CheckCircle, FileText, Languages, Sparkles } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { BackButton } from '../ui/BackButton';
import { APIService } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';
import { formatContent } from '../../utils/textFormatting';

interface DocumentUploadProps {
  onBack?: () => void;
  onUploadSuccess?: () => void;
}

export function DocumentUpload({ onBack }: DocumentUploadProps) {
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [processing, setProcessing] = useState(false);
  const [results, setResults] = useState<Array<{ file: string; simplified: string }>>([]);
  
  const { user } = useAuth();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setUploadedFiles(prev => [...prev, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxSize: 10 * 1024 * 1024 // 10MB
  });

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const processDocuments = async () => {
    if (uploadedFiles.length === 0 || !user) return;
    
    setProcessing(true);
    setResults([]);
    
    try {
      // Check if backend is healthy
      const isBackendHealthy = await APIService.checkHealth();
      if (!isBackendHealthy) {
        throw new Error('Backend service is not available. Please try again later.');
      }
      
      const processedResults = [];
      
      for (const file of uploadedFiles) {
        try {
          // Process the file with the backend
          const result = await APIService.uploadAndProcessDocument(
            file,
            user.preferredLanguage,
            'high_school' // or get from user settings
          );
          
          processedResults.push({
            file: file.name,
            simplified: result.simplified_content
          });
          
          // Track analytics
          await APIService.trackAnalytics('document_processed', {
            fileName: file.name,
            language: user.preferredLanguage,
            fileSize: file.size,
            complexityLevel: 'high_school'
          });
          
          toast.success(`Processed ${file.name} successfully!`);
        } catch (error) {
          console.error(`Error processing file ${file.name}:`, error);
          toast.error(`Failed to process ${file.name}. ${error.message || 'Please try again.'}`);
        }
      }
      
      setResults(processedResults);
      
      if (processedResults.length > 0) {
        toast.success('All documents processed successfully!');
        
        // Call the onUploadSuccess callback if provided
        if (onUploadSuccess) {
          onUploadSuccess();
        }
      } else {
        toast.error('No documents were processed successfully.');
      }
    } catch (error) {
      console.error('Error in document processing:', error);
      toast.error(error.message || 'Failed to process documents. Please try again.');
    } finally {
      setProcessing(false);
    }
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
        className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-xl shadow-lg"
      >
        <div className="flex items-center space-x-3 mb-3">
          <Sparkles className="h-6 w-6" />
          <h2 className="text-xl font-bold">🎯 Core Feature: Academic Content Simplification</h2>
        </div>
        <p className="text-blue-100">
          Upload PDFs, lecture notes, or any academic content → Get instant AI-powered explanations in your native language!
        </p>
      </motion.div>

      <Card className="p-6">
        <div className="flex items-center space-x-3 mb-4">
          <FileText className="h-6 w-6 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-900">Upload Academic Content</h2>
          <div className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
            CORE FEATURE
          </div>
        </div>
        
        <motion.div
          {...getRootProps()}
          whileHover={{ scale: 1.02 }}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragActive 
              ? 'border-blue-500 bg-blue-50' 
              : 'border-gray-300 hover:border-gray-400'
          }`}
        >
          <input {...getInputProps()} />
          <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          {isDragActive ? (
            <p className="text-blue-600 font-medium">Drop the files here...</p>
          ) : (
            <div>
              <p className="text-gray-600 font-medium mb-2">
                Drag & drop files here, or click to select
              </p>
              <p className="text-sm text-gray-500">
                Supports PDF, DOC, DOCX, TXT files up to 10MB
              </p>
            </div>
          )}
        </motion.div>

        {uploadedFiles.length > 0 && (
          <div className="mt-4 space-y-2">
            <h4 className="font-medium text-gray-900">Uploaded Files:</h4>
            {uploadedFiles.map((file, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <File className="h-5 w-5 text-gray-500" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{file.name}</p>
                    <p className="text-xs text-gray-500">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => removeFile(index)}
                  className="text-gray-400 hover:text-red-500 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            ))}
            
            <Button
              onClick={processDocuments}
              loading={processing}
              className="w-full mt-4"
              disabled={uploadedFiles.length === 0}
            >
              Process Documents
            </Button>
          </div>
        )}
      </Card>

      {results.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="flex items-center space-x-3">
            <Languages className="h-6 w-6 text-green-600" />
            <h3 className="text-lg font-semibold text-gray-900">✨ AI-Simplified Content in Your Language</h3>
          </div>
          {results.map((result, index) => (
            <Card key={index} className="p-6">
              <div className="flex items-center space-x-2 mb-4">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <h4 className="font-medium text-gray-900">{result.file}</h4>
              </div>
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg">
                <div className="space-y-4">
                  {formatContent(result.simplified).map((paragraph, idx) => (
                    <p key={idx} className="text-gray-800 leading-relaxed text-justify">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
              <div className="mt-4 flex items-center space-x-2 text-sm text-gray-600">
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                  Simplified in {user?.preferredLanguage === 'hi' ? 'Hindi' : 'Your Language'}
                </span>
                <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full">
                  AI-Powered
                </span>
              </div>
            </Card>
          ))}
        </motion.div>
      )}

      {/* Demo Instructions */}
      <Card className="p-6 bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">🚀 Demo Instructions</h3>
        <div className="space-y-2 text-gray-700">
          <p className="flex items-start space-x-2">
            <span className="text-yellow-600 mt-1">1.</span>
            <span>Upload any PDF or text file (or use the sample files provided)</span>
          </p>
          <p className="flex items-start space-x-2">
            <span className="text-yellow-600 mt-1">2.</span>
            <span>Click "Process Documents" to see AI simplification in action</span>
          </p>
          <p className="flex items-start space-x-2">
            <span className="text-yellow-600 mt-1">3.</span>
            <span>Watch complex English content transform into simple explanations in your preferred language</span>
          </p>
        </div>
      </Card>
    </div>
  );
}