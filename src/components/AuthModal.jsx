import React, { useState } from 'react';
import { loginUser, registerUser } from '../utils/storage';

export default function AuthModal({ onAuthSuccess, onClose }) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const res = isRegister
      ? registerUser(username, password)
      : loginUser(username, password);

    if (res.success) {
      onAuthSuccess(res.user);
      onClose();
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border-2 border-blue-500 rounded-2xl p-6 w-full max-w-md text-white shadow-2xl">
        <h2 className="text-2xl font-bold text-center text-blue-400 mb-6">
          {isRegister ? 'TẠO TÀI KHOẢN' : 'ĐĂNG NHẬP'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Tên tài khoản</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-gray-600 focus:border-blue-400 outline-none"
              placeholder="Nhập tên người chơi..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Mật khẩu</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-gray-600 focus:border-blue-400 outline-none"
              placeholder="Nhập mật khẩu..."
            />
          </div>

          {error && <p className="text-red-400 text-sm text-center">{error}</p>}

          <button
            type="submit"
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-lg transition"
          >
            {isRegister ? 'ĐĂNG KÝ' : 'ĐĂNG NHẬP'}
          </button>
        </form>

        <div className="mt-4 text-center text-sm text-gray-400">
          {isRegister ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'}{' '}
          <button
            onClick={() => {
              setIsRegister(!isRegister);
              setError('');
            }}
            className="text-blue-400 hover:underline font-semibold"
          >
            {isRegister ? 'Đăng nhập ngay' : 'Đăng ký ngay'}
          </button>
        </div>

        <button
          onClick={onClose}
          className="mt-4 w-full py-2 text-gray-400 hover:text-white text-sm"
        >
          Đóng
        </button>
      </div>
    </div>
  );
}