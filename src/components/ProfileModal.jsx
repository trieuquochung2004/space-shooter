import React, { useState } from 'react';
import { ACHIEVEMENTS, equipBadge, getAchievementById, getShipById } from '../utils/storage';
import { DIFFICULTIES } from '../utils/difficulty';

export default function ProfileModal({ profile, onProfileChange, onClose }) {
  const [tab, setTab] = useState('achievements'); // 'achievements' | 'history'
  const equipped = getAchievementById(profile.equippedBadge);

  const handleEquip = (badgeId) => {
    const nextId = profile.equippedBadge === badgeId ? null : badgeId;
    const res = equipBadge(nextId);
    if (res.success) {
      onProfileChange(res.profile);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border-2 border-purple-500 rounded-2xl p-6 w-full max-w-2xl text-white shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header Hồ sơ */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-extrabold text-purple-300">
                👤 {profile.username}
              </h2>
              {equipped && (
                <span className={`text-xs px-2.5 py-0.5 rounded-full border font-bold ${equipped.badgeClass}`}>
                  {equipped.icon} {equipped.title}
                </span>
              )}
            </div>
            <p className="text-xs text-gray-400 mt-1">
              {profile.isGuest
                ? 'Đang ở chế độ Khách — Đăng nhập để lưu danh hiệu lên BXH.'
                : `Đã mở khóa ${profile.achievements.length}/${ACHIEVEMENTS.length} Huy hiệu`}
            </p>
          </div>

          <div className="text-right">
            <div className="text-yellow-300 font-bold text-sm">
              🏆 Kỷ lục: {profile.bestScore.toLocaleString()}
            </div>
            <div className="text-amber-300 text-xs font-semibold">
              🪙 {profile.coins.toLocaleString()} Xu
            </div>
          </div>
        </div>

        {/* 4 thẻ thống kê nhanh */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5">
          <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3 text-center">
            <div className="text-xs text-gray-400">Số trận</div>
            <div className="text-lg font-extrabold text-cyan-300">{profile.stats.gamesPlayed}</div>
          </div>
          <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3 text-center">
            <div className="text-xs text-gray-400">Boss đã hạ</div>
            <div className="text-lg font-extrabold text-rose-400">{profile.stats.totalBosses}</div>
          </div>
          <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3 text-center">
            <div className="text-xs text-gray-400">Max Combo</div>
            <div className="text-lg font-extrabold text-orange-400">x{profile.stats.maxCombo}</div>
          </div>
          <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3 text-center">
            <div className="text-xs text-gray-400">Level cao nhất</div>
            <div className="text-lg font-extrabold text-purple-300">LV.{profile.stats.highestLevel}</div>
          </div>
        </div>

        {/* Chuyển Tab */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setTab('achievements')}
            className={`flex-1 py-2 rounded-xl font-bold text-sm transition cursor-pointer ${
              tab === 'achievements'
                ? 'bg-purple-600 text-white'
                : 'bg-slate-800 text-gray-400 hover:text-white'
            }`}
          >
            🏅 Huy hiệu ({profile.achievements.length}/{ACHIEVEMENTS.length})
          </button>
          <button
            onClick={() => setTab('history')}
            className={`flex-1 py-2 rounded-xl font-bold text-sm transition cursor-pointer ${
              tab === 'history'
                ? 'bg-purple-600 text-white'
                : 'bg-slate-800 text-gray-400 hover:text-white'
            }`}
          >
            📜 5 Trận gần nhất
          </button>
        </div>

        {/* Tab Huy hiệu */}
        {tab === 'achievements' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = profile.achievements.includes(ach.id);
              const isEquipped = profile.equippedBadge === ach.id;

              return (
                <div
                  key={ach.id}
                  className={`p-3.5 rounded-xl border transition ${
                    unlocked
                      ? isEquipped
                        ? 'bg-purple-950/50 border-purple-400'
                        : 'bg-slate-800/80 border-slate-600'
                      : 'bg-slate-900/60 border-slate-800 opacity-60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`text-2xl ${unlocked ? '' : 'grayscale'}`}>
                        {unlocked ? ach.icon : '🔒'}
                      </span>
                      <div>
                        <div className="font-bold text-sm text-white">{ach.title}</div>
                        <div className="text-[11px] text-amber-300 font-semibold">
                          Thưởng: +{ach.rewardCoins} Xu
                        </div>
                      </div>
                    </div>

                    {unlocked && (
                      <button
                        onClick={() => handleEquip(ach.id)}
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-lg transition cursor-pointer shrink-0 ${
                          isEquipped
                            ? 'bg-purple-600 text-white'
                            : 'bg-slate-700 hover:bg-slate-600 text-gray-200'
                        }`}
                      >
                        {isEquipped ? 'Đang đeo' : 'Đeo danh hiệu'}
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mt-2">{ach.desc}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab Lịch sử 5 trận gần nhất */}
        {tab === 'history' && (
          <div>
            {profile.matchHistory.length === 0 ? (
              <p className="text-center text-gray-400 py-8 text-sm">
                Chưa có trận đấu nào được ghi nhận. Hãy vào chiến đấu ngay!
              </p>
            ) : (
              <div className="space-y-2.5">
                {profile.matchHistory.map((m) => {
                  const diff = DIFFICULTIES[m.difficultyId] || DIFFICULTIES.normal;
                  const ship = getShipById(m.shipId);
                  return (
                    <div
                      key={m.id}
                      className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold font-mono text-cyan-300 text-base">
                            {m.score.toLocaleString()} điểm
                          </span>
                          <span className={`text-[10px] px-2 py-0.5 rounded border font-bold ${diff.badgeClass}`}>
                            {diff.label}
                          </span>
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          ✈️ {ship.name} • LV.{m.level} • 💀 {m.bosses} Boss • 🔥 Combo {m.maxCombo}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-yellow-300 font-bold">🪙 +{m.coins} Xu</div>
                        <div className="text-[11px] text-gray-500">{m.date}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-6 w-full py-3 bg-gray-700 hover:bg-gray-600 rounded-xl font-bold transition cursor-pointer"
        >
          ĐÓNG
        </button>
      </div>
    </div>
  );
}