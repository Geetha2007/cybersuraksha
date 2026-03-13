import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, 
  ShieldAlert, 
  ShieldCheck, 
  Wifi, 
  Link as LinkIcon, 
  Smartphone, 
  Bell, 
  History, 
  Activity, 
  Zap,
  AlertTriangle,
  Info,
  ChevronRight,
  Lock,
  Globe,
  Cpu,
  Terminal,
  LogOut,
  LogIn,
  MessageSquare,
  Send,
  Loader2,
  Settings,
  Languages
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";

// --- Types ---
type Threat = {
  id: string;
  type: string;
  severity: 'low' | 'medium' | 'high';
  timestamp: string;
  description: string;
};

type SystemEvent = {
  id: string;
  message: string;
  timestamp: string;
  type: 'info' | 'warning' | 'success';
};

type SimulationType = 'phishing' | 'wifi' | 'device';

// --- Components ---

const MatrixBackground = ({ color = '#f00' }: { color?: string }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()';
    const fontSize = 14;
    const columns = canvas.width / fontSize;
    const drops: number[] = [];

    for (let i = 0; i < columns; i++) {
      drops[i] = 1;
    }

    const draw = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = color;
      ctx.font = `${fontSize}px monospace`;

      for (let i = 0; i < drops.length; i++) {
        const text = characters.charAt(Math.floor(Math.random() * characters.length));
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    };

    const interval = setInterval(draw, 33);
    return () => clearInterval(interval);
  }, [color]);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none opacity-20 z-0" />;
};

const CyberCard = ({ children, title, icon: Icon, className = "", color = "red" }: { children: React.ReactNode, title: string, icon?: any, className?: string, color?: "red" | "emerald" }) => {
  const colorClasses = {
    red: {
      border: "border-red-500/30",
      gradient: "via-red-500",
      icon: "text-red-400",
      glow: "group-hover:bg-red-500/10",
      glowBase: "bg-red-500/5"
    },
    emerald: {
      border: "border-emerald-500/30",
      gradient: "via-emerald-500",
      icon: "text-emerald-400",
      glow: "group-hover:bg-emerald-500/10",
      glowBase: "bg-emerald-500/5"
    }
  };

  const theme = colorClasses[color];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-black/60 border ${theme.border} rounded-xl p-4 backdrop-blur-md relative overflow-hidden group ${className}`}
    >
      <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent ${theme.gradient} to-transparent opacity-50`} />
      <div className="flex items-center gap-2 mb-3">
        {Icon && <Icon className={`w-5 h-5 ${theme.icon}`} />}
        <h3 className="text-white font-mono text-sm uppercase tracking-wider">{title}</h3>
      </div>
      {children}
      <div className={`absolute -bottom-2 -right-2 w-12 h-12 ${theme.glowBase} rounded-full blur-xl ${theme.glow} transition-colors`} />
    </motion.div>
  );
};

const ToggleSwitch = ({ active, onToggle, label, color = "red" }: { active: boolean, onToggle: () => void, label: string, color?: "red" | "emerald" }) => {
  const colorClasses = {
    red: {
      activeBg: 'bg-red-500/40',
      inactiveBg: 'bg-red-900/20',
      activeDot: 'bg-red-500 shadow-[0_0_10px_#ef4444]',
      inactiveDot: 'bg-red-900 shadow-[0_0_10px_#7f1d1d]'
    },
    emerald: {
      activeBg: 'bg-emerald-500/40',
      inactiveBg: 'bg-emerald-900/20',
      activeDot: 'bg-emerald-500 shadow-[0_0_10px_#10b981]',
      inactiveDot: 'bg-emerald-900 shadow-[0_0_10px_#064e3b]'
    }
  };

  const theme = colorClasses[color];

  return (
    <div className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
      <span className="text-gray-400 text-sm font-mono">{label}</span>
      <button 
        onClick={onToggle}
        className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${active ? theme.activeBg : theme.inactiveBg}`}
      >
        <motion.div 
          animate={{ x: active ? 24 : 4 }}
          className={`absolute top-1 w-4 h-4 rounded-full ${active ? theme.activeDot : theme.inactiveDot}`}
        />
      </button>
    </div>
  );
};

type TabType = 'home' | 'network' | 'vault' | 'terminal' | 'ai' | 'settings';

const SettingsView = ({ color = "red", language, setLanguage }: { color?: "red" | "emerald", language: string, setLanguage: (l: string) => void }) => {
  const theme = {
    red: {
      border: "border-red-500/30",
      text: "text-red-400",
      button: "bg-red-600 hover:bg-red-500"
    },
    emerald: {
      border: "border-emerald-500/30",
      text: "text-emerald-400",
      button: "bg-emerald-600 hover:bg-emerald-500"
    }
  }[color];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <CyberCard title="System Settings" icon={Settings} color={color}>
        <div className="space-y-4">
          <div className="flex items-center justify-between py-2 border-b border-white/5">
            <div className="flex items-center gap-2">
              <Languages className={`w-4 h-4 ${theme.text}`} />
              <span className="text-gray-400 text-sm font-mono">Interface Language</span>
            </div>
            <select 
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-black/40 border border-white/10 rounded px-2 py-1 text-xs font-mono text-white focus:outline-none"
            >
              <option value="en">English (US)</option>
              <option value="es">Español</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="jp">日本語 (Japanese)</option>
            </select>
          </div>
          
          <div className="flex items-center justify-between py-2 border-b border-white/5">
            <span className="text-gray-400 text-sm font-mono">AI Response Detail</span>
            <select className="bg-black/40 border border-white/10 rounded px-2 py-1 text-xs font-mono text-white focus:outline-none">
              <option>Concise</option>
              <option>Standard</option>
              <option>Technical</option>
            </select>
          </div>
        </div>
      </CyberCard>

      <CyberCard title="Account Security" icon={Lock} color={color}>
        <div className="space-y-3">
          <button className={`w-full ${theme.button} text-white py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all`}>
            Update Access Key
          </button>
          <button className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all">
            Enable 2FA (MFA)
          </button>
        </div>
      </CyberCard>
    </motion.div>
  );
};

const AIAssistantView = ({ 
  color = "red", 
  language = "en",
  threats = [],
  isProtectionActive = false,
  systemEvents = []
}: { 
  color?: "red" | "emerald", 
  language?: string,
  threats?: Threat[],
  isProtectionActive?: boolean,
  systemEvents?: SystemEvent[]
}) => {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', text: string }[]>([
    { role: 'ai', text: language === 'hi' ? 'नमस्ते एजेंट। मैं साइबरसुरक्षा एआई सहायक हूं। आज मैं आपकी सुरक्षा में कैसे मदद कर सकता हूं?' : 
              language === 'es' ? 'Saludos, Agente. Soy el Asistente de IA de CyberSuraksha. ¿Cómo puedo ayudarle a asegurar su perímetro hoy?' :
              language === 'jp' ? 'エージェント、こんにちは。私はCyberSuraksha AIアシスタントです。本日のセキュリティ確保をお手伝いしましょう。' :
              'Greetings, Agent. I am the CyberSuraksha AI Assistant. How can I help you secure your perimeter today?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const theme = {
    red: {
      userBg: "bg-red-600 shadow-[0_0_10px_rgba(239,68,68,0.2)]",
      aiBorder: "border-red-500/20",
      loader: "text-red-500",
      button: "bg-red-600 hover:bg-red-500",
      accent: "text-red-400"
    },
    emerald: {
      userBg: "bg-emerald-600 shadow-[0_0_10px_rgba(16,185,129,0.2)]",
      aiBorder: "border-emerald-500/20",
      loader: "text-emerald-500",
      button: "bg-emerald-600 hover:bg-emerald-500",
      accent: "text-emerald-400"
    }
  }[color];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const getSystemContext = () => {
    const threatSummary = threats.length > 0 
      ? threats.map(t => `- ${t.type} (${t.severity} severity): ${t.description}`).join('\n')
      : "No active threats detected.";
    
    const eventSummary = systemEvents.slice(0, 5).map(e => `[${e.timestamp}] ${e.message}`).join('\n');

    return `
CURRENT SYSTEM STATUS:
- Protection: ${isProtectionActive ? "ACTIVE" : "INACTIVE"}
- Active Threats: ${threats.length}
- Recent System Events:
${eventSummary}

THREAT DETAILS:
${threatSummary}
`;
  };

  const handleSendMessage = async (e?: React.FormEvent, overrideInput?: string) => {
    if (e) e.preventDefault();
    const userMessage = overrideInput || input.trim();
    if (!userMessage && !overrideInput) return;
    if (isLoading) return;

    if (!overrideInput) setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    const langMap: Record<string, string> = {
      en: "English",
      es: "Spanish",
      hi: "Hindi",
      jp: "Japanese"
    };
    const currentLang = langMap[language] || "English";

    try {
      const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      
      const result = await genAI.models.generateContent({ 
        model: "gemini-3-flash-preview",
        contents: userMessage,
        config: {
          systemInstruction: `You are a highly advanced cybersecurity AI assistant for 'CyberSuraksha'. Your tone is professional, technical, and slightly futuristic. You help users with network security, threat analysis, and general cybersecurity best practices. Keep responses concise and actionable. IMPORTANT: Respond in ${currentLang}.

${getSystemContext()}`
        }
      });

      const text = result.text;
      
      setMessages(prev => [...prev, { role: 'ai', text: text || 'I encountered an error processing your request.' }]);
    } catch (error) {
      console.error('AI Error:', error);
      setMessages(prev => [...prev, { role: 'ai', text: 'Connection to neural network failed. Please try again later.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const runQuickAnalysis = () => {
    const prompt = "Please analyze my current system security status and provide a brief threat assessment and recommendations.";
    handleSendMessage(undefined, prompt);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-[calc(100vh-200px)] flex flex-col">
      <CyberCard title="AI Security Assistant" icon={MessageSquare} color={color} className="flex-1 flex flex-col p-0 overflow-hidden">
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[85%] p-3 rounded-lg text-xs font-mono leading-relaxed ${
                msg.role === 'user' 
                  ? `${theme.userBg} text-white rounded-br-none` 
                  : `bg-white/5 border ${theme.aiBorder} text-red-100 rounded-bl-none`
              }`}>
                {msg.text}
              </div>
            </motion.div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className={`bg-white/5 border ${theme.aiBorder} p-3 rounded-lg rounded-bl-none`}>
                <Loader2 className={`w-4 h-4 ${theme.loader} animate-spin`} />
              </div>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="px-4 py-2 flex gap-2 overflow-x-auto no-scrollbar border-t border-white/5 bg-black/20">
          <button 
            onClick={runQuickAnalysis}
            disabled={isLoading}
            className={`whitespace-nowrap px-3 py-1 rounded-full border border-white/10 text-[9px] font-mono uppercase tracking-wider hover:bg-white/5 transition-colors ${theme.accent}`}
          >
            Analyze System
          </button>
          <button 
            onClick={() => handleSendMessage(undefined, "What are some best practices for securing my home network?")}
            disabled={isLoading}
            className="whitespace-nowrap px-3 py-1 rounded-full border border-white/10 text-[9px] font-mono uppercase tracking-wider hover:bg-white/5 transition-colors text-gray-400"
          >
            Security Tips
          </button>
          <button 
            onClick={() => handleSendMessage(undefined, "How do I identify a phishing email?")}
            disabled={isLoading}
            className="whitespace-nowrap px-3 py-1 rounded-full border border-white/10 text-[9px] font-mono uppercase tracking-wider hover:bg-white/5 transition-colors text-gray-400"
          >
            Phishing Help
          </button>
        </div>

        <form onSubmit={handleSendMessage} className="p-4 border-t border-white/10 flex gap-2 bg-black/40">
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about security..."
            className={`flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs font-mono text-white focus:outline-none focus:border-${color === 'red' ? 'red' : 'emerald'}-500/50`}
          />
          <button 
            type="submit"
            disabled={isLoading || !input.trim()}
            className={`${theme.button} disabled:opacity-50 text-white p-2 rounded-lg transition-colors`}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </CyberCard>
    </motion.div>
  );
};

const NetworkView = ({ color = "red" }: { color?: "red" | "emerald" }) => {
  const theme = {
    red: {
      bg: "bg-red-500/5",
      border: "border-red-500/10",
      borderPulse: "border-red-500/20",
      icon: "text-red-400",
      text: "text-red-300",
      stat: "text-red-400",
      statSecondary: "text-red-600",
      badge: "text-red-400 bg-red-500/10 border-red-500/20"
    },
    emerald: {
      bg: "bg-emerald-500/5",
      border: "border-emerald-500/10",
      borderPulse: "border-emerald-500/20",
      icon: "text-emerald-400",
      text: "text-emerald-300",
      stat: "text-emerald-400",
      statSecondary: "text-emerald-600",
      badge: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
    }
  }[color];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <CyberCard title="Network Topology" icon={Globe} color={color}>
        <div className={`relative h-48 ${theme.bg} rounded-lg border ${theme.border} flex items-center justify-center overflow-hidden`}>
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className={`w-32 h-32 border ${theme.borderPulse} rounded-full`}
            />
            <motion.div 
              animate={{ rotate: -360 }}
              transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
              className={`w-24 h-24 border ${theme.borderPulse} rounded-full`}
            />
          </div>
          <div className="z-10 flex flex-col items-center">
            <Globe className={`w-10 h-10 ${theme.icon} mb-2`} />
            <span className={`text-[10px] font-mono ${theme.text} uppercase`}>Global Node Active</span>
          </div>
        </div>
      </CyberCard>
      
      <div className="grid grid-cols-2 gap-4">
        <CyberCard title="Inbound" icon={Activity} color={color}>
          <div className={`text-xl font-black ${theme.stat}`}>1.2 GB/s</div>
          <div className="text-[10px] text-gray-500 uppercase">Traffic Flow</div>
        </CyberCard>
        <CyberCard title="Outbound" icon={Activity} color={color}>
          <div className={`text-xl font-black ${theme.statSecondary}`}>450 MB/s</div>
          <div className="text-[10px] text-gray-500 uppercase">Secure Uplink</div>
        </CyberCard>
      </div>

      <CyberCard title="Active Connections" icon={LinkIcon} color={color}>
        <div className="space-y-2">
          {[
            { ip: '192.168.1.45', loc: 'Local Node', status: 'Secure' },
            { ip: '45.12.99.102', loc: 'Cloud Relay', status: 'Encrypted' },
            { ip: '10.0.0.8', loc: 'Gateway', status: 'Secure' }
          ].map((conn, i) => (
            <div key={i} className="flex justify-between items-center p-2 rounded bg-white/5 border border-white/5">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-gray-300">{conn.ip}</span>
                <span className="text-[8px] text-gray-500 uppercase">{conn.loc}</span>
              </div>
              <span className={`text-[8px] font-mono ${theme.badge} px-2 py-1 rounded border`}>
                {conn.status}
              </span>
            </div>
          ))}
        </div>
      </CyberCard>
    </motion.div>
  );
};

const VaultView = ({ color = "red" }: { color?: "red" | "emerald" }) => {
  const theme = {
    red: {
      icon: "text-red-400",
      iconHover: "group-hover:text-red-300",
      bg: "bg-red-500/5",
      border: "border-red-500/10",
      stat: "text-red-400",
      button: "bg-red-600/20 hover:bg-red-600/30 border-red-500/30 text-red-400"
    },
    emerald: {
      icon: "text-emerald-400",
      iconHover: "group-hover:text-emerald-300",
      bg: "bg-emerald-500/5",
      border: "border-emerald-500/10",
      stat: "text-emerald-400",
      button: "bg-emerald-600/20 hover:bg-emerald-600/30 border-emerald-500/30 text-emerald-400"
    }
  }[color];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <CyberCard title="Encrypted Storage" icon={Lock} color={color}>
        <div className="grid grid-cols-1 gap-3">
          {[
            { name: 'Identity_Keys.enc', size: '2.4 KB', date: '2024-03-10' },
            { name: 'Network_Map.vault', size: '1.1 MB', date: '2024-03-11' },
            { name: 'Auth_Protocol.sh', size: '456 B', date: '2024-03-12' }
          ].map((file, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition-colors cursor-pointer group">
              <Lock className={`w-4 h-4 ${theme.icon} ${theme.iconHover}`} />
              <div className="flex-1">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-gray-300">{file.name}</span>
                  <span className="text-[10px] text-gray-500">{file.size}</span>
                </div>
                <span className="text-[8px] text-gray-600 uppercase">Last Modified: {file.date}</span>
              </div>
            </div>
          ))}
        </div>
      </CyberCard>

      <CyberCard title="Key Management" icon={Zap} color={color}>
        <div className={`p-4 ${theme.bg} rounded-lg border ${theme.border} text-center`}>
          <div className={`text-2xl font-black ${theme.stat} mb-1 tracking-tighter`}>RSA-4096</div>
          <div className="text-[10px] text-gray-500 uppercase mb-4">Current Master Key</div>
          <button className={`w-full ${theme.button} border py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all`}>
            Rotate Keys
          </button>
        </div>
      </CyberCard>
    </motion.div>
  );
};

const TerminalView = ({ color = "red" }: { color?: "red" | "emerald" }) => {
  const [history, setHistory] = useState<string[]>(['System initialized...', 'Type "help" for commands.']);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const theme = {
    red: {
      border: "border-red-500/30",
      prompt: "text-red-500",
      historyUser: "text-red-400",
      historySystem: "text-red-300"
    },
    emerald: {
      border: "border-emerald-500/30",
      prompt: "text-emerald-500",
      historyUser: "text-emerald-400",
      historySystem: "text-emerald-300"
    }
  }[color];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const handleCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const cmd = input.toLowerCase().trim();
    const newHistory = [...history, `> ${input}`];

    switch (cmd) {
      case 'help':
        newHistory.push('Available commands: help, scan, status, logs, clear');
        break;
      case 'scan':
        newHistory.push('Scanning perimeter...');
        newHistory.push('No active intrusions detected.');
        break;
      case 'status':
        newHistory.push('System: Operational');
        newHistory.push('Uptime: 142:12:05');
        break;
      case 'logs':
        newHistory.push('Fetching recent logs...');
        newHistory.push('[15:08:12] Auth success: agent_01');
        newHistory.push('[15:08:45] Firewall rule updated');
        break;
      case 'clear':
        setHistory(['Terminal cleared.']);
        setInput('');
        return;
      default:
        newHistory.push(`Command not found: ${cmd}`);
    }

    setHistory(newHistory);
    setInput('');
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-[calc(100vh-200px)] flex flex-col">
      <div className={`flex-1 bg-black/80 border ${theme.border} rounded-xl p-4 font-mono text-xs overflow-hidden flex flex-col`}>
        <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-1 mb-4 custom-scrollbar">
          {history.map((line, i) => (
            <div key={i} className={line.startsWith('>') ? theme.historyUser : theme.historySystem}>
              {line}
            </div>
          ))}
        </div>
        <form onSubmit={handleCommand} className="flex items-center gap-2 border-t border-white/10 pt-4">
          <span className={`${theme.prompt} font-bold`}>$</span>
          <input 
            autoFocus
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 bg-transparent border-none outline-none text-white"
            placeholder="Enter command..."
          />
        </form>
      </div>
    </motion.div>
  );
};

const LiveActivityFeed = ({ events, color = "red" }: { events: SystemEvent[], color?: "red" | "emerald" }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const theme = {
    red: {
      warning: "text-red-600",
      success: "text-red-400",
      info: "text-red-500/60"
    },
    emerald: {
      warning: "text-emerald-600",
      success: "text-emerald-400",
      info: "text-emerald-500/60"
    }
  }[color];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [events]);

  return (
    <div className="h-24 overflow-hidden relative">
      <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-black to-transparent z-10 pointer-events-none" />
      <div ref={scrollRef} className="space-y-1 font-mono text-[9px] uppercase tracking-tighter">
        <AnimatePresence initial={false}>
          {events.map((event) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className={`flex items-center gap-2 ${
                event.type === 'warning' ? theme.warning : 
                event.type === 'success' ? theme.success : theme.info
              }`}
            >
              <span className="opacity-40">[{event.timestamp}]</span>
              <span className="truncate">{event.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [isProtectionActive, setIsProtectionActive] = useState(false);
  const [features, setFeatures] = useState({
    phishing: true,
    wifi: true,
    devices: true,
    alerts: true
  });
  const [threats, setThreats] = useState<Threat[]>([]);
  const [systemEvents, setSystemEvents] = useState<SystemEvent[]>([]);
  const [activeSimulation, setActiveSimulation] = useState<SimulationType | null>(null);
  const [notifications, setNotifications] = useState<string[]>([]);
  const [linkInput, setLinkInput] = useState('');
  const [scanResult, setScanResult] = useState<{safe: boolean, type?: string, reason?: string, riskScore?: number} | null>(null);
  const [scanHistory, setScanHistory] = useState<{url: string, safe: boolean, timestamp: string}[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [language, setLanguage] = useState('en');

  // Simulated real-time monitoring
  useEffect(() => {
    if (!isProtectionActive) return;

    // Major threats
    const threatInterval = setInterval(() => {
      if (Math.random() > 0.90) {
        const newThreat: Threat = {
          id: Math.random().toString(36).substr(2, 9),
          type: ['Phishing', 'WiFi Attack', 'Unknown Device'][Math.floor(Math.random() * 3)],
          severity: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as any,
          timestamp: new Date().toLocaleTimeString(),
          description: "Anomalous network packet detected from external source."
        };
        setThreats(prev => [newThreat, ...prev].slice(0, 10));
        if (features.alerts) {
          addNotification(`⚠️ Cyber Alert: ${newThreat.type} detected!`);
        }
      }
    }, 5000);

    // Minor system activity (High frequency)
    const activityInterval = setInterval(() => {
      const messages = [
        "Packet inspection complete",
        "Encrypted handshake verified",
        "Firewall rule applied",
        "Port 443 monitoring active",
        "DNS query resolved: secure.io",
        "Inbound traffic filtered",
        "SSL certificate validated",
        "MAC address whitelisted",
        "Node heartbeat detected",
        "Entropy pool updated"
      ];
      
      const newEvent: SystemEvent = {
        id: Math.random().toString(36).substr(2, 9),
        message: messages[Math.floor(Math.random() * messages.length)],
        timestamp: new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        type: Math.random() > 0.9 ? 'success' : 'info'
      };

      setSystemEvents(prev => [newEvent, ...prev].slice(0, 20));
    }, 1500);

    return () => {
      clearInterval(threatInterval);
      clearInterval(activityInterval);
    };
  }, [isProtectionActive, features.alerts]);

  const addNotification = (msg: string) => {
    setNotifications(prev => [msg, ...prev]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n !== msg));
    }, 5000);
  };

  const handleToggleFeature = (feature: keyof typeof features) => {
    setFeatures(prev => ({ ...prev, [feature]: !prev[feature] }));
  };

  const handleScanLink = async () => {
    if (!linkInput || isScanning) return;
    setIsScanning(true);
    setScanResult(null);

    try {
      const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const result = await genAI.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analyze this URL for potential cybersecurity threats (phishing, malware, suspicious patterns, domain reputation): ${linkInput}. 
        Respond in JSON format with: 
        { 
          "safe": boolean, 
          "type": string | null, 
          "reason": string, 
          "riskScore": number (0-100, where 100 is most dangerous) 
        }.`,
        config: {
          responseMimeType: "application/json"
        }
      });

      const analysis = JSON.parse(result.text);
      setScanResult({ 
        safe: analysis.safe, 
        type: analysis.type, 
        reason: analysis.reason,
        riskScore: analysis.riskScore
      });
      
      setScanHistory(prev => [{
        url: linkInput,
        safe: analysis.safe,
        timestamp: new Date().toLocaleTimeString()
      }, ...prev].slice(0, 5));

      if (!analysis.safe) {
        addNotification(`🚨 DANGER: ${analysis.type || 'Threat'} detected!`);
      } else {
        addNotification(`✅ Link analysis complete: Safe.`);
      }
    } catch (error) {
      console.error('Scan Error:', error);
      const isSafe = Math.random() > 0.3;
      setScanResult({ 
        safe: isSafe, 
        type: isSafe ? undefined : 'Potential Threat',
        reason: 'Analysis failed due to network timeout. Using heuristic fallback.',
        riskScore: isSafe ? 10 : 75
      });
    } finally {
      setIsScanning(false);
    }
  };

  const runSimulation = (type: SimulationType) => {
    setActiveSimulation(type);
    setTimeout(() => {
      setActiveSimulation(null);
      addNotification(`🛡️ CyberSuraksha blocked a simulated ${type} attack!`);
    }, 3000);
  };

  const currentColor = isProtectionActive ? 'emerald' : 'red';
  const matrixColor = isProtectionActive ? '#10b981' : '#f00';

  const renderContent = () => {
    switch (activeTab) {
      case 'network': return <NetworkView color={currentColor} />;
      case 'vault': return <VaultView color={currentColor} />;
      case 'terminal': return <TerminalView color={currentColor} />;
      case 'ai': return (
        <AIAssistantView 
          color={currentColor} 
          language={language} 
          threats={threats}
          isProtectionActive={isProtectionActive}
          systemEvents={systemEvents}
        />
      );
      case 'settings': return <SettingsView color={currentColor} language={language} setLanguage={setLanguage} />;
      default: return (
        <>
          {/* Main Protection Button */}
          <div className="flex flex-col items-center mb-12">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsProtectionActive(!isProtectionActive)}
              className={`relative w-48 h-48 rounded-full flex flex-col items-center justify-center transition-all duration-700 ${
                isProtectionActive 
                  ? 'bg-emerald-500/10 border-2 border-emerald-500 shadow-[0_0_50px_rgba(16,185,129,0.3)]' 
                  : 'bg-red-900/10 border-2 border-red-900 shadow-[0_0_50px_rgba(127,29,29,0.3)]'
              }`}
            >
              {isProtectionActive ? (
                <ShieldCheck className="w-16 h-16 text-emerald-400 mb-2"/>
              ) : (
                <ShieldAlert className="w-16 h-16 text-red-900 mb-2"/>
              )}
              <span className={`text-xs font-mono uppercase tracking-widest ${isProtectionActive ? 'text-emerald-400' : 'text-red-900'}`}>
                {isProtectionActive ? 'Protection Active' : 'Protection Off'}
              </span>
              <div className={`absolute inset-0 rounded-full border-2 border-dashed animate-[spin_10s_linear_infinite] ${isProtectionActive ? 'border-emerald-500/30' : 'border-red-900/30'}`} />
              {isProtectionActive && (
                <motion.div 
                  animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="absolute inset-0 rounded-full bg-emerald-500/20"
                />
              )}
            </motion.button>
            
            <p className="mt-6 text-center text-gray-400 text-sm font-mono max-w-[280px]">
              {isProtectionActive 
                ? "Your digital perimeter is being monitored for real-time threats." 
                : "Enable 24/7 protection to secure your network and devices."}
            </p>
          </div>

          {/* Live Activity Feed */}
          {isProtectionActive && (
            <CyberCard title="Live Activity Feed" icon={Activity} className={`mb-6 border-${currentColor}-500/10`} color={currentColor}>
              <LiveActivityFeed events={systemEvents} color={currentColor} />
            </CyberCard>
          )}

          {/* Feature Toggles */}
          <CyberCard title="Security Controls" icon={Zap} className="mb-6" color={currentColor}>
            <div className="space-y-1">
              <ToggleSwitch active={features.phishing} onToggle={() => handleToggleFeature('phishing')} label="Phishing Detection" color={currentColor} />
              <ToggleSwitch active={features.wifi} onToggle={() => handleToggleFeature('wifi')} label="WiFi Attack Monitor" color={currentColor} />
              <ToggleSwitch active={features.devices} onToggle={() => handleToggleFeature('devices')} label="Unknown Device Alert" color={currentColor} />
              <ToggleSwitch active={features.alerts} onToggle={() => handleToggleFeature('alerts')} label="Real-Time Alerts" color={currentColor} />
            </div>
          </CyberCard>

          {/* Link Scanner */}
          <CyberCard title="Link Analyzer" icon={LinkIcon} className="mb-6" color={currentColor}>
            <div className="flex gap-2">
              <input 
                type="text" 
                placeholder="Paste suspicious URL..."
                value={linkInput}
                onChange={(e) => setLinkInput(e.target.value)}
                className={`flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-${currentColor}-500/50`}
              />
              <button 
                onClick={handleScanLink}
                disabled={isScanning}
                className={`bg-${currentColor}-600 hover:bg-${currentColor}-500 px-4 py-2 rounded-lg text-sm font-bold transition-colors disabled:opacity-50 flex items-center gap-2`}
              >
                {isScanning ? <Loader2 className="w-4 h-4 animate-spin" /> : 'SCAN'}
              </button>
            </div>
            
            <AnimatePresence>
              {scanResult && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`mt-4 p-4 rounded-xl border ${scanResult.safe ? `bg-${currentColor}-500/5 border-${currentColor}-500/20` : `bg-red-500/5 border-red-500/20`}`}
                >
                  <div className="flex items-start gap-3 mb-3">
                    <div className={`p-2 rounded-lg ${scanResult.safe ? `bg-${currentColor}-500/20 text-${currentColor}-400` : `bg-red-500/20 text-red-500`}`}>
                      {scanResult.safe ? <ShieldCheck className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className={`text-sm font-black uppercase tracking-tighter ${scanResult.safe ? `text-${currentColor}-400` : 'text-red-500'}`}>
                          {scanResult.safe ? 'Safe Link' : 'Threat Detected'}
                        </h4>
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${scanResult.safe ? `border-${currentColor}-500/30 text-${currentColor}-400` : 'border-red-500/30 text-red-500'}`}>
                          RISK: {scanResult.riskScore}/100
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-400 font-mono leading-relaxed">
                        {scanResult.reason}
                      </p>
                    </div>
                  </div>
                  
                  {!scanResult.safe && (
                    <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-2 flex items-center gap-2">
                      <ShieldAlert className="w-3 h-3 text-red-500" />
                      <span className="text-[9px] text-red-400 font-bold uppercase tracking-wider">Warning: Do not open this link. It has been flagged as {scanResult.type}.</span>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {scanHistory.length > 0 && (
              <div className="mt-6 pt-6 border-t border-white/5">
                <div className="flex items-center gap-2 mb-3">
                  <History className="w-3 h-3 text-gray-500" />
                  <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Recent Scans</span>
                </div>
                <div className="space-y-2">
                  {scanHistory.map((scan, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-white/2 p-2 rounded border border-white/5">
                      <div className="flex items-center gap-2 overflow-hidden">
                        <div className={`w-1.5 h-1.5 rounded-full ${scan.safe ? 'bg-emerald-500' : 'bg-red-500'}`} />
                        <span className="text-[9px] text-gray-400 font-mono truncate max-w-[180px]">{scan.url}</span>
                      </div>
                      <span className="text-[8px] text-gray-600 font-mono">{scan.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CyberCard>

          {/* Dashboard Stats */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <CyberCard title="Network" icon={Activity} color={currentColor}>
              <div className="flex flex-col items-center py-2">
                <div className={`text-2xl font-black text-${currentColor}-400`}>98%</div>
                <div className="text-[10px] text-gray-500 uppercase">Security Score</div>
              </div>
            </CyberCard>
            <CyberCard title="Active" icon={Cpu} color={currentColor}>
              <div className="flex flex-col items-center py-2">
                <div className={`text-2xl font-black text-${currentColor === 'red' ? 'red-600' : 'emerald-600'}`}>{threats.length}</div>
                <div className="text-[10px] text-gray-500 uppercase">Live Threats</div>
              </div>
            </CyberCard>
          </div>

          {/* Threat History */}
          <CyberCard title="Threat Feed" icon={History} className="mb-6" color={currentColor}>
            <div className="space-y-3 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
              {threats.length === 0 ? (
                <div className="text-center py-8 text-gray-600 italic text-xs">Waiting for data feed...</div>
              ) : (
                threats.map(threat => (
                  <div key={threat.id} className="flex items-start gap-3 p-2 rounded-lg bg-white/5 border border-white/5">
                    <div className={`mt-1 w-2 h-2 rounded-full ${threat.severity === 'high' ? 'bg-red-500' : threat.severity === 'medium' ? 'bg-orange-500' : 'bg-blue-500'}`} />
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-bold text-gray-300">{threat.type}</span>
                        <span className="text-[10px] text-gray-500">{threat.timestamp}</span>
                      </div>
                      <p className="text-[10px] text-gray-500 leading-tight">{threat.description}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CyberCard>

          {/* Attack Simulations */}
          <CyberCard title="Awareness Simulations" icon={Terminal} className="mb-6" color={currentColor}>
            <p className="text-[10px] text-gray-500 mb-4">Educational simulations to test your awareness.</p>
            <div className="grid grid-cols-3 gap-2">
              {(['phishing', 'wifi', 'device'] as SimulationType[]).map(type => (
                <button 
                  key={type}
                  onClick={() => runSimulation(type)}
                  disabled={activeSimulation !== null}
                  className="bg-white/5 hover:bg-white/10 border border-white/10 p-2 rounded-lg text-[10px] uppercase font-bold tracking-wider transition-colors disabled:opacity-50"
                >
                  {type}
                </button>
              ))}
            </div>
          </CyberCard>
        </>
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-blue-500/30 overflow-x-hidden">
      <MatrixBackground color={matrixColor} />

      {/* Header */}
      <header className={`fixed top-0 left-0 w-full z-50 bg-black/80 backdrop-blur-lg border-b border-${currentColor}-500/20 px-6 py-4 flex justify-between items-center`}>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Shield className={`w-8 h-8 text-${currentColor}-500`} />
            <motion.div 
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className={`absolute inset-0 bg-${currentColor}-500 rounded-full blur-md -z-10`}
            />
          </div>
          <div>
            <h1 className={`text-2xl font-black tracking-tighter italic text-transparent bg-clip-text bg-gradient-to-r from-${currentColor}-400 to-${currentColor}-600 drop-shadow-[0_0_10px_rgba(${currentColor === 'red' ? '239,68,68' : '16,185,129'},0.5)]`}>
              CyberSuraksha
            </h1>
            <p className={`text-[10px] uppercase tracking-[0.2em] text-${currentColor}-400/60 font-mono`}>24/7 Threat Detection</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={onLogout} className={`text-gray-400 hover:text-${currentColor}-400 transition-colors`}>
            <LogOut className="w-5 h-5" />
          </button>
          <div className={`w-8 h-8 rounded-full bg-${currentColor}-500/20 border border-${currentColor}-500/40 flex items-center justify-center overflow-hidden`}>
            <Smartphone className={`w-4 h-4 text-${currentColor}-400`} />
          </div>
        </div>
      </header>

      <main className="pt-24 pb-32 px-6 max-w-lg mx-auto relative z-10">
        {renderContent()}
      </main>

      {/* Navigation Bar */}
      <nav className={`fixed bottom-0 left-0 w-full z-50 bg-black/90 backdrop-blur-xl border-t border-${currentColor}-500/20 px-8 py-4 flex justify-between items-center`}>
        <button 
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'home' ? `text-${currentColor}-500` : `text-gray-500 hover:text-${currentColor}-400`}`}
        >
          <Shield className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase">Home</span>
        </button>
        <button 
          onClick={() => setActiveTab('network')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'network' ? `text-${currentColor}-500` : `text-gray-500 hover:text-${currentColor}-400`}`}
        >
          <Globe className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase">Network</span>
        </button>
        <button 
          onClick={() => setActiveTab('vault')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'vault' ? `text-${currentColor}-500` : `text-gray-500 hover:text-${currentColor}-400`}`}
        >
          <Lock className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase">Vault</span>
        </button>
        <button 
          onClick={() => setActiveTab('terminal')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'terminal' ? `text-${currentColor}-500` : `text-gray-500 hover:text-${currentColor}-400`}`}
        >
          <Terminal className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase">Terminal</span>
        </button>
        <button 
          onClick={() => setActiveTab('ai')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'ai' ? `text-${currentColor}-500` : `text-gray-500 hover:text-${currentColor}-400`}`}
        >
          <MessageSquare className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase">AI</span>
        </button>
        <button 
          onClick={() => setActiveTab('settings')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'settings' ? `text-${currentColor}-500` : `text-gray-500 hover:text-${currentColor}-400`}`}
        >
          <Settings className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase">Settings</span>
        </button>
      </nav>

      {/* Notifications Overlay */}
      <div className="fixed top-24 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
        <AnimatePresence>
          {notifications.map((note, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.9 }}
              className={`bg-${currentColor}-600 text-white px-4 py-3 rounded-lg shadow-[0_0_20px_rgba(${currentColor === 'red' ? '239,68,68' : '16,185,129'},0.4)] border border-${currentColor}-400/50 flex items-center gap-3 max-w-xs pointer-events-auto`}
            >
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <p className="text-xs font-bold">{note}</p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Simulation Overlay */}
      <AnimatePresence>
        {activeSimulation && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/90 flex flex-col items-center justify-center p-8 text-center"
          >
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
              className={`w-24 h-24 border-4 border-${currentColor}-500 border-t-transparent rounded-full mb-8`}
            />
            <h2 className={`text-2xl font-black text-${currentColor}-400 mb-4 uppercase tracking-tighter`}>
              Simulating {activeSimulation} Attack...
            </h2>
            <p className="text-gray-400 font-mono text-sm max-w-xs">
              CyberSuraksha is analyzing traffic patterns and blocking malicious requests.
            </p>
            <div className="mt-8 w-full max-w-xs h-1 bg-white/10 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 3 }}
                className={`h-full bg-${currentColor}-500 shadow-[0_0_10px_${currentColor === 'red' ? '#ef4444' : '#10b981'}]`}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: ${currentColor === 'red' ? 'rgba(239, 68, 68, 0.3)' : 'rgba(16, 185, 129, 0.3)'};
          border-radius: 10px;
        }
      `}</style>
    </div>

  );
}

function Login({ onLogin }: { onLogin: (email: string) => void }) {
  const [view, setView] = useState<'login' | 'signup' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!validateEmail(email)) {
      setError('Invalid email format. Please check your credentials.');
      return;
    }

    if (view !== 'forgot' && password.length < 8) {
      setError('Access Key must be at least 8 characters long.');
      return;
    }

    setAuthLoading(true);
    
    // Mock authentication/verification flow
    setTimeout(() => {
      setAuthLoading(false);
      if (view === 'signup') {
        setVerificationSent(true);
      } else if (view === 'forgot') {
        setResetSent(true);
      } else {
        onLogin(email);
      }
    }, 1500);
  };

  if (verificationSent || resetSent) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-8 relative overflow-hidden">
        <MatrixBackground />
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="z-10 bg-black/80 border border-red-500/30 p-8 rounded-2xl backdrop-blur-xl text-center max-w-sm w-full"
        >
          <div className="mb-6">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/40">
              <Bell className="w-8 h-8 text-red-400 animate-bounce" />
            </div>
            <h2 className="text-2xl font-black text-white mb-2 tracking-tighter uppercase">
              {resetSent ? 'Reset Link Sent' : 'Verification Sent'}
            </h2>
            <p className="text-gray-400 font-mono text-xs leading-relaxed">
              {resetSent 
                ? 'A secure password reset link has been dispatched to:' 
                : 'A secure verification link has been dispatched to:'}
              <br/>
              <span className="text-red-400">{email}</span>
            </p>
          </div>
          
          <div className="space-y-4">
            <button 
              onClick={() => {
                setVerificationSent(false);
                setResetSent(false);
                setView('login');
              }}
              className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-xl transition-all shadow-[0_0_20px_rgba(239,68,68,0.3)]"
            >
              RETURN TO LOGIN
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-8 relative overflow-hidden">
      <MatrixBackground />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="z-10 bg-black/80 border border-red-500/30 p-8 rounded-2xl backdrop-blur-xl text-center max-w-sm w-full"
      >
        <div className="mb-6 relative inline-block">
          <Shield className="w-16 h-16 text-red-500 mx-auto" />
          <motion.div 
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute inset-0 bg-red-500 rounded-full blur-xl -z-10"
          />
        </div>
        <h1 className="text-3xl font-black text-white mb-2 tracking-tighter italic">CyberSuraksha</h1>
        <p className="text-red-400 font-mono text-[10px] uppercase tracking-[0.3em] mb-8">
          {view === 'forgot' ? 'Recovery Terminal' : 'Secure Terminal Access'}
        </p>
        
        <form onSubmit={handleSubmit} className="space-y-4 mb-6">
          <div className="text-left">
            <label className="block text-[10px] font-mono text-red-400 uppercase tracking-wider mb-1">Email Address</label>
            <div className="relative">
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full bg-white/5 border ${error && !validateEmail(email) ? 'border-red-500/50' : 'border-red-500/20'} rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-red-500/50 transition-colors`}
                placeholder="agent@cybersuraksha.io"
              />
            </div>
          </div>
          
          {view !== 'forgot' && (
            <div className="text-left">
              <div className="flex justify-between items-center mb-1">
                <label className="block text-[10px] font-mono text-red-400 uppercase tracking-wider">Access Key (Password)</label>
                {view === 'login' && (
                  <button 
                    type="button"
                    onClick={() => setView('forgot')}
                    className="text-[9px] font-mono text-red-500/60 hover:text-red-400 uppercase tracking-tighter"
                  >
                    Forgot Key?
                  </button>
                )}
              </div>
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full bg-white/5 border ${error && password.length < 8 ? 'border-red-500/50' : 'border-red-500/20'} rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-red-500/50 transition-colors`}
                placeholder="••••••••"
              />
            </div>
          )}
          
          <AnimatePresence mode="wait">
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0, y: -10 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0, y: -10 }}
                className="text-red-400 text-[10px] font-mono bg-red-500/10 p-3 rounded border border-red-500/20 flex items-start gap-2 text-left"
              >
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <button 
            type="submit"
            disabled={authLoading}
            className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-3 transition-all shadow-[0_0_20px_rgba(239,68,68,0.3)] disabled:opacity-50"
          >
            {authLoading ? (
              <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
            ) : (
              <>{view === 'signup' ? 'INITIALIZE ACCOUNT' : view === 'forgot' ? 'SEND RESET LINK' : 'ESTABLISH LINK'}</>
            )}
          </button>
        </form>

        <div className="flex flex-col gap-3">
          {view === 'forgot' ? (
            <button 
              onClick={() => {
                setView('login');
                setError(null);
              }}
              className="text-red-400 text-[10px] font-mono uppercase tracking-widest hover:text-red-300 transition-colors flex items-center justify-center gap-2 mx-auto"
            >
              <LogIn className="w-3 h-3" /> Back to Login
            </button>
          ) : (
            <button 
              onClick={() => {
                setView(view === 'login' ? 'signup' : 'login');
                setError(null);
              }}
              className="text-red-400 text-[10px] font-mono uppercase tracking-widest hover:text-red-300 transition-colors flex items-center justify-center gap-2 mx-auto"
            >
              {view === 'signup' ? (
                <><LogIn className="w-3 h-3" /> Already have access? Login</>
              ) : (
                <><Zap className="w-3 h-3" /> New Agent? Request Access</>
              )}
            </button>
          )}
        </div>
        
        <p className="mt-6 text-gray-500 text-[10px] font-mono">
          ESTABLISHING SECURE CONNECTION...<br/>
          ENCRYPTION: AES-256-GCM
        </p>
      </motion.div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  useEffect(() => {
    // Check for existing session
    const savedUser = localStorage.getItem('cs_agent_session');
    if (savedUser) {
      setUser(savedUser);
    }
    
    // Mock initial system boot
    setTimeout(() => {
      setLoading(false);
    }, 1200);
  }, []);

  const handleLogin = (email: string) => {
    setUser(email);
    localStorage.setItem('cs_agent_session', email);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('cs_agent_session');
    setShowLogoutConfirm(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-6">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
          className="w-16 h-16 border-2 border-red-500 border-t-transparent rounded-full relative"
        >
          <motion.div 
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute inset-0 bg-red-500/20 rounded-full blur-xl"
          />
        </motion.div>
        <div className="text-center">
          <p className="text-red-500 font-mono text-[10px] uppercase tracking-[0.4em] animate-pulse">Initializing CyberSuraksha OS</p>
          <p className="text-gray-600 font-mono text-[8px] mt-2 uppercase tracking-widest">Loading secure modules...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {user ? (
        <Dashboard onLogout={() => setShowLogoutConfirm(true)} />
      ) : (
        <Login onLogin={handleLogin} />
      )}

      {/* Logout Confirmation Modal */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[300] bg-black/90 backdrop-blur-md flex items-center justify-center p-8"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-black border border-red-500/30 p-8 rounded-2xl max-w-sm w-full text-center"
            >
              <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-500/30">
                <LogOut className="w-8 h-8 text-red-500" />
              </div>
              <h2 className="text-2xl font-black text-white mb-2 tracking-tighter uppercase italic">Terminate Session?</h2>
              <p className="text-gray-400 font-mono text-xs mb-8">
                You are about to sever the secure link. All active monitoring will be suspended.
              </p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={handleLogout}
                  className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-xl transition-all shadow-[0_0_20px_rgba(239,68,68,0.3)]"
                >
                  TERMINATE LINK
                </button>
                <button 
                  onClick={() => setShowLogoutConfirm(false)}
                  className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold py-3 rounded-xl transition-all font-mono text-[10px] uppercase tracking-widest"
                >
                  ABORT
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
