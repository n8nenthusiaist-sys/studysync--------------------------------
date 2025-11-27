import React, { useState } from 'react';
import { X } from 'lucide-react';
import { StudyStyle } from '../types';

interface CreateGroupFormProps {
  onClose: () => void;
  onSubmit: (data: any) => void;
}

const CreateGroupForm: React.FC<CreateGroupFormProps> = ({ onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    title: '',
    course: '',
    description: '',
    style: StudyStyle.COLLABORATIVE,
    location: '',
    maxMembers: 5
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-900">Създай учебна група</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Заглавие на групата</label>
            <input
              required
              type="text"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
              placeholder="напр., Подготовка за изпит по CS101"
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Код на курса</label>
              <input
                required
                type="text"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 outline-none"
                placeholder="напр., CS101"
                value={formData.course}
                onChange={e => setFormData({...formData, course: e.target.value})}
              />
            </div>
            <div>
               <label className="block text-sm font-medium text-slate-700 mb-1">Макс. участници</label>
               <select 
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 outline-none"
                  value={formData.maxMembers}
                  onChange={e => setFormData({...formData, maxMembers: parseInt(e.target.value)})}
               >
                 {[2, 3, 4, 5, 6, 8, 10].map(n => <option key={n} value={n}>{n} студенти</option>)}
               </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Стил на учене</label>
            <select
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 outline-none"
              value={formData.style}
              onChange={e => setFormData({...formData, style: e.target.value as StudyStyle})}
            >
              {Object.values(StudyStyle).map(style => (
                <option key={style} value={style}>{style}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Локация</label>
             <input
                type="text"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 outline-none"
                placeholder="напр., Библиотека ет. 3 или Онлайн"
                value={formData.location}
                onChange={e => setFormData({...formData, location: e.target.value})}
              />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Описание</label>
            <textarea
              rows={3}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 outline-none"
              placeholder="Какви са целите на тази група?"
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="w-full bg-slate-900 text-white font-bold py-3 rounded-lg hover:bg-slate-800 transition-colors shadow-lg"
            >
              Създай група
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateGroupForm;