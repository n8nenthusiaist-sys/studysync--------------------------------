import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import GroupCard from './components/GroupCard';
import ChatSection from './components/ChatSection';
import ResourceSection from './components/ResourceSection';
import CalendarSection from './components/CalendarSection';
import CreateGroupForm from './components/CreateGroupForm';
import CreateProfileForm from './components/CreateProfileForm';
import { generateIceBreaker } from './services/geminiService';
import { User, StudyGroup, StudyStyle, Message, Resource, GroupEvent } from './types';
import { Plus, Filter, ChevronLeft, MessageSquare, FolderOpen, Calendar, Users } from 'lucide-react';

// --- MOCK DATA INITIALIZATION ---

const INITIAL_GROUPS: StudyGroup[] = [
  {
    id: 'g1',
    title: 'Финален преговор: Структури от данни',
    course: 'CS101',
    description: 'Интензивен преговор на двоични дървета и графи. Носенето на снаксове е задължително! Обикновено се срещаме в тихата зона.',
    members: 3,
    maxMembers: 5,
    style: StudyStyle.VISUAL,
    location: 'Библиотека, Зала 2B',
    nextSession: 'Днес, 16:00',
    tags: ['Подготовка за изпит', 'Програмиране']
  },
  {
    id: 'g2',
    title: 'Помощ за протоколи по Физика',
    course: 'PHYS101',
    description: 'Сравняване на данни за лабораторията по движение на снаряди. Трябва ни някой, който разбира от анализ на грешки.',
    members: 2,
    maxMembers: 4,
    style: StudyStyle.COLLABORATIVE,
    location: 'Студентско кафене',
    tags: ['Домашно', 'Лабораторно']
  },
  {
    id: 'g3',
    title: 'Седмичен преговор по Анализ II',
    course: 'MATH202',
    description: 'Решаваме седмичните задачи заедно на бяла дъска. Без преписване, само учене.',
    members: 4,
    maxMembers: 6,
    style: StudyStyle.PRACTICE,
    location: 'Математически факултет, Зала 101',
    nextSession: 'Утре, 10:00',
    tags: ['Седмично']
  }
];

const MOCK_MESSAGES: { [key: string]: Message[] } = {
  'g1': [
    { id: 'm1', senderId: 'u2', senderName: 'Сара', text: 'Здравейте, закъснявам с 5 минути!', timestamp: Date.now() - 100000 },
    { id: 'm2', senderId: 'u3', senderName: 'Мишо', text: 'Няма проблеми, току-що започнахме да чертаем диаграмата на дървото.', timestamp: Date.now() - 50000 },
  ]
};

const MOCK_RESOURCES: { [key: string]: Resource[] } = {
  'g1': [
    { id: 'r1', name: 'Лекция_12_Дървета.pdf', type: 'pdf', url: '#', uploadedBy: 'Сара', date: 'преди 2 дни' },
    { id: 'r2', name: 'Решение_Примерен_Изпит.jpg', type: 'image', url: '#', uploadedBy: 'Мишо', date: 'преди 1 ден' }
  ]
};

const MOCK_EVENTS: { [key: string]: GroupEvent[] } = {
  'g1': [
    { id: 'e1', title: 'Междинен преговор', date: new Date(Date.now() + 86400000).toISOString(), type: 'Exam', createdBy: 'Сара' }
  ]
};

// --- MAIN COMPONENT ---

const App: React.FC = () => {
  const [view, setView] = useState<'dashboard' | 'group'>('dashboard');
  const [dashboardTab, setDashboardTab] = useState<'browse' | 'my-groups'>('browse');
  const [user, setUser] = useState<User | null>(null); // User starts as null
  const [groups, setGroups] = useState<StudyGroup[]>(INITIAL_GROUPS);
  const [activeGroup, setActiveGroup] = useState<StudyGroup | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [pendingGroupJoin, setPendingGroupJoin] = useState<StudyGroup | null>(null);
  const [activeTab, setActiveTab] = useState<'chat' | 'resources' | 'calendar'>('chat');
  
  // Notifications
  const [notificationCount, setNotificationCount] = useState(0);
  
  // Search State
  const [searchQuery, setSearchQuery] = useState('');

  // State for Chats, Resources, and Events
  const [messages, setMessages] = useState<{ [key: string]: Message[] }>(MOCK_MESSAGES);
  const [resources, setResources] = useState<{ [key: string]: Resource[] }>(MOCK_RESOURCES);
  const [events, setEvents] = useState<{ [key: string]: GroupEvent[] }>(MOCK_EVENTS);

  // Simulation for Incoming Messages
  useEffect(() => {
    // Only simulate messages if user is logged in and has joined groups
    if (!user || user.joinedGroupIds.length === 0) return;

    const interval = setInterval(() => {
      // 30% chance to receive a message every 30 seconds
      if (Math.random() > 0.7) {
        const randomGroupId = user.joinedGroupIds[Math.floor(Math.random() * user.joinedGroupIds.length)];
        const newMsg: Message = {
          id: `msg_${Date.now()}`,
          senderId: 'simulated_user',
          senderName: 'Колега',
          text: 'Току-що намерих страхотен ресурс за предстоящия тест!',
          timestamp: Date.now()
        };

        setMessages(prev => ({
          ...prev,
          [randomGroupId]: [...(prev[randomGroupId] || []), newMsg]
        }));

        // Only trigger notification if we aren't looking at this group's chat right now
        if (activeGroup?.id !== randomGroupId) {
           setNotificationCount(prev => prev + 1);
        }
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [user, activeGroup]);

  // Filter Groups based on Search and Tab
  const getDisplayedGroups = () => {
    let filtered = groups;
    
    // Filter by "My Groups" tab
    if (dashboardTab === 'my-groups' && user) {
      filtered = filtered.filter(g => user.joinedGroupIds.includes(g.id));
    }

    // Filter by Search Query
    if (searchQuery) {
      filtered = filtered.filter(group => 
        group.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        group.course.toLowerCase().includes(searchQuery.toLowerCase()) ||
        group.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        group.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    return filtered;
  };

  const displayedGroups = getDisplayedGroups();

  // Handler: Select Group (Join)
  const handleGroupSelect = async (group: StudyGroup) => {
    if (!user) {
      setPendingGroupJoin(group);
      setIsProfileModalOpen(true);
      return;
    }

    // If joining a new group, add to user's joined groups
    if (!user.joinedGroupIds.includes(group.id)) {
      setUser({
        ...user,
        joinedGroupIds: [...user.joinedGroupIds, group.id]
      });
      
      // Add a "Joined" system message
      const joinMsg: Message = {
        id: `sys_${Date.now()}`,
        senderId: 'system',
        senderName: 'Система',
        text: `${user.name} се присъедини към групата.`,
        timestamp: Date.now()
      };
      setMessages(prev => ({
        ...prev,
        [group.id]: [...(prev[group.id] || []), joinMsg]
      }));
    }

    setActiveGroup(group);
    setView('group');
    
    // Feature: AI Icebreaker if chat is empty
    if (!messages[group.id] || messages[group.id].length === 0) {
      const icebreaker = await generateIceBreaker(group.course);
      setMessages(prev => ({
        ...prev,
        [group.id]: [{
          id: 'system_ai',
          senderId: 'system',
          senderName: 'StudySync AI',
          text: icebreaker,
          timestamp: Date.now()
        }]
      }));
    }
  };

  const handleProfileSubmit = (newUser: User) => {
    setUser(newUser);
    setIsProfileModalOpen(false);
    if (pendingGroupJoin) {
      handleGroupSelect(pendingGroupJoin); // Proceed to join
      setPendingGroupJoin(null);
    }
  };

  // Handler: Create Group
  const handleCreateGroup = (data: any) => {
    if (!user) {
      setIsCreateModalOpen(false);
      setIsProfileModalOpen(true);
      return;
    }

    const newGroup: StudyGroup = {
      id: `g${Date.now()}`,
      ...data,
      members: 1,
      tags: []
    };
    setGroups([newGroup, ...groups]);
    setIsCreateModalOpen(false);
    handleGroupSelect(newGroup); // Auto join the creator
  };

  // Handler: Send Message
  const handleSendMessage = (text: string) => {
    if (!activeGroup || !user) return;
    
    const newMessage: Message = {
      id: `m${Date.now()}`,
      senderId: user.id,
      senderName: user.name,
      text,
      timestamp: Date.now()
    };

    setMessages(prev => ({
      ...prev,
      [activeGroup.id]: [...(prev[activeGroup.id] || []), newMessage]
    }));
  };

  // Handler: Add Resource
  const handleAddResource = (resource: Resource) => {
    if (!activeGroup) return;
    setResources(prev => ({
      ...prev,
      [activeGroup.id]: [...(prev[activeGroup.id] || []), resource]
    }));
  };

  // Handler: Add Event
  const handleAddEvent = (event: GroupEvent) => {
    if (!activeGroup) return;
    setEvents(prev => ({
      ...prev,
      [activeGroup.id]: [...(prev[activeGroup.id] || []), event]
    }));
  };

  // Render: Dashboard
  const renderDashboard = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Намери своята група за учене</h1>
          <p className="text-slate-500 mt-2">Сътрудничете си със студенти от вашата специалност и изкарайте отлични оценки.</p>
        </div>
        
        <div className="flex space-x-3">
          <button 
            onClick={() => user ? setIsCreateModalOpen(true) : setIsProfileModalOpen(true)}
            className="flex items-center space-x-2 bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors shadow-md hover:shadow-lg"
          >
            <Plus size={18} />
            <span>Създай група</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 mb-6">
        <button 
          onClick={() => setDashboardTab('browse')}
          className={`mr-6 pb-3 text-sm font-medium transition-colors border-b-2 ${dashboardTab === 'browse' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          Разгледай групи
        </button>
        <button 
          onClick={() => {
            if (user) setDashboardTab('my-groups');
            else setIsProfileModalOpen(true);
          }}
          className={`pb-3 text-sm font-medium transition-colors border-b-2 flex items-center ${dashboardTab === 'my-groups' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          Моите групи
          {user && user.joinedGroupIds.length > 0 && (
            <span className="ml-2 bg-slate-100 text-slate-600 text-xs py-0.5 px-2 rounded-full">
              {user.joinedGroupIds.length}
            </span>
          )}
        </button>
      </div>

      {displayedGroups.length === 0 ? (
         <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
           <Users size={48} className="mx-auto mb-4 text-slate-300" />
           <p className="text-slate-500 text-lg">
             {dashboardTab === 'my-groups' 
               ? "Все още не сте се присъединили към групи." 
               : `Няма намерени групи, отговарящи на "${searchQuery}"`}
           </p>
           {dashboardTab === 'my-groups' && (
             <button 
                onClick={() => setDashboardTab('browse')}
                className="mt-4 text-orange-500 font-medium hover:text-orange-600"
             >
               Разгледай наличните групи
             </button>
           )}
           {dashboardTab === 'browse' && searchQuery && (
             <button onClick={() => setSearchQuery('')} className="mt-4 text-orange-500 font-medium hover:text-orange-600">Изчисти търсенето</button>
           )}
         </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedGroups.map(group => (
            <GroupCard 
              key={group.id} 
              group={group} 
              currentUser={user}
              onJoin={handleGroupSelect} 
            />
          ))}
        </div>
      )}
    </div>
  );

  // Render: Group Detail View
  const renderGroupView = () => {
    if (!activeGroup || !user) return null;

    return (
      <div className="h-[calc(100vh-64px)] flex flex-col bg-slate-100">
        {/* Group Header */}
        <div className="bg-white border-b border-slate-200 px-6 py-4 shadow-sm flex justify-between items-center">
          <div className="flex items-center">
            <button 
              onClick={() => setView('dashboard')}
              className="mr-4 p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500"
            >
              <ChevronLeft size={24} />
            </button>
            <div>
              <div className="flex items-center space-x-3">
                <h2 className="text-xl font-bold text-slate-900">{activeGroup.title}</h2>
                <span className="bg-orange-100 text-orange-700 text-xs font-bold px-2 py-0.5 rounded uppercase">
                  {activeGroup.course}
                </span>
              </div>
              <p className="text-sm text-slate-500 flex items-center mt-1">
                <span className="mr-3">{activeGroup.members} Участници</span>
                <span>{activeGroup.location}</span>
              </p>
            </div>
          </div>
          <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg">
             <button 
              onClick={() => setActiveTab('chat')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'chat' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
             >
               <div className="flex items-center"><MessageSquare size={16} className="mr-2"/> Чат</div>
             </button>
             <button 
              onClick={() => setActiveTab('resources')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'resources' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
             >
               <div className="flex items-center"><FolderOpen size={16} className="mr-2"/> Файлове</div>
             </button>
             <button 
              onClick={() => setActiveTab('calendar')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'calendar' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
             >
               <div className="flex items-center"><Calendar size={16} className="mr-2"/> График</div>
             </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-hidden p-6 max-w-7xl mx-auto w-full">
          <div className="h-full bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            {activeTab === 'chat' && (
              <ChatSection 
                user={user} 
                messages={messages[activeGroup.id] || []} 
                onSendMessage={handleSendMessage}
              />
            )}
            {activeTab === 'resources' && (
              <ResourceSection 
                currentUser={user}
                resources={resources[activeGroup.id] || []} 
                onAddResource={handleAddResource}
              />
            )}
            {activeTab === 'calendar' && (
              <CalendarSection 
                currentUser={user}
                events={events[activeGroup.id] || []}
                onAddEvent={handleAddEvent}
              />
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Navbar 
        user={user} 
        onHome={() => setView('dashboard')} 
        onSearch={setSearchQuery}
        notificationCount={notificationCount}
        onClearNotifications={() => setNotificationCount(0)}
      />
      
      {view === 'dashboard' ? renderDashboard() : renderGroupView()}
      
      {isCreateModalOpen && (
        <CreateGroupForm 
          onClose={() => setIsCreateModalOpen(false)} 
          onSubmit={handleCreateGroup} 
        />
      )}

      {isProfileModalOpen && (
        <CreateProfileForm onSubmit={handleProfileSubmit} />
      )}
    </div>
  );
};

export default App;