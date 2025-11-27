import React, { useState } from 'react';
import { Users, MapPin, Calendar, ArrowRight, Sparkles, BookOpen } from 'lucide-react';
import { StudyGroup, User } from '../types';
import { analyzeGroupCompatibility } from '../services/geminiService';

interface GroupCardProps {
  group: StudyGroup;
  currentUser: User | null;
  onJoin: (group: StudyGroup) => void;
}

const GroupCard: React.FC<GroupCardProps> = ({ group, currentUser, onJoin }) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);

  const handleAnalyze = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (insight || !currentUser) return; // Don't fetch again or if no user
    setLoadingInsight(true);
    const result = await analyzeGroupCompatibility(currentUser, group);
    setInsight(result);
    setLoadingInsight(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 hover:shadow-lg transition-shadow duration-300 overflow-hidden flex flex-col h-full">
      <div className="p-6 flex-1">
        <div className="flex justify-between items-start mb-4">
          <div>
            <span className="inline-block px-2 py-1 text-xs font-semibold text-orange-600 bg-orange-50 rounded-md mb-2">
              {group.course}
            </span>
            <h3 className="text-lg font-bold text-slate-900 leading-tight">{group.title}</h3>
          </div>
          <div className="bg-slate-100 p-2 rounded-lg text-slate-600">
            <BookOpen size={20} />
          </div>
        </div>

        <p className="text-slate-600 text-sm mb-4 line-clamp-2">
          {group.description}
        </p>

        <div className="space-y-2 text-sm text-slate-500">
          <div className="flex items-center">
            <Users size={16} className="mr-2 text-slate-400" />
            <span>{group.members} / {group.maxMembers} Участници</span>
          </div>
          <div className="flex items-center">
            <MapPin size={16} className="mr-2 text-slate-400" />
            <span>{group.location}</span>
          </div>
          {group.nextSession && (
            <div className="flex items-center text-orange-600 font-medium">
              <Calendar size={16} className="mr-2" />
              <span>Следващо: {group.nextSession}</span>
            </div>
          )}
        </div>

        {/* AI Insight Section */}
        <div className="mt-4 min-h-[24px]">
          {currentUser && !insight && !loadingInsight && (
            <button 
              onClick={handleAnalyze}
              className="text-xs flex items-center text-indigo-600 hover:text-indigo-800 transition-colors"
            >
              <Sparkles size={14} className="mr-1" />
              Подходящо ли е за мен?
            </button>
          )}
          
          {loadingInsight && (
             <span className="text-xs text-slate-400 flex items-center animate-pulse">
               <Sparkles size={14} className="mr-1" /> Анализиране на профила...
             </span>
          )}

          {insight && (
            <div className="bg-indigo-50 p-3 rounded-lg mt-2 border border-indigo-100">
              <div className="flex items-start">
                <Sparkles size={14} className="text-indigo-500 mt-0.5 mr-2 flex-shrink-0" />
                <p className="text-xs text-indigo-800 italic leading-relaxed">"{insight}"</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">
          {group.style}
        </span>
        <button 
          onClick={() => onJoin(group)}
          className="flex items-center text-sm font-bold text-slate-900 hover:text-orange-600 transition-colors"
        >
          {currentUser ? 'Влез в групата' : 'Влез, за да започнеш'} <ArrowRight size={16} className="ml-1" />
        </button>
      </div>
    </div>
  );
};

export default GroupCard;