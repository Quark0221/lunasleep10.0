
import React, { useState, useEffect, useRef } from 'react';

interface Props {
  stardust: number;
  onUpdateStardust: (val: number) => void;
  activeRingtone: string;
}

const STORAGE_KEY = 'luna_focus_timer_v2';
const GOAL_SECONDS = 300; // 5分钟

const BedtimeMonitor: React.FC<Props> = ({ stardust, onUpdateStardust, activeRingtone }) => {
  const [isActive, setIsActive] = useState(false);
  const [isAlerting, setIsAlerting] = useState(false);
  const [elapsed, setElapsed] = useState(0); 
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const intervalRef = useRef<number | null>(null);

  // 初始化检查跨进程数据
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const { startAt, active } = JSON.parse(saved);
      if (active) {
        setIsActive(true);
        const diff = Math.floor((Date.now() - startAt) / 1000);
        if (diff >= GOAL_SECONDS) {
          handleSuccess();
        } else {
          setElapsed(diff);
        }
      }
    }
  }, []);

  const handleSuccess = () => {
    localStorage.removeItem(STORAGE_KEY);
    setIsActive(false);
    onUpdateStardust(100);
    alert("🌙 挑战成功！你成功放下了手机，获得了 100 ✦！");
    setElapsed(0);
    stopAlarm();
  };

  // 定时逻辑
  useEffect(() => {
    if (!isActive) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      stopAlarm();
      return;
    }

    // 每秒执行一次判定
    intervalRef.current = window.setInterval(() => {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      const { startAt } = JSON.parse(saved);
      const currentElapsed = Math.floor((Date.now() - startAt) / 1000);
      setElapsed(currentElapsed);

      // 核心判定：如果页面可见（即用户没锁屏，正在看屏幕）
      if (!document.hidden) {
        // 如果挑战还没结束却回来看屏幕，触发警告
        if (currentElapsed < GOAL_SECONDS) {
          startAlarm();
        }
      } else {
        // 只有用户锁屏了（页面变隐藏），声音才会停
        stopAlarm();
      }

      if (currentElapsed >= GOAL_SECONDS) {
        handleSuccess();
      }
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive]);

  const startAlarm = () => {
    setIsAlerting(true);
    if (audioRef.current) {
      audioRef.current.play().catch(() => {});
    }
  };

  const stopAlarm = () => {
    setIsAlerting(false);
    if (audioRef.current) {
      audioRef.current.pause();
    }
  };

  const formatTime = (s: number) => {
    const rem = Math.max(0, GOAL_SECONDS - s);
    const m = Math.floor(rem / 60);
    const sc = rem % 60;
    return `${m}:${sc.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`sketch-border p-8 relative overflow-hidden transition-all duration-700 ${isAlerting ? 'ring-[20px] ring-red-400 bg-red-50' : 'bg-white'}`}>
      <audio ref={audioRef} src="https://www.soundjay.com/buttons/beep-01a.mp3" loop />
      
      <div className="flex justify-between items-start mb-8 relative z-10">
        <div>
          <h3 className="text-2xl font-hand text-slate-800">放下手机挑战</h3>
          <p className={`text-[10px] font-bold uppercase tracking-widest mt-1 ${isAlerting ? 'text-red-500 animate-pulse' : 'text-slate-400'}`}>
            {isAlerting ? '警告：请立即锁屏放下手机！' : (isActive ? 'Luna 正在计时...' : '完成 5 分钟深度入睡')}
          </p>
        </div>
        <button 
          onClick={() => {
            if(!isActive) {
              // 点击开始时存储时间戳，支持离线
              localStorage.setItem(STORAGE_KEY, JSON.stringify({ startAt: Date.now(), active: true }));
              // 预加载并解锁音频
              if(audioRef.current) {
                audioRef.current.volume = 0;
                audioRef.current.play().then(() => { audioRef.current!.pause(); audioRef.current!.volume = 1; });
              }
              setIsActive(true);
            } else {
              if(confirm("确定放弃吗？奖励会消失哦～")) {
                localStorage.removeItem(STORAGE_KEY);
                setIsActive(false);
                setElapsed(0);
                stopAlarm();
              }
            }
          }}
          className={`px-6 py-4 sketch-border font-hand text-lg transition-all active:scale-95 ${
            isActive ? 'bg-pink-100 text-pink-600' : 'bg-[#FFB7C5] text-white'
          }`}
        >
          {isActive ? '放弃' : '开始入睡'}
        </button>
      </div>

      <div className="flex flex-col items-center py-6 relative z-10">
        <div className={`w-36 h-36 sketch-border flex items-center justify-center text-6xl mb-8 transition-all duration-1000 ${
          isAlerting ? 'bg-red-400 scale-110 rotate-12' : (isActive ? 'bg-indigo-50 shadow-inner' : 'bg-slate-50 opacity-40')
        }`}>
          {isAlerting ? '👹' : (isActive ? '💤' : '🌙')}
        </div>

        <div className="text-center w-full">
          {isActive ? (
            <div className="space-y-4">
              <p className={`text-xl font-hand ${isAlerting ? 'text-red-600 font-bold' : 'text-slate-600'}`}>
                {isAlerting ? '快去锁屏睡觉！！' : '只有锁屏才能停止铃声：'}
              </p>
              <div className={`text-6xl font-hand bg-white sketch-border inline-block px-12 py-5 shadow-sm ${isAlerting ? 'text-red-500 border-red-500 border-4' : 'text-indigo-400'}`}>
                {formatTime(elapsed)}
              </div>
              <p className="text-[11px] text-slate-400 font-bold uppercase mt-6">锁屏后，铃声会自动消失</p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-slate-400 font-hand text-lg">“如果不放下手机，Luna 就会一直叫。”</p>
              <p className="text-slate-400 font-hand text-lg italic">（锁屏后，系统会自动停止它的鸣叫）</p>
            </div>
          )}
        </div>
      </div>

      {isAlerting && (
        <div className="absolute inset-0 bg-red-500/10 animate-pulse pointer-events-none z-0"></div>
      )}
    </div>
  );
};

export default BedtimeMonitor;
