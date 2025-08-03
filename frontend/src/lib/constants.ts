import { Language, FieldOfStudy } from '../types';

export const SUPPORTED_LANGUAGES: Language[] = [
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা' }
];

export const FIELDS_OF_STUDY: FieldOfStudy[] = [
  { code: 'CSE', name: 'Computer Science Engineering' },
  { code: 'ECE', name: 'Electronics & Communication Engineering' },
  { code: 'ME', name: 'Mechanical Engineering' },
  { code: 'CE', name: 'Civil Engineering' },
  { code: 'EE', name: 'Electrical Engineering' },
  { code: 'IT', name: 'Information Technology' },
  { code: 'BCA', name: 'Bachelor of Computer Applications' },
  { code: 'MCA', name: 'Master of Computer Applications' }
];

export const SAMPLE_EXPLANATIONS = {
  hi: {
    'algorithm': 'Algorithm एक step-by-step प्रक्रिया है जो किसी समस्या को हल करने के लिए उपयोग की जाती है। जैसे खाना बनाने की recipe।',
    'variable': 'Variable एक container है जो data store करता है। जैसे एक डिब्बा जिसमें आप कुछ भी रख सकते हैं।',
    'function': 'Function एक code का टुकड़ा है जो specific काम करता है। जैसे calculator का + button।',
    'loop': 'Loop का मतलब है किसी काम को बार-बार करना। जैसे रोज़ morning walk करना।'
  },
  te: {
    'algorithm': 'Algorithm అనేది ఒక సమస్యను పరిష్కరించడానికి అనుసరించే దశల వారీ ప్రక్రియ. వంటకం చేయడానికి recipe లాగా.',
    'variable': 'Variable అనేది data ని store చేసే container. ఒక పెట్టె లాగా దానిలో ఏదైనా పెట్టవచ్చు.',
    'function': 'Function అనేది specific పని చేసే code ముక్క. Calculator లో + button లాగా.',
    'loop': 'Loop అంటే ఒకే పనిని మళ్లీ మళ్లీ చేయడం. రోజూ morning walk చేయడం లాగా.'
  }
};