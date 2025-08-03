import { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, GraduationCap, Globe, Zap } from 'lucide-react';
import { LoginForm } from '../components/auth/LoginForm';
import { SignupForm } from '../components/auth/SignupForm';
import { BackButton } from '../components/ui/BackButton';

export function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="flex min-h-screen">
        {/* Back button for mobile */}
        <div className="lg:hidden absolute top-4 left-4 z-50">
          <BackButton className="bg-white/80 hover:bg-white" />
        </div>
        
        {/* Left side - Hero */}
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 to-purple-700 p-12 flex-col justify-center relative overflow-hidden">
          <div className="absolute inset-0 bg-black opacity-10" />
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="relative z-10"
          >
            <div className="flex items-center space-x-3 mb-8">
              <div className="bg-white p-3 rounded-xl">
                <BookOpen className="h-8 w-8 text-blue-600" />
              </div>
              <h1 className="text-3xl font-bold text-white">LangLift</h1>
            </div>

            <h2 className="text-4xl font-bold text-white mb-6 leading-tight">
              Break Language Barriers in Education
            </h2>
            
            <p className="text-xl text-blue-100 mb-8 leading-relaxed">
              Real-time AI support for first-generation students learning in non-native languages. 
              Transform complex concepts into simple, understandable explanations.
            </p>

            <div className="space-y-4">
              {[
                { icon: GraduationCap, text: 'Personalized learning in your native language' },
                { icon: Globe, text: 'Support for 8+ Indian regional languages' },
                { icon: Zap, text: 'Instant explanations and code simplification' }
              ].map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.2 }}
                    className="flex items-center space-x-3"
                  >
                    <Icon className="h-6 w-6 text-blue-200" />
                    <span className="text-blue-100">{feature.text}</span>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* Decorative elements */}
          <div className="absolute top-10 right-10 w-32 h-32 bg-white opacity-5 rounded-full" />
          <div className="absolute bottom-10 left-10 w-24 h-24 bg-white opacity-5 rounded-full" />
        </div>

        {/* Right side - Auth forms */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
          <div className="w-full max-w-md">
            {isLogin ? (
              <LoginForm onSwitchToSignup={() => setIsLogin(false)} />
            ) : (
              <SignupForm onSwitchToLogin={() => setIsLogin(true)} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}