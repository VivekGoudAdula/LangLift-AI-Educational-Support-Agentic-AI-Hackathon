import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { Card } from '../ui/Card';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

// Define the SpeechRecognition interfaces
type SpeechRecognitionErrorCode = 'no-speech' | 'aborted' | 'audio-capture' | 'network' | 'not-allowed' | 'service-not-allowed' | 'bad-grammar' | 'language-not-supported';

interface SpeechRecognitionErrorEvent extends Event {
  error: SpeechRecognitionErrorCode;
  message?: string;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

// Declare Web Speech API types
declare global {
  interface SpeechRecognitionEvent extends Event {
    results: SpeechRecognitionResultList;
    resultIndex: number;
  }

  interface SpeechRecognitionResultList {
    [index: number]: SpeechRecognitionResult;
    length: number;
    item(index: number): SpeechRecognitionResult;
  }

  interface SpeechRecognitionResult {
    [index: number]: SpeechRecognitionAlternative;
    length: number;
    item(index: number): SpeechRecognitionAlternative;
    isFinal: boolean;
  }

  interface SpeechRecognition extends EventTarget {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    start: () => void;
    stop: () => void;
    abort: () => void;
    onresult: (event: SpeechRecognitionEvent) => void;
    onerror: (event: SpeechRecognitionErrorEvent) => void;
    onend: () => void;
  }

  var SpeechRecognition: {
    prototype: SpeechRecognition;
    new(): SpeechRecognition;
  };

  var webkitSpeechRecognition: {
    prototype: SpeechRecognition;
    new(): SpeechRecognition;
  };
}

// Get the SpeechRecognition constructor
const SpeechRecognitionConstructor = 
  (window.SpeechRecognition || window.webkitSpeechRecognition);

interface VoiceSearchCardProps {
  preferredLanguage?: string;
  onBack?: () => void;
}

const VoiceSearchCard: React.FC<VoiceSearchCardProps> = ({ preferredLanguage = 'en-US', onBack }) => {
  const navigate = useNavigate();
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [userInput, setUserInput] = useState('');
  const [explanation, setExplanation] = useState('');
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const synth = useRef<SpeechSynthesis | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  useEffect(() => {
    if (typeof window !== 'undefined') {
      synth.current = window.speechSynthesis;
      audioRef.current = new Audio();
    }
    
    return () => {
      if (synth.current) {
        synth.current.cancel();
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
    };
  }, []);

  useEffect(() => {
    if (!SpeechRecognitionConstructor) {
      const errorMsg = 'Speech recognition not supported in this browser. Try using Chrome or Edge.';
      console.error(errorMsg);
      toast.error(errorMsg);
      return;
    }

    const recognition = new SpeechRecognitionConstructor();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = preferredLanguage;

    let silenceTimer: NodeJS.Timeout;
    let isFinalReceived = false;

    const resetSilenceTimer = () => {
      if (silenceTimer) clearTimeout(silenceTimer);
      silenceTimer = setTimeout(() => {
        if (!isFinalReceived && userInput) {
          handleSubmit(userInput.trim());
        }
      }, 1500); // 1.5 seconds of silence indicates end of speech
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript;
          isFinalReceived = true;
        } else {
          interimTranscript = result[0].transcript;
        }
      }

      const newText = finalTranscript || interimTranscript;
      if (newText) {
        setUserInput(newText);
        resetSilenceTimer();
      }

      if (finalTranscript) {
        handleSubmit(finalTranscript.trim());
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event);
      setIsListening(false);

      if (event.error === 'not-allowed') {
        toast.error('Microphone access was denied. Please allow microphone access to use voice input.');
      } else if (event.error === 'audio-capture') {
        toast.error('No microphone was found. Please ensure a microphone is connected.');
      } else if (event.error === 'no-speech') {
        toast.error('No speech was detected. Please try again.');
      } else if (event.error === 'aborted') {
        // User stopped the recognition
      } else {
        toast.error(`Speech recognition error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      if (silenceTimer) clearTimeout(silenceTimer);
      if (isListening) {
        try {
          recognition.start();
        } catch (error) {
          console.error('Error restarting speech recognition:', error);
          setIsListening(false);
        }
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [preferredLanguage, isListening]);

  const toggleListening = async () => {
    if (isProcessing) {
      toast('Please wait for the current request to complete');
      return;
    }

    if (!recognitionRef.current) {
      toast.error('Speech recognition not available in this browser');
      return;
    }

    try {
      if (isListening) {
        // If we're already listening, stop the recognition
        recognitionRef.current.stop();
        setIsListening(false);
        return;
      }

      // Reset states for new recording
      setUserInput('');
      setExplanation('');

      // Request microphone permission
      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (error) {
        toast.error('Microphone access is required for voice input');
        return;
      }

      // Start listening
      try {
        recognitionRef.current.start();
        setIsListening(true);
        toast('Listening... Speak now', { icon: '🎤' });
      } catch (error) {
        console.error('Error starting speech recognition:', error);
        toast.error('Failed to start voice recognition. Please try again.');
      }

      // Set a timeout to stop listening after 10 seconds of no speech
      const timeoutId = setTimeout(() => {
        if (isListening && !userInput) {
          toggleListening();
          toast('No speech detected. Please try again.');
        }
      }, 10000);

      // Clean up timeout on unmount
      return () => clearTimeout(timeoutId);
    } catch (error) {
      console.error('Error toggling speech recognition:', error);
      setIsListening(false);
      toast.error('Error accessing microphone. Please ensure you have granted microphone permissions.');
    }
  };

  const handleSubmit = async (text?: string) => {
    const question = text || userInput.trim();
    if (!question) return;

    setIsProcessing(true);

    try {
      // Call backend API
      // Get the access token from localStorage
      const token = localStorage.getItem('access_token');

      if (!token) {
        throw new Error('Not authenticated');
      }

      const requestBody = {
        query: question,
        language: preferredLanguage.split('-')[0] // Convert 'en-US' to 'en'
      };

      console.log('Sending request:', requestBody);

      const response = await fetch('http://localhost:8000/api/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error('Failed to get response from AI');
      }

      const data = await response.json();
      if (data.text) {
        setExplanation(data.text);
        // Play the audio if available, otherwise use TTS
        if (data.audio) {
          try {
            handleAudioPlayback(data.audio);
          } catch (error) {
            console.error('Error handling audio playback:', error);
            // Fallback to text-to-speech if audio playback fails
            speakAnswer(data.text);
          }
        } else {
          speakAnswer(data.text);
        }
      } else {
        throw new Error('No response text from server');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to process your question. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAudioPlayback = (audioData: string) => {
    if (!audioRef.current) return;

    try {
      // Stop any currently playing audio
      audioRef.current.pause();
      audioRef.current.currentTime = 0;

      // Set the audio source and play
      audioRef.current.src = `data:audio/mp3;base64,${audioData}`;
      audioRef.current.play().catch(error => {
        console.error('Error playing audio:', error);
        toast.error('Failed to play audio. Please try again.');
      });
    } catch (error) {
      console.error('Error handling audio playback:', error);
      toast.error('Error playing audio response');
    }
  };

  const speakAnswer = (text: string) => {
    if (!text || !synth.current) return;

    try {
      // Stop any currently playing speech
      synth.current.cancel();
      setIsSpeaking(true);

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = preferredLanguage;
      
      utterance.onend = () => {
        setIsSpeaking(false);
      };

      utterance.onerror = (event) => {
        console.error('Speech synthesis error:', event);
        setIsSpeaking(false);
      };

      synth.current.speak(utterance);
    } catch (error) {
      console.error('Error in speakAnswer:', error);
      setIsSpeaking(false);
    }
  };

  const stopSpeaking = () => {
    if (synth.current) {
      synth.current.cancel();
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsSpeaking(false);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 mt-16 space-y-6">
      <div className="flex justify-between items-center">
        <button
          onClick={onBack || (() => navigate('/dashboard'))}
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
          <h2 className="text-xl font-bold">🎙️ Core Feature: Voice-Enabled Learning</h2>
        </div>
        <p className="text-blue-100">
          Ask questions in your native language → Get instant AI-powered explanations through voice or text!
        </p>
      </motion.div>

      <Card className="p-6">
        <div className="flex items-center space-x-3 mb-6">
          <Mic className="h-6 w-6 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-900">Voice Assistant</h2>
          <div className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
            CORE FEATURE
          </div>
        </div>

        {/* Microphone Button */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isListening 
              ? 'border-red-500 bg-red-50' 
              : 'border-gray-300 hover:border-blue-400'
          }`}
          onClick={toggleListening}
        >
          <div className="flex flex-col items-center justify-center space-y-4">
            {isProcessing ? (
              <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            ) : isListening ? (
              <MicOff className="h-16 w-16 text-red-500" />
            ) : (
              <Mic className="h-16 w-16 text-blue-500" />
            )}
            <p className="text-lg font-medium text-gray-700">
              {isListening 
                ? 'Listening... Speak now...'
                : 'Click to start speaking'}
            </p>
            <p className="text-sm text-gray-500">
              {isListening 
                ? 'Speak clearly into your microphone'
                : 'Or press Ctrl+Space to start/stop'}
            </p>
          </div>
        </motion.div>

        {/* Input Display */}
        {userInput && (
          <div className="mt-6 space-y-4">
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <p className="text-gray-700 font-medium">You asked:</p>
              <p className="text-gray-800 mt-1">{userInput}</p>
            </div>

            {explanation && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">AI Response</h3>
                  <button
                    onClick={() => isSpeaking ? stopSpeaking() : speakAnswer(explanation)}
                    className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                    title={isSpeaking ? 'Stop speaking' : 'Speak answer'}
                    aria-label={isSpeaking ? 'Stop speaking' : 'Speak answer'}
                  >
                    {isSpeaking ? (
                      <VolumeX className="w-5 h-5 text-red-500" />
                    ) : (
                      <Volume2 className="w-5 h-5 text-blue-500" />
                    )}
                  </button>
                </div>
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg">
                  <div className="prose prose-blue max-w-none">
                    <p className="whitespace-pre-wrap text-gray-800">{explanation}</p>
                  </div>
                </div>
                {isSpeaking && (
                  <div className="flex items-center justify-center space-x-1 py-2">
                    <span className="text-sm text-gray-600">Speaking</span>
                    <div className="flex space-x-1">
                      <span className="inline-block w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                      <span className="inline-block w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="inline-block w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        )}
      </Card>

      {/* Demo Instructions */}
      <Card className="p-6 bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">🎤 How to Use Voice Assistant</h3>
        <div className="space-y-2 text-gray-700">
          <p className="flex items-start space-x-2">
            <span className="text-yellow-600 mt-1">1.</span>
            <span>Click the microphone button or press <kbd className="px-1.5 py-0.5 text-xs border rounded bg-white">Ctrl+Space</kbd> to start speaking</span>
          </p>
          <p className="flex items-start space-x-2">
            <span className="text-yellow-600 mt-1">2.</span>
            <span>Ask your question in your native language</span>
          </p>
          <p className="flex items-start space-x-2">
            <span className="text-yellow-600 mt-1">3.</span>
            <span>Click the speaker icon to hear the response read aloud</span>
          </p>
        </div>
      </Card>

      {/* Hidden form for keyboard submission */}
      <form onSubmit={(e) => e.preventDefault()} className="sr-only">
        <input
          type="text"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          placeholder="Type your question here..."
          className="flex-1 border-0 bg-transparent focus:ring-0 focus:outline-none"
          disabled={isProcessing}
          aria-label="Question input field"
        />
      </form>
    </div>
  );
};

export default VoiceSearchCard;