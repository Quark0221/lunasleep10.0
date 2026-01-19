
import React, { useState, useEffect } from 'react';
import Navigation from './components/Navigation.tsx';
import BedtimeMonitor from './components/BedtimeMonitor.tsx';
import SleepRecorder from './components/SleepRecorder.tsx';
import MysticShop from './components/MysticShop.tsx';
import SocialHub from './components/SocialHub.tsx';
import CatCompanion from './components/CatCompanion.tsx';
import { AppTab, UserState, CatState, Friend, DreamRecord } from './types.ts';

const SAVE_KEY = 'luna_app_data_v12';

const INITIAL_CAT: CatState = {
  name: '小年糕',
  happiness: 85,
  hunger: 80,
  level: 1,
  exp: 0,
  outfit: 'none',
  status: 'happy'
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [user, setUser] = useState<UserState>(() => {
    try {
      const saved = localStorage.getItem(SAVE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      isRegistered: false,
      profile: { id: Math.random().toString(36).slice(2, 7).toUpperCase(), name: '', avatar: '🐾' },
      stardust: 1000,
      unlockedRingtones: ['classic'],
      activeRingtone: 'https://www.soundjay.com/buttons/beep-07a.mp3',
      friends: [
        { 
          id: 'LUNA1', 
          name: 'Luna官方', 
          avatar: '🎀', 
          stardust: 9999, 
          cat: { ...INITIAL_CAT, name: 'Luna', outfit: 'crown' }, 
          lastInteraction: '',
          dreams: [{ id: 'ref1', date: '昨夜', text: '梦见在云朵上吃棉花糖，所有的星星都在唱歌。' }]
        }
      ],
      cat: INITIAL_CAT,
      streak: 1,
      dreams: []
    };
  });

  useEffect(() => {
    localStorage.setItem(SAVE_KEY, JSON.stringify(user));
  }, [user]);

  const handleUpdateStardust = (delta: number) => {
    setUser(prev => ({ ...prev, stardust: Math.max(0, prev.stardust + delta) }));
  };

  const handleSaveDream = (record: DreamRecord) => {
    setUser(prev => ({ ...prev, dreams: [record, ...prev.dreams].slice(0, 30) }));
  };

  const handleDeleteDream = (id: string) => {
    setUser(prev => {
      const newDreams = prev.dreams.filter(d => d.id !== id);
      return { ...prev, dreams: newDreams };
    });
  };

  const handleInteractFriend = (friendId: string, action: 'feed' | 'pet') => {
    if (action === 'feed') {
      if (user.stardust < 30) {
        alert("星尘不足 30 ✦");
        return;
      }
      handleUpdateStardust(-30);
      setUser(prev => ({
        ...prev,
        friends: prev.friends.map(f => f.id === friendId ? {
          ...f,
          cat: { ...f.cat, hunger: Math.min(100, f.cat.hunger + 20) }
        } : f)
      }));
    } else {
      // 查看梦境逻辑在 SocialHub 内部处理展示，此处仅做数据占位
      console.log('Viewing friend dreams...');
    }
  };

  if (!user.isRegistered) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#FEFAF6] paper-texture">
        <div className="sketch-border p-10 w-full max-w-sm bg-white relative">
          <h2 className="text-3xl font-hand mb-6 text-center text-slate-800">欢迎来到 Luna</h2>
          <p className="text-[10px] text-center text-slate-400 font-bold mb-8 uppercase tracking-widest">请为你的猫咪命名</p>
          <input id="reg-name" type="text" placeholder="猫咪的名字..." className="w-full p-5 sketch-border bg-slate-50 outline-none text-center font-hand text-xl mb-6" />
          <button onClick={() => {
            const val = (document.getElementById('reg-name') as HTMLInputElement).value;
            if (val) setUser(prev => ({ ...prev, isRegistered: true, profile: { ...prev.profile, name: val } }));
            else alert("名字不能为空哦～");
          }} className="bg-[#FFB7C5] text-white w-full py-5 text-xl font-hand sketch-border active:translate-y-1 transition-all">开始梦境之旅</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto min-h-screen pb-32 relative bg-[#FEFAF6] paper-texture overflow-hidden">
      <header className="p-8 flex justify-between items-end relative z-10">
        <div>
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em] mb-1">DREAM ARCHIVE / {user.profile.id}</p>
          <h1 className="text-3xl font-hand text-slate-800">你好, {user.profile.name}</h1>
        </div>
        <div className="bg-white sketch-border px-4 py-2 flex items-center gap-2">
          <span className="text-amber-400 text-lg">✦</span>
          <span className="font-black text-slate-700">{user.stardust}</span>
        </div>
      </header>

      <main className="px-6 space-y-10 relative z-10">
        <div className={activeTab === 'home' ? 'block space-y-10' : 'hidden'}>
          <BedtimeMonitor 
            stardust={user.stardust} 
            onUpdateStardust={handleUpdateStardust} 
            activeRingtone={user.activeRingtone} 
          />
          
          <SleepRecorder isMember={true} onSaveDream={handleSaveDream} />

          {user.dreams.length > 0 && (
            <div className="space-y-6 pb-4">
              <h4 className="font-hand text-2xl text-slate-700 underline decoration-pink-200 decoration-4">梦境日记</h4>
              <div className="grid grid-cols-1 gap-4">
                {user.dreams.map(dream => (
                  <div key={dream.id} className="sketch-border p-5 bg-white flex gap-4 animate-in fade-in relative overflow-hidden shadow-sm">
                    {/* 显著位置的删除按钮 */}
                    <button 
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if(confirm("确定抹去这段梦境记忆吗？")) {
                          handleDeleteDream(dream.id);
                        }
                      }}
                      className="absolute top-0 right-0 w-12 h-12 bg-red-400 text-white rounded-bl-3xl flex items-center justify-center text-xl z-[60] active:scale-90 transition-transform shadow-md"
                      title="删除"
                    >
                      ✕
                    </button>
                    {dream.imageUrl && (
                      <div className="w-20 h-20 sketch-border overflow-hidden shrink-0">
                        <img src={dream.imageUrl} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="flex-1 space-y-1 min-w-0 pr-10">
                      <p className="text-[9px] font-black text-slate-300 uppercase">{dream.date}</p>
                      <p className="text-sm italic font-hand text-slate-600 line-clamp-3 leading-relaxed">"{dream.text}"</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className={activeTab === 'cat' ? 'block' : 'hidden'}>
          <CatCompanion cat={user.cat} onFeed={() => {
            if (user.stardust >= 50) {
              handleUpdateStardust(-50);
              setUser(prev => ({ ...prev, cat: { ...prev.cat, hunger: Math.min(100, prev.cat.hunger + 25) } }));
            } else alert("星尘不足，去睡觉赚一点吧～");
          }} />
        </div>

        <div className={activeTab === 'social' ? 'block' : 'hidden'}>
          <SocialHub friends={user.friends} onAddFriend={() => {}} onInteract={handleInteractFriend} />
        </div>

        <div className={activeTab === 'mystic' ? 'block' : 'hidden'}>
          <MysticShop 
            stardust={user.stardust}
            active={user.activeRingtone}
            onSelect={(url) => setUser(prev => ({ ...prev, activeRingtone: url }))}
            onUpdateStardust={handleUpdateStardust}
          />
        </div>
      </main>

      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
};

export default App;
