import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import './AIAdvisor.css';

const AIAdvisor = () => {
  const [activeTab, setActiveTab] = useState('chat');
  const [chatMessages, setChatMessages] = useState([
    {
      role: 'ai',
      content: "Hi! I'm CarbonWise AI, your personal climate advisor 🌍\n\nI can help you:\n• Understand your carbon footprint\n• Get eco-friendly tips tailored to you\n• Explain your emission data\n• Create a sustainability plan\n\nWhat would you like to know?",
      time: new Date()
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [aiContent, setAiContent] = useState({});
  const [contentLoading, setContentLoading] = useState({});
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;

    const userMsg = { role: 'user', content: chatInput, time: new Date() };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setChatLoading(true);

    try {
      const res = await axios.post('/api/ai/chat', { message: chatInput });
      setChatMessages(prev => [...prev, {
        role: 'ai',
        content: res.data.response,
        time: new Date()
      }]);
    } catch (err) {
      setChatMessages(prev => [...prev, {
        role: 'ai',
        content: '⚠️ Sorry, I had trouble responding. Please check your API key or try again.',
        time: new Date(),
        error: true
      }]);
    } finally {
      setChatLoading(false);
    }
  };

  const quickQuestions = [
    "How can I reduce my carbon footprint?",
    "What are eco-friendly transport options?",
    "Tips to save electricity at home?",
    "How does my diet affect the environment?",
    "What is a carbon footprint?",
    "How to reduce plastic waste?"
  ];

  const fetchAiContent = async (type) => {
    if (aiContent[type] || contentLoading[type]) return;
    setContentLoading(prev => ({ ...prev, [type]: true }));
    try {
      const endpoints = {
        explanation: '/api/ai/explanation',
        actionplan: '/api/ai/action-plan',
        prediction: '/api/ai/prediction',
        report: '/api/ai/monthly-report'
      };
      const res = await axios.get(endpoints[type]);
      const content = res.data.explanation || res.data.actionPlan ||
                      res.data.prediction || res.data.report;
      setAiContent(prev => ({ ...prev, [type]: content }));
    } catch (err) {
      setAiContent(prev => ({
        ...prev,
        [type]: '⚠️ Could not generate content. Please make sure you have logged some activities first, and your Gemini API key is configured.'
      }));
    } finally {
      setContentLoading(prev => ({ ...prev, [type]: false }));
    }
  };

  const tabs = [
    { id: 'chat', label: '💬 Chat', desc: 'Ask anything about sustainability' },
    { id: 'explanation', label: '🔍 Explanation', desc: 'Understand your footprint' },
    { id: 'actionplan', label: '📋 Action Plan', desc: 'Personalized 7-day plan' },
    { id: 'prediction', label: '🔮 Prediction', desc: 'Future impact forecast' },
    { id: 'report', label: '📊 Report', desc: 'Monthly climate report' },
  ];

  return (
    <div className="page-content fade-in">
      <div className="container">
        <div className="page-header">
          <h1>🤖 AI Climate Advisor</h1>
          <p>Powered by Gemini AI — get personalized sustainability insights</p>
        </div>

        {/* Tabs */}
        <div className="ai-tabs">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`ai-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id !== 'chat') fetchAiContent(tab.id);
              }}
            >
              <span className="tab-label">{tab.label}</span>
              <span className="tab-desc">{tab.desc}</span>
            </button>
          ))}
        </div>

        {/* Chat Tab */}
        {activeTab === 'chat' && (
          <div className="chat-container card">
            <div className="chat-messages">
              {chatMessages.map((msg, i) => (
                <div key={i} className={`chat-msg ${msg.role} ${msg.error ? 'error' : ''}`}>
                  {msg.role === 'ai' && (
                    <div className="msg-avatar">🤖</div>
                  )}
                  <div className="msg-bubble">
                    <div className="msg-content" style={{ whiteSpace: 'pre-wrap' }}>
                      {msg.content}
                    </div>
                    <div className="msg-time">
                      {msg.time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                  {msg.role === 'user' && (
                    <div className="msg-avatar user-av">👤</div>
                  )}
                </div>
              ))}
              {chatLoading && (
                <div className="chat-msg ai">
                  <div className="msg-avatar">🤖</div>
                  <div className="msg-bubble typing">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Quick Questions */}
            <div className="quick-questions">
              {quickQuestions.map((q, i) => (
                <button
                  key={i}
                  className="quick-q"
                  onClick={() => setChatInput(q)}
                >
                  {q}
                </button>
              ))}
            </div>

            <form className="chat-input-form" onSubmit={sendMessage}>
              <input
                type="text"
                className="form-control chat-input"
                placeholder="Ask me about sustainability, carbon footprint, eco tips..."
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                disabled={chatLoading}
              />
              <button
                type="submit"
                className="btn btn-primary send-btn"
                disabled={chatLoading || !chatInput.trim()}
              >
                {chatLoading ? '...' : '→'}
              </button>
            </form>
          </div>
        )}

        {/* AI Content Tabs */}
        {activeTab !== 'chat' && (
          <div className="ai-content card">
            {contentLoading[activeTab] ? (
              <div className="loading-spinner">
                <div className="spinner pulse-green"></div>
                <p>🤖 AI is analyzing your data...</p>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>
                  This may take a few seconds
                </p>
              </div>
            ) : aiContent[activeTab] ? (
              <div className="ai-text-content" style={{ whiteSpace: 'pre-wrap' }}>
                {aiContent[activeTab]}
              </div>
            ) : (
              <div className="loading-spinner">
                <div className="spinner"></div>
                <p>Generating insights...</p>
              </div>
            )}

            {aiContent[activeTab] && (
              <button
                className="btn btn-secondary mt-3"
                onClick={() => {
                  setAiContent(prev => ({ ...prev, [activeTab]: null }));
                  fetchAiContent(activeTab);
                }}
              >
                🔄 Regenerate
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AIAdvisor;
