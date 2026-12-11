import React from 'react';
import { DIFFICULTY_LIST, DIFFICULTIES } from '../utils/difficulty';

export default function MainMenu({
  onStart,
  difficulty = 'normal',
  setDifficulty,
  activeShip,
  upgrades,
  onOpenShop,
}) {
  const diffCfg = DIFFICULTIES[difficulty] || DIFFICULTIES.normal;
  const totalHp = (activeShip?.hp || 3) + diffCfg.bonusHp;
  const totalDmg = (activeShip?.damage || 1) + (upgrades?.damage || 0) * 0.5;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-white px-4 select-none">
      <h1 className="text-4xl sm:text-6xl font-extrabold tracking-widest text-blue-400 drop-shadow-[0_0_25px_rgba(59,130,246,0.65)] mb-2 text-center">
        SPACE SHOOTER
      </h1>
      <p className="text-xs sm:text-sm text-slate-400 tracking-widest uppercase mb-7">
        Galactic Arcade Edition
      </p>

      {/* Chọn độ khó */}
      <div className="mb-6 w-full max-w-md bg-slate-800/50 border border-slate-700/80 rounded-2xl p-4 backdrop-blur-sm">
        <p className="text-center text-xs uppercase tracking-widest text-gray-400 mb-3 font-semibold">
          Chọn độ khó
        </p>
        <div className="grid grid-cols-3 gap-2">
          {DIFFICULTY_LIST.map((opt) => {
            const active = difficulty === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => setDifficulty?.(opt.id)}
                className={`py-2.5 px-2 rounded-xl border-2 font-bold text-sm transition cursor-pointer ${
                  active
                    ? `${opt.cardActiveClass} scale-[1.03] shadow-lg`
                    : 'border-slate-700 bg-slate-900/60 text-gray-400 hover:border-slate-500 hover:text-gray-200'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        <p className="text-center text-xs text-gray-300 mt-3 font-medium">
          {diffCfg.shortDesc}
        </p>
      </div>

      {/* Thông tin phi thuyền đang trang bị */}
      {activeShip && (
        <div className="mb-7 w-full max-w-md bg-slate-800/40 border border-slate-700/70 rounded-xl px-4 py-2.5 flex items-center justify-between gap-3">
          <div className="text-xs sm:text-sm">
            <div className="font-bold" style={{ color: activeShip.color }}>
              ✈️ {activeShip.name}
            </div>
            <div className="text-gray-400 text-xs mt-0.5">
              ❤️ {totalHp} Máu • 💥 {totalDmg} Sát thương • 💨 {activeShip.speed} Tốc độ
            </div>
          </div>
          <button
            onClick={onOpenShop}
            className="text-xs font-bold px-3 py-1.5 rounded-lg bg-cyan-600/30 hover:bg-cyan-600/50 border border-cyan-500/60 text-cyan-300 transition cursor-pointer shrink-0"
          >
            Đổi tàu
          </button>
        </div>
      )}

      <button
        onClick={onStart}
        className="px-11 py-4 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xl rounded-xl shadow-[0_0_25px_rgba(37,99,235,0.65)] transition transform hover:scale-105 active:scale-95 cursor-pointer"
      >
        BẮT ĐẦU CHƠI
      </button>

      <p className="mt-6 text-gray-400 text-xs sm:text-sm text-center max-w-lg">
        Di chuyển: <span className="text-gray-200 font-semibold">WASD / Mũi tên</span> • Bắn:{' '}
        <span className="text-gray-200 font-semibold">Space</span> • Bom hạt nhân:{' '}
        <span className="text-yellow-300 font-semibold">E</span> • Tạm dừng:{' '}
        <span className="text-gray-200 font-semibold">P</span>
      </p>
    </div>
  );
}