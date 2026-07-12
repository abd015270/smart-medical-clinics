import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { aiAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { Send, Activity, AlertTriangle, Stethoscope, MapPin, Bot, User, Loader, Zap } from 'lucide-react';

const urgencyConfig = {
  Emergency: { color: 'text-red-700 bg-red-50 border-red-200', dot: 'bg-red-500', icon: '🚨' },
  Urgent: { color: 'text-orange-700 bg-orange-50 border-orange-200', dot: 'bg-orange-500', icon: '⚡' },
  Soon: { color: 'text-yellow-700 bg-yellow-50 border-yellow-200', dot: 'bg-yellow-500', icon: '⏰' },
  Routine: { color: 'text-green-700 bg-green-50 border-green-200', dot: 'bg-green-500', icon: '✅' },
};

const AIAssistantPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('symptom'); // 'symptom' | 'chat'
  const [symptoms, setSymptoms] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);

  // Chat state
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: "Hello! I'm your AI medical assistant. I can help you understand your symptoms, find the right specialist, or answer general health questions. How can I help you today?",
  }]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const analyzeSymptoms = async () => {
    if (!symptoms.trim()) { toast.error('Please describe your symptoms'); return; }
    if (!user) { toast.error('Please login to use AI analysis'); return; }
    setAnalyzing(true);
    setResult(null);
    try {
      const { data } = await aiAPI.analyzeSymptoms({ symptoms, patientAge: age, patientGender: gender });
      setResult(data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed. Please try again.');
    } finally { setAnalyzing(false); }
  };

  const sendChatMessage = async () => {
    if (!chatInput.trim() || chatLoading) return;
    if (!user) { toast.error('Please login to use AI chat'); return; }

    const userMsg = { role: 'user', content: chatInput };
    setMessages((prev) => [...prev, userMsg]);
    setChatInput('');
    setChatLoading(true);

    try {
      const history = messages.map((m) => ({ role: m.role, content: m.content }));
      const { data } = await aiAPI.chat({ message: chatInput, conversationHistory: history });
      setMessages((prev) => [...prev, { role: 'assistant', content: data.data.reply }]);
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }]);
    } finally { setChatLoading(false); }
  };

  const urgency = result ? urgencyConfig[result.urgencyLevel] || urgencyConfig.Routine : null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Activity className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900">AI Medical Assistant</h1>
        <p className="text-gray-500 mt-2 max-w-xl mx-auto">
          Get AI-powered symptom analysis, specialty recommendations, and health guidance
        </p>
        {!user && (
          <div className="mt-4 inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 px-4 py-2 rounded-xl text-sm">
            <AlertTriangle size={14} />
            <Link to="/login" className="font-medium hover:underline">Login</Link> to use AI features
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-2xl mb-6">
        <button onClick={() => setActiveTab('symptom')}
          className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'symptom' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          <span className="flex items-center justify-center gap-2"><Stethoscope size={16} /> Symptom Analysis</span>
        </button>
        <button onClick={() => setActiveTab('chat')}
          className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'chat' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          <span className="flex items-center justify-center gap-2"><Bot size={16} /> AI Chat</span>
        </button>
      </div>

      {/* Symptom Analysis Tab */}
      {activeTab === 'symptom' && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Zap size={18} className="text-purple-600" /> Describe Your Symptoms
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Symptoms *</label>
                <textarea value={symptoms} onChange={(e) => setSymptoms(e.target.value)} rows={4}
                  placeholder="Describe what you're experiencing in detail. For example: 'I have chest pain when breathing, shortness of breath, and I've been feeling dizzy for the past 2 days...'"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Age (optional)</label>
                  <input type="number" value={age} onChange={(e) => setAge(e.target.value)} min="1" max="120"
                    placeholder="Your age"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Gender (optional)</label>
                  <select value={gender} onChange={(e) => setGender(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
                    <option value="">Select</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>
              </div>
              <button onClick={analyzeSymptoms} disabled={analyzing || !user}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 disabled:opacity-60 text-white py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2">
                {analyzing ? <><Loader size={16} className="animate-spin" /> Analyzing symptoms...</>
                  : <><Activity size={16} /> Analyze with AI</>}
              </button>
            </div>
          </div>

          {/* Result */}
          {result && (
            <div className="animate-slide-up space-y-4">
              {/* Urgency Banner */}
              <div className={`border-2 rounded-2xl p-5 ${urgency?.color}`}>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{urgency?.icon}</span>
                  <div>
                    <p className="font-bold text-lg">
                      {result.urgencyLevel === 'Emergency' ? '⚠️ Seek Emergency Care Immediately' : `Urgency Level: ${result.urgencyLevel}`}
                    </p>
                    <p className="text-sm opacity-80 mt-0.5">{result.explanation}</p>
                  </div>
                </div>
              </div>

              {/* Recommendation */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h3 className="font-bold text-gray-900 mb-4">Recommendation</h3>
                <div className="flex items-center gap-3 p-4 bg-primary-50 rounded-xl mb-4">
                  <Stethoscope className="text-primary-600 flex-shrink-0" size={20} />
                  <div>
                    <p className="text-xs text-gray-500">Recommended Specialty</p>
                    <p className="font-bold text-primary-700 text-lg">{result.recommendedSpecialty}</p>
                  </div>
                </div>

                {result.warningSigns?.length > 0 && (
                  <div className="mb-4">
                    <p className="font-semibold text-red-700 text-sm mb-2 flex items-center gap-1.5">
                      <AlertTriangle size={14} /> Warning Signs to Watch For
                    </p>
                    <ul className="space-y-1">
                      {result.warningSigns.map((s, i) => (
                        <li key={i} className="text-sm text-red-600 flex items-start gap-2">
                          <span className="mt-1.5 w-1.5 h-1.5 bg-red-400 rounded-full flex-shrink-0" />{s}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.selfCareTips?.length > 0 && (
                  <div>
                    <p className="font-semibold text-green-700 text-sm mb-2">Self-Care Tips</p>
                    <ul className="space-y-1">
                      {result.selfCareTips.map((t, i) => (
                        <li key={i} className="text-sm text-green-600 flex items-start gap-2">
                          <span className="mt-1.5 w-1.5 h-1.5 bg-green-400 rounded-full flex-shrink-0" />{t}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Recommended Clinics */}
              {result.recommendedClinics?.length > 0 && (
                <div className="bg-white rounded-2xl border border-gray-100 p-6">
                  <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <MapPin size={18} className="text-primary-600" /> Recommended Clinics
                  </h3>
                  <div className="space-y-3">
                    {result.recommendedClinics.map((clinic) => (
                      <Link key={clinic._id} to={`/clinics/${clinic._id}`}
                        className="flex items-center justify-between p-4 bg-gray-50 hover:bg-primary-50 rounded-xl transition-colors group">
                        <div>
                          <p className="font-semibold text-gray-900 group-hover:text-primary-700 text-sm">{clinic.name}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{clinic.location?.address}</p>
                        </div>
                        <span className="text-primary-600 text-sm font-medium">Book →</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-xs text-gray-400 text-center p-4 bg-gray-50 rounded-xl">
                ⚠️ This AI analysis is for informational purposes only and does not replace professional medical diagnosis. Always consult a qualified healthcare provider.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Chat Tab */}
      {activeTab === 'chat' && (
        <div className="bg-white rounded-2xl border border-gray-100 flex flex-col" style={{ height: '520px' }}>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-primary-600' : 'bg-gradient-to-br from-purple-500 to-blue-600'}`}>
                  {msg.role === 'user' ? <User size={16} className="text-white" /> : <Bot size={16} className="text-white" />}
                </div>
                <div className={`max-w-xs sm:max-w-md px-4 py-3 rounded-2xl text-sm leading-relaxed
                  ${msg.role === 'user' ? 'bg-primary-600 text-white rounded-tr-sm' : 'bg-gray-100 text-gray-800 rounded-tl-sm'}`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center">
                  <Bot size={16} className="text-white" />
                </div>
                <div className="bg-gray-100 px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1.5">
                  {[...Array(3)].map((_, i) => (
                    <span key={i} className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input */}
          <div className="border-t border-gray-100 p-4">
            <div className="flex gap-2">
              <input type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendChatMessage()}
                placeholder="Ask about symptoms, specialists, health tips..."
                className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                disabled={chatLoading || !user} />
              <button onClick={sendChatMessage} disabled={chatLoading || !chatInput.trim() || !user}
                className="bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white p-2.5 rounded-xl transition-colors">
                <Send size={18} />
              </button>
            </div>
            {!user && (
              <p className="text-xs text-gray-400 text-center mt-2">
                <Link to="/login" className="text-primary-600 hover:underline font-medium">Login</Link> to chat with AI
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AIAssistantPage;
