import React from 'react';

export default function GameOver({
  score = 0,
  bestScore = 0,
  earnedCoins = 0,
  newlyUnlocked = [],
  difficultyLabel = 'THƯỜNG',
  difficultyBadgeClass = 'bg-blue-500/20 border-blue-400 text-blue-300',
  onRestart,
  onBackToMenu,
}) {
  const isNewRecord = score > 0 && score >= bestScore;

  return (
    <div className="w-full h-full flex items-center justify-center px-4 pt-16 text-white select-none overflow-y-auto">
      <div className="w-full max-w-md bg-slate-900/90 border-2 border-red-500/70 rounded-2xl p-6 sm:p-7 text-center shadow-2xl backdrop-blur-sm">
        <span
          className={`inline-block px-3 py-1 rounded-full border text-xs font-bold mb-3 ${difficultyBadgeClass}`}
        >
          Độ khó: {difficultyLabel}
        </span>

        <h1 className="text-4xl sm:text-5xl font-extrabold text-red-500 tracking-wider mb-2">
          GAME OVER
        </h1>

        {isNewRecord && (
          <p className="text-sm font-bold text-yellow-300 mb-3 animate-pulse">
            🏆 KỶ LỤC MỚI!
          </p>
        )}

        <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-4 my-4 space-y-2">
          <div className="flex justify-between text-sm text-gray-300">
            <span>Điểm của bạn</span>
            <span className="font-mono font-extrabold text-cyan-300 text-lg">
              {score.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between text-sm text-gray-300">
            <span>Kỷ lục cao nhất</span>
            <span className="font-mono font-bold text-yellow-300">
              {Math.max(score, bestScore).toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between text-sm text-gray-300">
            <span>Xu nhặt được</span>
            <span className="font-mono font-bold text-amber-300">
              🪙 +{earnedCoins.toLocaleString()} Xu
            </span>
          </div>
        </div>

        {/* Huy hiệu vừa mở khóa trong trận */}
        {newlyUnlocked.length > 0 && (
          <div className="bg-purple-950/60 border border-purple-400/70 rounded-xl p-3 my-4 text-left space-y-1.5">
            <div className="text-xs font-extrabold text-purple-300 uppercase tracking-wider text-center">
              🎉 Mở khóa Huy hiệu mới!
            </div>
            {newlyUnlocked.map((ach) => (
              <div
                key={ach.id}
                className="flex items-center justify-between text-xs bg-slate-900/70 px-2.5 py-1.5 rounded-lg"
              >
                <span className="font-bold text-white">
                  {ach.icon} {ach.title}
                </span>
                <span className="text-amber-300 font-bold">+{ach.rewardCoins} Xu</span>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 mt-5">
          <button
            onClick={onRestart}
            className="flex-1 py-3 px-4 bg-blue-600 hover:bg-blue-500 text-white font-bold text-base rounded-xl shadow-lg transition transform hover:scale-[1.02] cursor-pointer"
          >
            🔄 CHƠI LẠI
          </button>
          <button
            onClick={onBackToMenu}
            className="flex-1 py-3 px-4 bg-slate-700 hover:bg-slate-600 text-white font-bold text-base rounded-xl shadow-lg transition cursor-pointer"
          >
            🏠 MÀN HÌNH CHÍNH
          </button>
        </div>
      </div>
    </div>
  );
}