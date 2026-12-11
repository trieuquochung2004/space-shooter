import React, { useState } from 'react';
import { SHIPS, UPGRADES, buyShip, selectShip, buyUpgrade } from '../utils/storage';

export default function ShopModal({ profile, onProfileChange, onClose }) {
  const [tab, setTab] = useState('ships'); // 'ships' | 'upgrades'
  const [notice, setNotice] = useState('');

  const showTempNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 2000);
  };

  const handleShipAction = (ship) => {
    const owned = profile.ownedShips.includes(ship.id);
    if (owned) {
      const res = selectShip(ship.id);
      if (res.success) {
        onProfileChange(res.profile);
        showTempNotice(`Đã trang bị ${ship.name}!`);
      }
    } else {
      const res = buyShip(ship.id);
      if (res.success) {
        onProfileChange(res.profile);
        showTempNotice(`Mở khóa thành công ${ship.name}!`);
      } else {
        showTempNotice(res.message);
      }
    }
  };

  const handleUpgrade = (upg) => {
    const res = buyUpgrade(upg.id);
    if (res.success) {
      onProfileChange(res.profile);
      showTempNotice(`Đã nâng cấp ${upg.name}!`);
    } else {
      showTempNotice(res.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border-2 border-cyan-500 rounded-2xl p-6 w-full max-w-2xl text-white shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-2xl font-bold text-cyan-400">🚀 HANGAR & CỬA HÀNG</h2>
          <div className="bg-yellow-500/20 border border-yellow-400 px-4 py-1.5 rounded-full font-bold text-yellow-300">
            🪙 {profile.coins.toLocaleString()} Xu
          </div>
        </div>

        {profile.isGuest && (
          <p className="text-xs text-amber-300 bg-amber-950/50 border border-amber-700 rounded-lg px-3 py-2 mb-4">
            Đang ở chế độ Khách. Đăng nhập để gắn Xu & Phi thuyền vào tài khoản riêng của bạn.
          </p>
        )}

        {/* Chuyển Tab */}
        <div className="flex gap-2 mb-5">
          <button
            onClick={() => setTab('ships')}
            className={`flex-1 py-2 rounded-xl font-bold transition ${
              tab === 'ships' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-gray-400 hover:text-white'
            }`}
          >
            ✈️ Chọn Phi Thuyền
          </button>
          <button
            onClick={() => setTab('upgrades')}
            className={`flex-1 py-2 rounded-xl font-bold transition ${
              tab === 'upgrades' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-gray-400 hover:text-white'
            }`}
          >
            ⚡ Nâng Cấp Vĩnh Viễn
          </button>
        </div>

        {notice && (
          <div className="mb-4 text-center text-sm font-semibold text-cyan-300 bg-cyan-950/70 py-2 rounded-lg">
            {notice}
          </div>
        )}

        {/* Danh sách Phi thuyền */}
        {tab === 'ships' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {SHIPS.map((ship) => {
              const owned = profile.ownedShips.includes(ship.id);
              const equipped = profile.selectedShip === ship.id;

              return (
                <div
                  key={ship.id}
                  className={`p-4 rounded-xl border-2 transition ${
                    equipped
                      ? 'bg-cyan-950/50 border-cyan-400'
                      : 'bg-slate-800/80 border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-lg" style={{ color: ship.color }}>
                      {ship.name}
                    </span>
                    {equipped && (
                      <span className="text-xs bg-cyan-600 px-2 py-0.5 rounded font-semibold">
                        Đang dùng
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-300 mb-3">{ship.desc}</p>

                  <div className="text-xs text-gray-300 space-y-1 mb-4">
                    <div>❤️ Máu: <strong>{ship.hp}</strong> | 💥 Sát thương: <strong>{ship.damage}</strong></div>
                    <div>💨 Tốc độ: <strong>{ship.speed}</strong> | 🔥 Nhịp bắn: <strong>{Math.round(60 / ship.fireCooldown)}/s</strong></div>
                  </div>

                  <button
                    onClick={() => handleShipAction(ship)}
                    disabled={equipped}
                    className={`w-full py-2 rounded-lg font-bold text-sm transition ${
                      equipped
                        ? 'bg-slate-700 text-gray-400 cursor-default'
                        : owned
                        ? 'bg-blue-600 hover:bg-blue-500 text-white'
                        : profile.coins >= ship.price
                        ? 'bg-yellow-600 hover:bg-yellow-500 text-white'
                        : 'bg-slate-700 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    {equipped
                      ? 'ĐANG TRANG BỊ'
                      : owned
                      ? 'CHỌN PHI THUYỀN'
                      : `MUA (${ship.price} XU)`}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Danh sách Nâng cấp */}
        {tab === 'upgrades' && (
          <div className="space-y-3">
            {UPGRADES.map((upg) => {
              const lv = profile.upgrades[upg.id] || 0;
              const isMax = lv >= upg.maxLevel;
              const price = upg.basePrice * (lv + 1);

              return (
                <div
                  key={upg.id}
                  className="p-4 rounded-xl bg-slate-800/80 border border-slate-700 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <div className="font-bold text-base text-white">
                      {upg.name}{' '}
                      <span className="text-cyan-400 text-sm">
                        (Cấp {lv}/{upg.maxLevel})
                      </span>
                    </div>
                    <p className="text-xs text-gray-400">{upg.desc}</p>
                    <div className="flex gap-1 mt-2">
                      {Array.from({ length: upg.maxLevel }).map((_, i) => (
                        <span
                          key={i}
                          className={`h-2 w-7 rounded-full ${
                            i < lv ? 'bg-cyan-400' : 'bg-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => handleUpgrade(upg)}
                    disabled={isMax || profile.coins < price}
                    className={`px-4 py-2 rounded-lg font-bold text-sm transition ${
                      isMax
                        ? 'bg-emerald-800/60 text-emerald-300 cursor-default'
                        : profile.coins >= price
                        ? 'bg-yellow-600 hover:bg-yellow-500 text-white'
                        : 'bg-slate-700 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    {isMax ? 'TỐI ĐA' : `NÂNG CẤP (${price} XU)`}
                  </button>
                </div>
              );
            })}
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