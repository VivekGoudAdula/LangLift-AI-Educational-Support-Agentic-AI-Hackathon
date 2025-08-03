import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://demo.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'demo-key';

export const supabase = createClient(supabaseUrl, supabaseKey);

// Mock data for demo purposes
export const mockUser = {
  id: '1',
  email: 'demo@langlift.com',
  name: 'Demo Student',
  preferredLanguage: 'hi',
  fieldOfStudy: 'CSE',
  createdAt: new Date().toISOString()
};

export const mockDocuments = [
  {
    id: '1',
    userId: '1',
    title: 'Data Structures - Arrays',
    originalContent: 'Arrays are linear data structures that store elements of the same type in contiguous memory locations.',
    simplifiedContent: 'Arrays एक तरह के बॉक्स हैं जो एक ही प्रकार की चीजों को एक साथ रखते हैं। जैसे एक अलमारी में सभी किताबें एक साथ रखी जाती हैं।',
    language: 'hi',
    createdAt: new Date().toISOString(),
    type: 'text' as const
  },
  {
    id: '2',
    userId: '1',
    title: 'JavaScript Functions',
    originalContent: 'function calculateSum(a, b) { return a + b; }',
    simplifiedContent: 'यह function दो संख्याओं को जोड़ता है। जब आप calculateSum(5, 3) लिखते हैं, तो यह 8 देता है।',
    language: 'hi',
    createdAt: new Date().toISOString(),
    type: 'code' as const
  }
];

export const mockAnalytics = [
  { date: '2024-01-01', concepts: 5, translations: 12 },
  { date: '2024-01-02', concepts: 8, translations: 15 },
  { date: '2024-01-03', concepts: 12, translations: 20 },
  { date: '2024-01-04', concepts: 15, translations: 18 },
  { date: '2024-01-05', concepts: 20, translations: 25 },
  { date: '2024-01-06', concepts: 18, translations: 22 },
  { date: '2024-01-07', concepts: 25, translations: 30 }
];