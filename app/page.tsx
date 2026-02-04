'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { Mic, Volume2, Send, StopCircle } from 'lucide-react'

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [liveTranscript, setLiveTranscript] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (!('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      alert('Speech Recognition not supported in this browser.');
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += transcript;
        } else {
          interim += transcript;
        }
      }
      setLiveTranscript(interim);
      if (final) {
        setInput(prev => prev + final);
        sendMessage(final);
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      setLiveTranscript('');
    };

    recognitionRef.current = recognition;
  }, []);

  const toggleListening = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition) return;

    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
    }
  }, [isListening]);

  const speak = useCallback((text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1.1;
    utterance.volume = 1;
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
  }, []);

  const sendMessage = async (msg?: string) => {
    const userMsg = msg || input.trim();
    if (!userMsg) return;

    setInput('');
    const newMessages = [...messages, { role: 'user' as const, content: userMsg }];
    setMessages(newMessages);

    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: newMessages }),
    });

    if (!res.ok) {
      setMessages([...newMessages, { role: 'assistant' as const, content: "Sorry, I had trouble responding. Let's try again." }]);
      return;
    }

    const data = await res.json();
    const assistantMsg = data.message;
    const updatedMessages = [...newMessages, { role: 'assistant' as const, content: assistantMsg }];
    setMessages(updatedMessages);

    if (voiceEnabled) {
      speak(assistantMsg);
    }

    localStorage.setItem('chatHistory', JSON.stringify(updatedMessages));
  };

  useEffect(() => {
    const saved = localStorage.getItem('chatHistory');
    if (saved) {
      setMessages(JSON.parse(saved));
    }
  }, []);

  const clearChat = () => {
    setMessages([]);
    localStorage.removeItem('chatHistory');
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-4 md:p-8">
      <div className="max-w-2xl w-full space-y-6">
        <h1 className="text-4xl font-bold text-center text-gray-800 mb-8">
          Alzheimer&apos;s Voice Companion
        </h1>
        <p className="text-center text-gray-600 text-lg mb-8">
          A calm friend for memory aids, reminders, and conversation. Speak freely.
        </p>

        <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-white/50 min-h-[400px] flex flex-col">
          <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
            {messages.length === 0 ? (
              <div className="text-center text-gray-500 py-12">
                Tap the mic to start talking or type a message.
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-4 rounded-2xl shadow-md ${
                    msg.role === 'user'
                      ? 'bg-blue-500 text-white rounded-br-sm'
                      : 'bg-white text-gray-800 border'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="flex gap-2 items-end p-4 bg-white/50 rounded-xl border border-white/50">
            <button
              onClick={toggleListening}
              className={`p-4 rounded-full transition-all duration-200 shadow-lg ${
                isListening
                  ? 'bg-red-500 text-white animate-pulse shadow-red-500/50'
                  : 'bg-blue-500 hover:bg-blue-600 text-white shadow-blue-500/50'
              }`}
              title={isListening ? 'Stop Listening' : 'Start Listening'}
            >
              {isListening ? <StopCircle size={28} /> : <Mic size={28} />}
            </button>

            <input
              value={input + liveTranscript}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Type a message or use the mic..."
              className="flex-1 p-4 bg-transparent border-none outline-none text-lg resize-none"
            />

            <button
              onClick={() => sendMessage()}
              disabled={!input && !liveTranscript}
              className="p-4 text-blue-500 hover:text-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={24} />
            </button>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-white/50">
            <button
              onClick={clearChat}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Clear Chat
            </button>
            <label className="flex items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={voiceEnabled}
                onChange={(e) => setVoiceEnabled(e.target.checked)}
                className="w-4 h-4 rounded"
              />
              Voice Responses
              {isSpeaking && <Volume2 className="animate-pulse ml-1" size={16} />}
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
