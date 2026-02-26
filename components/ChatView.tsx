
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
  id: string;
  sender: string;
  text: string;
  time: string;
  isMe: boolean;
  type?: 'text' | 'image' | 'voice';
  content?: string;
  reactions?: { emoji: string; count: number }[];
}

interface Chat {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  time: string;
  unread?: number;
  online?: boolean;
  isGroup?: boolean;
  membersCount?: number;
  category: 'Work' | 'Friends' | 'News' | 'Archive';
}

export const ChatView: React.FC = () => {
  const [selectedChatId, setSelectedChatId] = useState<string>('1');
  const [messageText, setMessageText] = useState('');
  const [showInfo, setShowInfo] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All chats');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);

  const [chats, setChats] = useState<Chat[]>([
    { id: '1', name: 'Design chat', avatar: 'DC', lastMessage: 'Jessie Rollins sent...', time: '4m', unread: 1, isGroup: true, membersCount: 23, online: true, category: 'Work' },
    { id: '2', name: 'Osman Campos', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Osman', lastMessage: 'You: Hey! We are ready...', time: '20m', online: true, category: 'Work' },
    { id: '3', name: 'Jayden Church', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jayden', lastMessage: 'I prepared some varia...', time: '1h', category: 'Work' },
    { id: '4', name: 'Jacob Mcleod', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jacob', lastMessage: 'And send me the proto...', time: '10m', unread: 3, category: 'Friends' },
    { id: '5', name: 'Jasmin Lowery', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jasmin', lastMessage: 'You: Ok! Let\'s discuss...', time: '20m', online: true, category: 'Work' },
  ]);

  const [messages, setMessages] = useState<Record<string, Message[]>>({
    '1': [
      { id: 'm1', sender: 'Jasmin Lowery', text: 'I added new flows to our design system. Now you can use them for your projects!', time: '09:20', isMe: false, reactions: [{ emoji: '👍', count: 4 }] },
      { id: 'm2', sender: 'Alex Hunt', text: 'Hey guys! Important news!', time: '09:24', isMe: false },
      { id: 'm3', sender: 'Alex Hunt', text: 'Our intern @jchurch has successfully completed his probationary period and is now part of our team!', time: '09:24', isMe: false, reactions: [{ emoji: '🔥', count: 5 }, { emoji: '✨', count: 4 }] },
      { id: 'm4', sender: 'Me', text: 'Jaden, my congratulations! I will be glad to work with you on a new project 😉', time: '09:27', isMe: true },
      { id: 'm5', sender: 'System', text: '', time: '09:30', isMe: false, type: 'image', content: 'https://images.unsplash.com/photo-1522071823991-b9671f30c46f?auto=format&fit=crop&w=400&q=80' },
      { id: 'm6', sender: 'Jessie Rollins', text: 'Voice message', time: '09:30', isMe: false, type: 'voice' },
    ]
  });

  const selectedChat = chats.find(c => c.id === selectedChatId);

  const filteredChats = useMemo(() => {
    return chats.filter(chat => {
      const matchesSearch = chat.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === 'All chats' || chat.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [chats, searchQuery, activeCategory]);

  const handleSendMessage = () => {
    if (!messageText.trim()) return;
    const newMessage: Message = {
      id: Math.random().toString(),
      sender: 'Me',
      text: messageText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isMe: true
    };
    setMessages(prev => ({
      ...prev,
      [selectedChatId]: [...(prev[selectedChatId] || []), newMessage]
    }));
    setMessageText('');
  };

  const createGroup = (name: string) => {
    const newGroup: Chat = {
      id: Math.random().toString(),
      name,
      avatar: name.charAt(0).toUpperCase(),
      lastMessage: 'Group created',
      time: 'now',
      isGroup: true,
      membersCount: 1,
      category: 'Work'
    };
    setChats([newGroup, ...chats]);
    setIsCreatingGroup(false);
  };

  return (
    <div className="flex-1 flex overflow-hidden bg-[#F0F2F5] h-[calc(100vh-64px)]">
      {/* Sidebar Nav */}
      <div className="w-20 bg-[#121212] flex flex-col items-center py-6 gap-8 shrink-0">
        <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-white cursor-pointer hover:bg-white/20 transition-all">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A10.003 10.003 0 0012 3c1.268 0 2.39.675 3.125 1.71m-3.125 1.71L12 11m0 0l-3.125 1.71M12 11l3.125 1.71M12 3c-4.418 0-8 3.582-8 8 0 1.268.295 2.467.818 3.528m4.407 4.782L12 11m0 0l3.125 1.71M12 3c4.418 0 8 3.582 8 8 0 1.268-.295 2.467-.818 3.528m-4.407 4.782L12 11m0 0l3.125 1.71" /></svg>
        </div>
        <div className="flex flex-col gap-6 items-center">
          <div className="relative group cursor-pointer">
            <svg className="w-6 h-6 text-slate-400 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" /></svg>
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[8px] font-bold px-1.5 rounded-full border-2 border-[#121212]">43</span>
          </div>
          <svg className="w-6 h-6 text-white cursor-pointer" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2-2v10a2 2 0 002 2z" /></svg>
          <svg className="w-6 h-6 text-slate-400 cursor-pointer hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
          <svg className="w-6 h-6 text-slate-400 cursor-pointer hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10l4 4v10a2 2 0 01-2 2z" /></svg>
        </div>
      </div>

      {/* Conversations List */}
      <div className="w-[340px] bg-white border-r border-slate-200 flex flex-col shrink-0">
        <div className="p-6 space-y-4">
          <div className="relative">
            <input 
              type="text" 
              placeholder="Search" 
              className="w-full bg-[#F3F4F6] border-none rounded-2xl h-12 pl-12 pr-4 text-sm outline-none focus:ring-2 focus:ring-blue-500/20"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {['All chats', 'Work', 'Friends', 'News'].map(cat => (
              <button 
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest whitespace-nowrap transition-all ${activeCategory === cat ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
              >
                {cat === 'Work' && <span className="mr-2 text-blue-400">•</span>}
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar px-2">
          {filteredChats.map(chat => (
            <motion.div
              layout
              key={chat.id}
              onClick={() => setSelectedChatId(chat.id)}
              className={`p-4 rounded-3xl flex gap-4 cursor-pointer group transition-all mb-1 ${selectedChatId === chat.id ? 'bg-[#EAECEF]' : 'hover:bg-slate-50'}`}
            >
              <div className="relative shrink-0">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black text-lg ${chat.isGroup ? 'bg-slate-800' : 'bg-blue-100'}`}>
                  {chat.isGroup ? chat.avatar : (chat.avatar.startsWith('http') ? <img src={chat.avatar} className="w-full h-full rounded-2xl object-cover" /> : chat.avatar)}
                </div>
                {chat.online && <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-4 border-white rounded-full"></div>}
              </div>
              <div className="flex-1 overflow-hidden">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="text-[14px] font-black text-slate-800 uppercase truncate tracking-tight">{chat.name}</h4>
                  <span className="text-[10px] font-bold text-slate-400">{chat.time}</span>
                </div>
                <p className="text-[12px] font-medium text-slate-500 truncate">{chat.lastMessage}</p>
              </div>
              {chat.unread && (
                <div className="shrink-0 flex flex-col items-center justify-center gap-1">
                  <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white text-[10px] font-black">{chat.unread}</div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
        <div className="p-4 border-t border-slate-100">
           <button 
            onClick={() => setIsCreatingGroup(true)}
            className="w-full h-12 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-blue-500/10 hover:bg-blue-700 transition-all"
           >
            + Create Group
           </button>
        </div>
      </div>

      {/* Chat Window */}
      <div className="flex-1 flex flex-col bg-white overflow-hidden relative">
        <header className="h-[72px] px-8 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4 cursor-pointer group" onClick={() => setShowInfo(true)}>
             <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-sm ${selectedChat?.isGroup ? 'bg-slate-800' : 'bg-blue-100'}`}>
                {selectedChat?.isGroup ? selectedChat.avatar : (selectedChat?.avatar.startsWith('http') ? <img src={selectedChat.avatar} className="w-full h-full rounded-xl object-cover" /> : selectedChat?.avatar)}
             </div>
             <div>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight group-hover:text-blue-600 transition-colors">{selectedChat?.name}</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  {selectedChat?.isGroup ? `${selectedChat.membersCount} members, 10 online` : (selectedChat?.online ? 'Online' : 'Offline')}
                </p>
             </div>
          </div>
          <div className="flex items-center gap-6">
             <button className="p-2 text-slate-400 hover:text-slate-800 transition-colors"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg></button>
             <button className="p-2 text-slate-400 hover:text-slate-800 transition-colors"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg></button>
             <button className="p-2 text-slate-400 hover:text-slate-800 transition-colors"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg></button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-6 bg-[#FAFBFF]">
           <div className="flex justify-center"><span className="px-4 py-1.5 bg-slate-100 rounded-full text-[10px] font-black uppercase text-slate-400 tracking-widest">Yesterday</span></div>
           {(messages[selectedChatId] || []).map(msg => (
             <div key={msg.id} className={`flex gap-4 ${msg.isMe ? 'flex-row-reverse' : ''}`}>
                {!msg.isMe && (
                  <div className="w-10 h-10 rounded-xl bg-slate-200 overflow-hidden shrink-0 mt-1">
                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${msg.sender}`} className="w-full h-full" />
                  </div>
                )}
                <div className={`max-w-[70%] space-y-1 ${msg.isMe ? 'items-end' : ''}`}>
                   {!msg.isMe && <span className="text-[10px] font-black text-slate-400 uppercase ml-1">{msg.sender}</span>}
                   <div className={`p-4 rounded-2xl relative group ${msg.isMe ? 'bg-[#5D7CF3] text-white' : 'bg-white shadow-sm text-slate-700'}`}>
                      {msg.type === 'image' ? (
                        <img src={msg.content} className="rounded-xl w-full max-w-sm" />
                      ) : msg.type === 'voice' ? (
                        <div className="flex items-center gap-3 w-64">
                           <button className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white"><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></button>
                           <div className="flex-1 h-2 bg-blue-100 rounded-full overflow-hidden">
                              <div className="h-full bg-blue-500 w-[60%]"></div>
                           </div>
                           <span className="text-[10px] font-bold">0:15</span>
                        </div>
                      ) : (
                        <p className="text-[13px] font-medium leading-relaxed">{msg.text}</p>
                      )}
                      <span className={`text-[9px] font-bold mt-2 block ${msg.isMe ? 'text-white/60 text-right' : 'text-slate-300'}`}>{msg.time}</span>
                      
                      {msg.reactions && (
                        <div className={`absolute -bottom-3 flex gap-1 ${msg.isMe ? 'right-0' : 'left-0'}`}>
                          {msg.reactions.map((r, i) => (
                            <span key={i} className="px-2 py-1 bg-white border border-slate-100 rounded-full shadow-sm text-[10px] flex items-center gap-1">
                               {r.emoji} <span className="font-bold text-slate-400">{r.count}</span>
                            </span>
                          ))}
                        </div>
                      )}
                   </div>
                </div>
             </div>
           ))}
        </div>

        <div className="p-6 bg-white border-t border-slate-100">
           <div className="bg-[#F3F4F6] rounded-[24px] p-2 flex items-center gap-3">
              <button className="p-3 text-slate-400 hover:text-blue-600 transition-colors"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.414a4 4 0 00-5.656-5.656l-6.415 6.414a6 6 0 108.486 8.486L20.5 13" strokeWidth="2.5" /></svg></button>
              <input 
                className="flex-1 bg-transparent border-none outline-none text-sm font-medium py-3" 
                placeholder="Your message" 
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              />
              <button className="p-3 text-slate-400 hover:text-blue-600 transition-colors"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" strokeWidth="2.5" /></svg></button>
              <button 
                onClick={handleSendMessage}
                className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20 hover:scale-105 active:scale-95 transition-all"
              >
                <svg className="w-5 h-5 transform rotate-90" fill="currentColor" viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" /></svg>
              </button>
           </div>
        </div>
      </div>

      {/* Info Sidebar */}
      <AnimatePresence>
        {showInfo && (
          <motion.div 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 340, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="bg-white border-l border-slate-100 flex flex-col shrink-0"
          >
            <div className="h-[72px] px-8 border-b border-slate-100 flex items-center justify-between shrink-0">
               <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">Group Info</h3>
               <button onClick={() => setShowInfo(false)} className="p-2 text-slate-400 hover:text-slate-800"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2.5" /></svg></button>
            </div>
            
            <div className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-10">
               {/* Files Section */}
               <div className="space-y-6">
                  <div className="flex items-center justify-between">
                     <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-400">Files</h4>
                  </div>
                  <div className="space-y-4">
                     <div className="p-4 bg-slate-50 rounded-[20px] space-y-4">
                        <div className="flex items-center justify-between cursor-pointer group">
                           <div className="flex items-center gap-3">
                              <svg className="w-4 h-4 text-slate-400 group-hover:text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                              <span className="text-[12px] font-black text-slate-700 uppercase tracking-tight">265 photos</span>
                           </div>
                           <svg className="w-4 h-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 9l-7 7-7-7" strokeWidth="2.5" /></svg>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                           <div className="h-24 bg-slate-200 rounded-xl overflow-hidden"><img src="https://images.unsplash.com/photo-1541462608141-ad60197022ca?auto=format&fit=crop&w=200&q=80" className="w-full h-full object-cover" /></div>
                           <div className="h-24 bg-slate-200 rounded-xl overflow-hidden"><img src="https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=200&q=80" className="w-full h-full object-cover" /></div>
                        </div>
                     </div>

                     {[
                       { icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>, label: '13 videos' },
                       { icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>, label: '378 files' },
                       { icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" /></svg>, label: '21 audio files' },
                       { icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>, label: '45 shared links' }
                     ].map(item => (
                       <div key={item.label} className="p-4 bg-slate-50 rounded-[20px] flex items-center justify-between cursor-pointer group hover:bg-slate-100 transition-colors">
                          <div className="flex items-center gap-3">
                             <div className="text-slate-400 group-hover:text-blue-600">{item.icon}</div>
                             <span className="text-[12px] font-black text-slate-700 uppercase tracking-tight">{item.label}</span>
                          </div>
                          <svg className="w-4 h-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 9l-7 7-7-7" strokeWidth="2.5" /></svg>
                       </div>
                     ))}
                  </div>
               </div>

               {/* Members Section */}
               <div className="space-y-6">
                  <div className="flex items-center justify-between">
                     <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-400">23 members</h4>
                  </div>
                  <div className="space-y-4">
                     {[
                       { name: 'Tanisha Combs', role: 'admin', seed: 'tanisha' },
                       { name: 'Alex Hunt', seed: 'alex' },
                       { name: 'Jasmin Lowery', seed: 'jasmin' },
                       { name: 'Max Padilla', seed: 'max' },
                       { name: 'Jessie Rollins', seed: 'jessie' }
                     ].map(member => (
                        <div key={member.name} className="flex items-center gap-3 group cursor-pointer">
                           <div className="w-10 h-10 rounded-xl bg-slate-100 overflow-hidden shrink-0">
                              <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${member.seed}`} className="w-full h-full" />
                           </div>
                           <div className="flex-1">
                              <h5 className="text-[12px] font-black text-slate-700 uppercase tracking-tight group-hover:text-blue-600 transition-colors">{member.name}</h5>
                              {member.role && <p className="text-[9px] font-bold text-blue-500/60 uppercase tracking-widest">{member.role}</p>}
                           </div>
                        </div>
                     ))}
                  </div>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Group Modal */}
      <AnimatePresence>
        {isCreatingGroup && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
             <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              className="bg-white rounded-[32px] p-10 max-w-lg w-full shadow-2xl space-y-6"
             >
                <div className="flex justify-between items-center">
                   <h2 className="text-2xl font-black uppercase tracking-tight text-slate-800">Create New Group</h2>
                   <button onClick={() => setIsCreatingGroup(false)} className="p-2 hover:bg-slate-50 rounded-full text-slate-400"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth="3" /></svg></button>
                </div>
                <div className="space-y-4">
                   <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Group Name</label>
                      <input id="group-name-input" className="w-full h-12 px-4 rounded-xl border border-slate-100 outline-none focus:border-blue-500" placeholder="Ex: Project X Team" />
                   </div>
                   <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Add Members</label>
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex flex-wrap gap-2">
                         <span className="px-3 py-1.5 bg-blue-100 text-blue-600 rounded-lg text-[10px] font-black uppercase">Osman Campos ×</span>
                         <span className="px-3 py-1.5 bg-blue-100 text-blue-600 rounded-lg text-[10px] font-black uppercase">Jasmin Lowery ×</span>
                         <input className="bg-transparent border-none outline-none text-[10px] min-w-[100px]" placeholder="Type name..." />
                      </div>
                   </div>
                </div>
                <button 
                  onClick={() => {
                    const input = document.getElementById('group-name-input') as HTMLInputElement;
                    if (input.value) createGroup(input.value);
                  }} 
                  className="w-full h-14 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-blue-500/20"
                >
                  Initiate Group
                </button>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
