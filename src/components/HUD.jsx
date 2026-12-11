import React from 'react';

export default function HUD({
  score = 0,
  hp = 3,
  maxHp = 3,
  bestScore = 0,
  level = 1,
  coins = 0,
  combo = 0,
  comboMult = 1,
  ultCharge = 0,
  buffs = { tripleSec: 0, tripleRatio: 0, doubleSec: 0, doubleRatio: 0, shield: false },
  difficultyLabel = 'THƯỜNG',
  difficultyBadgeClass = 'bg-blue-500/20 border-blue-400 text-blue-300',
  audioPrefs = { bgmMuted: false, sfxMuted: false },
  onToggleBgm,
  onToggleSfx,
  onTogglePause,
  onTriggerUlt,
}) {
  const ultReady = ultCharge >= 100;
  const isLowHp = hp === 1;
  const hasAnyBuff = buffs.tripleRatio > 0 || buffs.doubleRatio > 0 || buffs.shield;

  return (
    <div className="absolute top-0 left-0 right-0 z-20 p-3 sm:p-4 pointer-events-none select-none">
      <div className="flex flex-wrap items-start justify-between gap-2 text-white">
        {/* Cột trái: Điểm + Thanh đếm ngược Power-Up */}
        <div className="space-y-2">
          <div className="bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2 backdrop-blur-sm space-y-0.5 text-xs sm:text-sm shadow-lg">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base sm:text-lg text-cyan-300 font-mono">
                {score.toLocaleString()}
              </span>
              <span className={`text-[10px] px-2 py-0.5 rounded border font-bold ${difficultyBadgeClass}`}>
                {difficultyLabel}
              </span>
            </div>
            <div className="text-gray-300 flex items-center gap-3 text-xs">
              <span>🏆 {Math.max(bestScore, score).toLocaleString()}</span>
              <span className="text-purple-300 font-bold">LV.{level}</span>
              <span className="text-yellow-300 font-bold">🪙 +{coins}</span>
            </div>
          </div>

          {/* Thanh đếm ngược Power-Up trực quan */}
          {hasAnyBuff && (
            <div className="bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2 backdrop-blur-sm space-y-2 w-48 shadow-lg">
              {buffs.tripleRatio > 0 && (
                <div className={buffs.tripleSec <= 2 ? 'animate-pulse' : ''}>
                  <div className="flex justify-between text-[11px] font-bold mb-0.5">
                    <span className="text-sky-300">🔫 Đạn chùm</span>
                    <span className={buffs.tripleSec <= 2 ? 'text-rose-400' : 'text-sky-200'}>
                      {buffs.tripleSec.toFixed(1)}s
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-100 ${
                        buffs.tripleSec <= 2 ? 'bg-rose-400' : 'bg-sky-400'
                      }`}
                      style={{ width: `${Math.min(100, buffs.tripleRatio * 100)}%` }}
                    />
                  </div>
                </div>
              )}

              {buffs.doubleRatio > 0 && (
                <div className={buffs.doubleSec <= 2 ? 'animate-pulse' : ''}>
                  <div className="flex justify-between text-[11px] font-bold mb-0.5">
                    <span className="text-yellow-300">✨ x2 Điểm</span>
                    <span className={buffs.doubleSec <= 2 ? 'text-rose-400' : 'text-yellow-200'}>
                      {buffs.doubleSec.toFixed(1)}s
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-100 ${
                        buffs.doubleSec <= 2 ? 'bg-rose-400' : 'bg-yellow-400'
                      }`}
                      style={{ width: `${Math.min(100, buffs.doubleRatio * 100)}%` }}
                    />
                  </div>
                </div>
              )}

              {buffs.shield && (
                <div className="flex items-center justify-between text-[11px] text-blue-300 font-bold">
                  <span>🛡️ Khiên năng lượng</span>
                  <span className="text-[10px] bg-blue-500/20 border border-blue-400/50 px-1.5 rounded">
                    BẬT
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Ở giữa: Chuỗi Combo */}
        {combo >= 2 && (
          <div className="bg-gradient-to-r from-orange-600 to-amber-500 border border-yellow-200 px-4 py-1.5 rounded-full font-extrabold text-sm sm:text-base shadow-lg animate-pulse">
            🔥 {combo} COMBO • x{comboMult}
          </div>
        )}

        {/* Cột phải: Máu + Nút Nhạc/SFX/Pause + Thanh Ultimate */}
        <div
          className={`bg-slate-900/80 border rounded-xl px-3 py-2 backdrop-blur-sm flex flex-col items-end gap-1.5 shadow-lg ${
            isLowHp ? 'border-red-500 shadow-red-500/30' : 'border-slate-700'
          }`}
        >
          <div className="flex items-center gap-2">
            <div className={`text-sm sm:text-base tracking-wider ${isLowHp ? 'animate-pulse' : ''}`}>
              {Array.from({ length: maxHp }).map((_, i) => (
                <span key={i}>{i < hp ? '❤️' : '🖤'}</span>
              ))}
            </div>

            <div className="flex items-center gap-1 pointer-events-auto">
              <button
                onClick={onToggleBgm}
                className={`text-xs px-2 py-1 rounded-lg border transition cursor-pointer ${
                  audioPrefs.bgmMuted
                    ? 'bg-slate-800/80 border-slate-700 text-gray-500'
                    : 'bg-slate-800 hover:bg-slate-700 border-cyan-500/50 text-cyan-300'
                }`}
                title={audioPrefs.bgmMuted ? 'Bật nhạc nền' : 'Tắt nhạc nền'}
              >
                {audioPrefs.bgmMuted ? '🎵✕' : '🎵'}
              </button>
              <button
                onClick={onToggleSfx}
                className={`text-xs px-2 py-1 rounded-lg border transition cursor-pointer ${
                  audioPrefs.sfxMuted
                    ? 'bg-slate-800/80 border-slate-700 text-gray-500'
                    : 'bg-slate-800 hover:bg-slate-700 border-blue-500/50 text-blue-300'
                }`}
                title={audioPrefs.sfxMuted ? 'Bật hiệu ứng' : 'Tắt hiệu ứng'}
              >
                {audioPrefs.sfxMuted ? '🔇' : '🔊'}
              </button>
              <button
                onClick={onTogglePause}
                className="text-xs px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white transition cursor-pointer"
                title="Tạm dừng (P)"
              >
                ⏸️
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 pointer-events-auto">
            <div className="w-28 sm:w-36 h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-600">
              <div
                className={`h-full transition-all duration-150 ${
                  ultReady
                    ? 'bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 animate-pulse'
                    : 'bg-cyan-500'
                }`}
                style={{ width: `${Math.min(100, ultCharge)}%` }}
              />
            </div>

            <button
              onClick={onTriggerUlt}
              disabled={!ultReady}
              className={`text-xs font-bold px-2 py-0.5 rounded transition ${
                ultReady
                  ? 'bg-red-600 hover:bg-red-500 text-white shadow-lg animate-bounce cursor-pointer'
                  : 'bg-slate-700 text-gray-400 cursor-default'
              }`}
            >
              {ultReady ? '💣 [E]' : `${Math.floor(ultCharge)}%`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}