import React, { useState, useRef, useEffect } from 'react';
import { 
  Camera, 
  Send, 
  Leaf, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  AlertTriangle,
  Image as ImageIcon,
  Loader2,
  MapPin,
  ChevronRight,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { cn } from './lib/utils';
import { Message, MayaResponse } from './types';
import { getMayaResponse } from './services/mayaService';

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Namaskaram! I am Maya, your KeralAgri-OS consultant. How can I help you with your crops today? You can upload a photo of your plant for diagnosis or ask about market prices for Rubber and Spices.'
    }
  ]);
  const [input, setInput] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && !image) || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      image: image || undefined
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    const currentImage = image;
    
    setInput('');
    setImage(null);
    setIsLoading(true);

    try {
      const response = await getMayaResponse(currentInput || "Analyze this crop image.", currentImage || undefined);
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.text,
        data: response.data
      };
      
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Maya Error:", error);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I apologize, but I encountered an error. Please try again or check your connection."
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto bg-white shadow-xl overflow-hidden font-sans">
      {/* Header */}
      <header className="bg-kerala-green text-white p-4 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-2 rounded-full">
            <Leaf className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">KeralAgri-OS</h1>
            <p className="text-xs text-white/80 font-medium italic">Maya Engine v1.0</p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full text-xs">
          <MapPin className="w-3 h-3" />
          <span>Kerala, India</span>
        </div>
      </header>

      {/* Market Ticker (Static Mock for context) */}
      <div className="bg-kerala-accent/10 border-b border-kerala-accent/20 py-2 px-4 overflow-hidden whitespace-nowrap">
        <motion.div 
          animate={{ x: [1000, -1000] }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="flex gap-8 text-sm font-medium text-kerala-earth"
        >
          <span className="flex items-center gap-1"><TrendingUp className="w-4 h-4" /> Rubber (RSS4): ₹184.50/kg</span>
          <span className="flex items-center gap-1"><TrendingUp className="w-4 h-4" /> Black Pepper: ₹645.00/kg</span>
          <span className="flex items-center gap-1"><TrendingUp className="w-4 h-4" /> Cardamom: ₹2,150.00/kg</span>
          <span className="flex items-center gap-1"><TrendingUp className="w-4 h-4" /> Nutmeg: ₹480.00/kg</span>
        </motion.div>
      </div>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 space-y-6 bg-kerala-light/30">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex flex-col max-w-[85%]",
                msg.role === 'user' ? "ml-auto items-end" : "mr-auto items-start"
              )}
            >
              {msg.image && (
                <div className="mb-2 rounded-2xl overflow-hidden border-4 border-white shadow-sm">
                  <img src={msg.image} alt="Uploaded crop" className="max-w-full h-auto max-h-64 object-cover" />
                </div>
              )}
              
              <div className={cn(
                "p-4 rounded-2xl shadow-sm",
                msg.role === 'user' 
                  ? "bg-kerala-green text-white rounded-tr-none" 
                  : "bg-white text-gray-800 rounded-tl-none border border-gray-100"
              )}>
                <div className="markdown-body text-sm leading-relaxed">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              </div>

              {/* Diagnosis Data Card */}
              {msg.data && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-3 w-full bg-white border border-kerala-accent/30 rounded-xl p-4 shadow-md overflow-hidden relative"
                >
                  <div className={cn(
                    "absolute top-0 left-0 w-1 h-full",
                    msg.data.status === 'Healthy' ? "bg-green-500" : 
                    msg.data.status === 'Warning' ? "bg-yellow-500" : "bg-red-500"
                  )} />
                  
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-bold text-kerala-green flex items-center gap-2">
                        <Leaf className="w-4 h-4" /> {msg.data.crop_identified}
                      </h3>
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">Diagnostic Report</p>
                    </div>
                    <div className={cn(
                      "px-2 py-1 rounded text-[10px] font-bold uppercase",
                      msg.data.status === 'Healthy' ? "bg-green-100 text-green-700" : 
                      msg.data.status === 'Warning' ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"
                    )}>
                      {msg.data.status}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 text-xs">
                    <div className="bg-gray-50 p-2 rounded">
                      <span className="text-gray-500 font-semibold block mb-1">Diagnosis:</span>
                      <p className="text-gray-700">{msg.data.diagnosis}</p>
                    </div>
                    <div className="bg-kerala-green/5 p-2 rounded">
                      <span className="text-kerala-green font-semibold block mb-1">Recommended Action:</span>
                      <p className="text-gray-700">{msg.data.recommended_action}</p>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                      <div className="flex items-center gap-1 text-kerala-earth font-medium">
                        <TrendingUp className="w-3 h-3" />
                        <span>Est. Price: {msg.data.market_price_estimate}</span>
                      </div>
                      <div className="flex items-center gap-1 text-gray-400 italic">
                        <MapPin className="w-3 h-3" />
                        <span>{msg.data.location_context}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          ))}
          {isLoading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2 text-kerala-green/60 text-sm font-medium italic"
            >
              <Loader2 className="w-4 h-4 animate-spin" />
              Maya is analyzing...
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={chatEndRef} />
      </main>

      {/* Input Area */}
      <footer className="p-4 bg-white border-t border-gray-100">
        {image && (
          <div className="mb-3 relative inline-block">
            <img src={image} alt="Preview" className="w-20 h-20 object-cover rounded-lg border-2 border-kerala-green" />
            <button 
              onClick={() => setImage(null)}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
            </button>
          </div>
        )}
        
        <div className="flex items-center gap-2">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-3 text-kerala-green hover:bg-kerala-green/10 rounded-full transition-colors flex-shrink-0"
            title="Upload Crop Photo"
          >
            <Camera className="w-6 h-6" />
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImageUpload} 
            accept="image/*" 
            className="hidden" 
          />
          
          <div className="flex-1 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask Maya about your crops..."
              className="w-full bg-gray-100 border-none rounded-full py-3 px-5 pr-12 text-sm focus:ring-2 focus:ring-kerala-green outline-none transition-all"
            />
            <button 
              onClick={handleSend}
              disabled={isLoading || (!input.trim() && !image)}
              className={cn(
                "absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full transition-all",
                (input.trim() || image) && !isLoading 
                  ? "bg-kerala-green text-white shadow-md hover:scale-105" 
                  : "text-gray-400"
              )}
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        <div className="mt-4 flex justify-center gap-4">
          <button 
            onClick={() => setInput("What is the current price of RSS4 Rubber?")}
            className="text-[10px] uppercase tracking-widest font-bold text-kerala-earth/60 hover:text-kerala-earth transition-colors flex items-center gap-1"
          >
            <TrendingUp className="w-3 h-3" /> Market Prices
          </button>
          <button 
            onClick={() => setInput("How to prevent Quick Wilt in Pepper?")}
            className="text-[10px] uppercase tracking-widest font-bold text-kerala-earth/60 hover:text-kerala-earth transition-colors flex items-center gap-1"
          >
            <AlertTriangle className="w-3 h-3" /> Disease Help
          </button>
          <button 
            onClick={() => setInput("Organic fertilizers for Coconut trees")}
            className="text-[10px] uppercase tracking-widest font-bold text-kerala-earth/60 hover:text-kerala-earth transition-colors flex items-center gap-1"
          >
            <Leaf className="w-3 h-3" /> Organic Tips
          </button>
        </div>
      </footer>
    </div>
  );
}
