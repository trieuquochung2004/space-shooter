import React, { useEffect, useState } from 'react';
import { getAchievementById, getTop10Leaderboard } from '../utils/storage';
import { fetchOnlineTop10, isCloudConfigured } from '../utils/cloudLeaderboard';

export default function Leaderboard({ currentUser, onClose }) {
  const cloudReady = isCloudConfigured();
  const [mode, setMode] = useState(cloudReady ? 'online' : 'local');
  const [onlineRows, setOnlineRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const localRows = getTop10Leaderboard();

  const loadOnline = async () => {
    setLoading(true);
    setError('');
    const res = await fetchOnlineTop10();
    setLoading(false);
    if (res.error) {
      setError(res.error);
    } else {
      setOnlineRows(res.data);
    }
  };

  useEffect(() => {
    if (mode === 'online' && cloudReady) {
      loadOnline();
    }
  }, [mode, cloudReady]);

  const rows = mode === 'online' ? onlineRows : localRows;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border-2 border-yellow-500 rounded-2xl p-6 w-full max-w-2xl text-white shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-2xl font-bold text-yellow-400 tracking-wider">
            🏆 BẢNG XẾP HẠNG TOP 10
          </h2>
          {mode === 'online' && cloudReady && (
            <button
              onClick={loadOnline}
              disabled={loading}
              className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-cyan-300 font-bold transition cursor-pointer"
            >
              {loading ? 'Đang tải...' : '🔄 Làm mới'}
            </button>
          )}
        </div>

        {/* Chuyển giữa BXH Toàn cầu (Online) và BXH Máy này (Local) */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setMode('online')}
            className={`flex-1 py-2 rounded-xl font-bold text-sm transition cursor-pointer ${
              mode === 'online'
                ? 'bg-yellow-600 text-white'
                : 'bg-slate-800 text-gray-400 hover:text-white'
            }`}
          >
            🌐 Toàn cầu (Online)
          </button>
          <button
            onClick={() => setMode('local')}
            className={`flex-1 py-2 rounded-xl font-bold text-sm transition cursor-pointer ${
              mode === 'local'
                ? 'bg-yellow-600 text-white'
                : 'bg-slate-800 text-gray-400 hover:text-white'
            }`}
          >
            💻 Máy này (Local)
          </button>
        </div>

        {mode === 'online' && !cloudReady ? (
          <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-5 text-sm text-gray-300 space-y-2">
            <p className="font-bold text-yellow-300">Chưa cấu hình máy chủ Supabase</p>
            <p className="text-xs text-gray-400">
              Để đua Top Online giữa nhiều máy/điện thoại khác nhau, tạo 1 project Supabase miễn phí
              và thêm 2 biến <code className="text-cyan-300">VITE_SUPABASE_URL</code>,{' '}
              <code className="text-cyan-300">VITE_SUPABASE_ANON_KEY</code> vào file{' '}
              <code className="text-cyan-300">.env</code> (và cài đặt Environment Variables trên Vercel).
            </p>
            <button
              onClick={() => setMode('local')}
              className="mt-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-xs font-bold text-white cursor-pointer"
            >
              Xem BXH Máy này (Local)
            </button>
          </div>
        ) : mode === 'online' && error ? (
          <p className="text-center text-red-400 py-6 text-sm">{error}</p>
        ) : mode === 'online' && loading ? (
          <p className="text-center text-cyan-300 py-8 text-sm animate-pulse">
            Đang tải bảng xếp hạng toàn cầu...
          </p>
        ) : rows.length === 0 ? (
          <p className="text-center text-gray-400 py-8 text-sm">Chưa có dữ liệu người chơi.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-gray-700">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-slate-800 text-gray-300 text-xs uppercase">
                <tr>
                  <th className="py-2.5 px-3">Hạng</th>
                  <th className="py-2.5 px-3">Người chơi & Danh hiệu</th>
                  <th className="py-2.5 px-3 text-center">Huy hiệu</th>
                  <th className="py-2.5 px-3 text-right">Điểm cao nhất</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {rows.map((player, index) => {
                  const isMe =
                    currentUser?.username?.toLowerCase() === player.username?.toLowerCase();
                  const badge = getAchievementById(player.equippedBadge);

                  return (
                    <tr
                      key={`${player.username}-${index}`}
                      className={isMe ? 'bg-blue-900/40 font-bold' : 'hover:bg-slate-800/50'}
                    >
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span>{player.username}</span>
                          {isMe && <span className="text-xs text-blue-400">(Bạn)</span>}
                          {badge && (
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${badge.badgeClass}`}
                            >
                              {badge.icon} {badge.title}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-center text-xs text-purple-300 font-semibold">
                        🏅 {player.achievementsCount || 0}
                      </td>
                      <td className="py-2.5 px-3 text-right text-yellow-400 font-mono font-bold">
                        {player.bestScore.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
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