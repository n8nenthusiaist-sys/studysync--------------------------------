import React, { useState, useEffect, useRef } from 'react';
import { Send, Smile, MoreVertical } from 'lucide-react';
import { Message, User } from '../types';

interface ChatSectionProps {
  user: User;
  messages: Message[];
  onSendMessage: (text: string) => void;
}

const ChatSection: React.FC<ChatSectionProps> = ({ user, messages, onSendMessage }) => {
  const [input, setInput] = useState('');
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onSendMessage(input);
      setInput('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-r-xl">
      {/* Chat Header */}
      <div className="p-4 border-b border-slate-100 flex justify-between items-center">
        <h3 className="font-bold text-slate-800">Групов чат</h3>
        <button className="text-slate-400 hover:text-slate-600">
          <MoreVertical size={20} />
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        {messages.map((msg) => {
          const isMe = msg.senderId === user.id;
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              {!isMe && (
                <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center mr-2 flex-shrink-0 text-xs font-bold text-indigo-600">
                  {msg.senderName.charAt(0)}
                </div>
              )}
              <div className={`max-w-[75%] rounded-lg p-3 text-sm shadow-sm ${
                isMe 
                  ? 'bg-orange-500 text-white rounded-br-none' 
                  : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
              }`}>
                {!isMe && <p className="text-xs text-slate-400 mb-1 font-medium">{msg.senderName}</p>}
                <p>{msg.text}</p>
                <p className={`text-[10px] mt-1 text-right ${isMe ? 'text-orange-100' : 'text-slate-400'}`}>
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={endOfMessagesRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="p-4 bg-white border-t border-slate-100">
        <div className="flex items-center space-x-2">
          <button type="button" className="text-slate-400 hover:text-slate-600 transition-colors">
            <Smile size={24} />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Напиши съобщение..."
            className="flex-1 bg-slate-100 text-slate-800 border-0 rounded-full px-4 py-2 focus:ring-2 focus:ring-orange-500 focus:outline-none"
          />
          <button 
            type="submit"
            disabled={!input.trim()}
            className="bg-slate-900 text-white p-2 rounded-full hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send size={20} />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatSection;