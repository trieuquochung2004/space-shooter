import React from 'react';
import { getTop10Leaderboard } from '../utils/storage';

export default function Leaderboard({ currentUser, onClose }) {
  const top10 = getTop10Leaderboard();

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border-2 border-yellow-500 rounded-2xl p-6 w-full max-w-lg text-white shadow-2xl">
        <h2 className="text-2xl font-bold text-center text-yellow-400 mb-4 tracking-wider">
          🏆 BẢNG XẾP HẠNG TOP 10
        </h2>

        {top10.length === 0 ? (
          <p className="text-center text-gray-400 py-8">Chưa có dữ liệu người chơi.</p>
        ) : (
          <div className="overflow-hidden rounded-xl border border-gray-700">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-800 text-gray-300 text-sm">
                <tr>
                  <th className="py-2 px-4">Hạng</th>
                  <th className="py-2 px-4">Người chơi</th>
                  <th className="py-2 px-4 text-right">Điểm cao nhất</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {top10.map((player, index) => {
                  const isMe = currentUser?.username === player.username;
                  return (
                    <tr
                      key={player.username}
                      className={isMe ? 'bg-blue-900/40 font-bold' : 'hover:bg-slate-800/50'}
                    >
                      <td className="py-2 px-4">
                        {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                      </td>
                      <td className="py-2 px-4">
                        {player.username} {isMe && <span className="text-xs text-blue-400">(Bạn)</span>}
                      </td>
                      <td className="py-2 px-4 text-right text-yellow-400 font-mono">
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
          className="mt-6 w-full py-3 bg-gray-700 hover:bg-gray-600 rounded-xl font-bold transition"
        >
          ĐÓNG
        </button>
      </div>
    </div>
  );
}