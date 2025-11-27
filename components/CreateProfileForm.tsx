import React, { useState } from 'react';
import { User, StudyStyle } from '../types';

interface CreateProfileFormProps {
  onSubmit: (user: User) => void;
}

const CreateProfileForm: React.FC<CreateProfileFormProps> = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    major: '',
    style: StudyStyle.COLLABORATIVE
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: User = {
      id: `u${Date.now()}`,
      name: formData.name,
      email: `${formData.name.toLowerCase().replace(' ', '.')}@uni.edu`,
      major: formData.major,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${formData.name}`,
      courses: [], 
      preferredStyle: formData.style,
      joinedGroupIds: []
    };
    onSubmit(newUser);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="bg-slate-900 p-6 text-center">
          <h2 className="text-2xl font-bold text-white">Добре дошли в StudySync</h2>
          <p className="text-slate-400 text-sm mt-2">Създайте профил, за да се присъедините към групата</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Име и Фамилия</label>
            <input
              required
              type="text"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 outline-none"
              placeholder="напр., Иван Петров"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Специалност</label>
            <input
              required
              type="text"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 outline-none"
              placeholder="напр., Компютърни науки"
              value={formData.major}
              onChange={e => setFormData({...formData, major: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Предпочитан стил на учене</label>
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

          <div className="pt-4">
            <button
              type="submit"
              className="w-full bg-orange-500 text-white font-bold py-3 rounded-lg hover:bg-orange-600 transition-colors shadow-lg"
            >
              Създай профил и влез
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProfileForm;