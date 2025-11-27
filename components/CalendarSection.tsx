import React, { useState } from 'react';
import { Calendar as CalendarIcon, Clock, Tag, Plus, X, User as UserIcon } from 'lucide-react';
import { GroupEvent, User } from '../types';

interface CalendarSectionProps {
  events: GroupEvent[];
  onAddEvent: (event: GroupEvent) => void;
  currentUser: User;
}

const CalendarSection: React.FC<CalendarSectionProps> = ({ events, onAddEvent, currentUser }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    date: '',
    time: '',
    type: 'Study Session' as GroupEvent['type'],
    description: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const dateTime = new Date(`${formData.date}T${formData.time}`);
    
    const newEvent: GroupEvent = {
      id: `e${Date.now()}`,
      title: formData.title,
      date: dateTime.toISOString(),
      type: formData.type,
      description: formData.description,
      createdBy: currentUser.name
    };

    onAddEvent(newEvent);
    setIsModalOpen(false);
    setFormData({
      title: '',
      date: '',
      time: '',
      type: 'Study Session',
      description: ''
    });
  };

  const getTypeColor = (type: GroupEvent['type']) => {
    switch (type) {
      case 'Exam': return 'bg-red-100 text-red-700 border-red-200';
      case 'Study Session': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Assignment': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'Social': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getTypeLabel = (type: GroupEvent['type']) => {
    switch (type) {
      case 'Exam': return 'Изпит';
      case 'Study Session': return 'Учебна сесия';
      case 'Assignment': return 'Задание';
      case 'Social': return 'Социално';
      default: return type;
    }
  };

  // Sort events by date
  const sortedEvents = [...events].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="p-6 bg-white h-full overflow-y-auto relative">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-bold text-slate-800 text-lg">График на групата</h3>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center text-sm bg-slate-900 text-white px-3 py-2 rounded-md hover:bg-slate-700 transition-colors"
        >
          <Plus size={16} className="mr-1" /> Добави събитие
        </button>
      </div>

      <div className="space-y-4">
        {sortedEvents.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <CalendarIcon size={48} className="mx-auto mb-3 opacity-20" />
            <p>Няма планирани събития.</p>
            <button onClick={() => setIsModalOpen(true)} className="text-orange-500 text-sm mt-2 font-medium hover:underline">
              Планирай първата сесия
            </button>
          </div>
        ) : (
          sortedEvents.map(event => {
             const eventDate = new Date(event.date);
             const isPast = eventDate.getTime() < Date.now();
             
             return (
              <div key={event.id} className={`flex items-start p-4 rounded-xl border ${isPast ? 'bg-slate-50 border-slate-100 opacity-70' : 'bg-white border-slate-200 hover:shadow-md'} transition-all`}>
                {/* Date Box */}
                <div className="flex-shrink-0 w-16 text-center mr-4 bg-slate-50 rounded-lg p-2 border border-slate-100">
                  <div className="text-xs text-slate-500 uppercase font-bold">{eventDate.toLocaleString('bg-BG', { month: 'short' })}</div>
                  <div className="text-xl font-bold text-slate-900">{eventDate.getDate()}</div>
                </div>

                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h4 className={`font-bold text-lg ${isPast ? 'text-slate-500' : 'text-slate-900'}`}>{event.title}</h4>
                    <span className={`px-2 py-1 rounded text-xs font-bold border ${getTypeColor(event.type)}`}>
                      {getTypeLabel(event.type)}
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-4 mt-2 text-sm text-slate-500">
                    <div className="flex items-center">
                      <Clock size={14} className="mr-1" />
                      {eventDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <div className="flex items-center" title={`Създадено от ${event.createdBy}`}>
                      <UserIcon size={14} className="mr-1" />
                      {event.createdBy}
                    </div>
                  </div>
                  
                  {event.description && (
                    <p className="mt-2 text-sm text-slate-600 bg-slate-50 p-2 rounded-md inline-block">
                      {event.description}
                    </p>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Event Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="flex justify-between items-center p-5 border-b border-slate-100">
              <h3 className="font-bold text-lg">Планирай събитие</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Заглавие на събитието</label>
                <input 
                  required
                  type="text" 
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 outline-none"
                  placeholder="напр., Междинен преговор"
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Дата</label>
                  <input 
                    required
                    type="date" 
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 outline-none"
                    value={formData.date}
                    onChange={e => setFormData({...formData, date: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Час</label>
                  <input 
                    required
                    type="time" 
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 outline-none"
                    value={formData.time}
                    onChange={e => setFormData({...formData, time: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Тип</label>
                <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide">
                  {['Study Session', 'Exam', 'Assignment', 'Social'].map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setFormData({...formData, type: type as GroupEvent['type']})}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${
                        formData.type === type 
                        ? 'bg-orange-500 text-white border-orange-600' 
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {getTypeLabel(type as GroupEvent['type'])}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Описание (Опционално)</label>
                <textarea 
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 outline-none"
                  rows={2}
                  placeholder="Допълнителни детайли..."
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                />
              </div>

              <button 
                type="submit" 
                className="w-full bg-slate-900 text-white font-bold py-3 rounded-lg hover:bg-slate-800 transition-colors mt-2"
              >
                Създай събитие
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarSection;