import React, { useEffect, useRef, useState } from 'react';
import { DIFFICULTY_LIST, DIFFICULTIES } from '../utils/difficulty';
import { sound } from '../utils/sound';

export default function MainMenu({
  onStart,
  difficulty = 'normal',
  setDifficulty,
  activeShip,
  upgrades,
  onOpenShop,
}) {
  const canvasRef = useRef(null);
  const [customBgUrl, setCustomBgUrl] = useState(null);

  const diffCfg = DIFFICULTIES[difficulty] || DIFFICULTIES.normal;
  const totalHp = (activeShip?.hp || 3) + diffCfg.bonusHp;
  const totalDmg = (activeShip?.damage || 1) + (upgrades?.damage || 0) * 0.5;

  // Tự kiểm tra xem trong thư mục public/ có ảnh menu-bg (.jpg / .png / .webp) không
  useEffect(() => {
    let cancelled = false;
    const candidates = ['/menu-bg.jpg', '/menu-bg.png', '/menu-bg.webp'];

    const tryLoad = (index) => {
      if (cancelled || index >= candidates.length) return;
      const img = new Image();
      img.onload = () => {
        if (!cancelled) setCustomBgUrl(candidates[index]);
      };
      img.onerror = () => tryLoad(index + 1);
      img.src = candidates[index];
    };

    tryLoad(0);
    return () => {
      cancelled = true;
    };
  }, []);

  // Vẽ nền vũ trụ động khi chưa có ảnh tùy chỉnh trong public/
  useEffect(() => {
    if (customBgUrl) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animId;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const stars = Array.from({ length: 130 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.8 + 0.5,
      speed: Math.random() * 0.35 + 0.1,
      phase: Math.random() * Math.PI * 2,
    }));

    let shootingStar = null;

    const render = (time) => {
      const w = canvas.width;
      const h = canvas.height;

      // Nền không gian sâu
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#070b1e');
      bg.addColorStop(0.55, '#0f172a');
      bg.addColorStop(1, '#020617');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Dải tinh vân xanh & tím
      const nebula1 = ctx.createRadialGradient(w * 0.2, h * 0.25, 20, w * 0.2, h * 0.25, w * 0.42);
      nebula1.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
      nebula1.addColorStop(0.5, 'rgba(37, 99, 235, 0.1)');
      nebula1.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = nebula1;
      ctx.fillRect(0, 0, w, h);

      const nebula2 = ctx.createRadialGradient(w * 0.82, h * 0.72, 20, w * 0.82, h * 0.72, w * 0.45);
      nebula2.addColorStop(0, 'rgba(168, 85, 247, 0.22)');
      nebula2.addColorStop(0.5, 'rgba(236, 72, 153, 0.08)');
      nebula2.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = nebula2;
      ctx.fillRect(0, 0, w, h);

      // Hành tinh có vành đai ở góc trái trên
      const px = w * 0.16;
      const py = h * 0.24;
      const pr = Math.min(w, h) * 0.09;

      ctx.save();
      const planetGrad = ctx.createRadialGradient(px - pr * 0.3, py - pr * 0.3, pr * 0.1, px, py, pr);
      planetGrad.addColorStop(0, '#60a5fa');
      planetGrad.addColorStop(0.6, '#1d4ed8');
      planetGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = planetGrad;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(px, py);
      ctx.rotate(-0.32);
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.45)';
      ctx.lineWidth = Math.max(4, pr * 0.14);
      ctx.beginPath();
      ctx.ellipse(0, 0, pr * 1.85, pr * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Sao lấp lánh trôi chậm
      stars.forEach((s) => {
        s.y += s.speed;
        if (s.y > h) {
          s.y = -2;
          s.x = Math.random() * w;
        }
        const alpha = 0.35 + 0.65 * Math.abs(Math.sin(time * 0.0018 + s.phase));
        ctx.fillStyle = `rgba(226, 232, 240, ${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Sao băng ngẫu nhiên
      if (!shootingStar && Math.random() < 0.008) {
        shootingStar = {
          x: Math.random() * w * 0.8 + w * 0.1,
          y: Math.random() * h * 0.35,
          vx: 10,
          vy: 4.5,
          life: 28,
        };
      }
      if (shootingStar) {
        ctx.strokeStyle = `rgba(186, 230, 253, ${shootingStar.life / 28})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(shootingStar.x, shootingStar.y);
        ctx.lineTo(shootingStar.x - shootingStar.vx * 4, shootingStar.y - shootingStar.vy * 4);
        ctx.stroke();
        shootingStar.x += shootingStar.vx;
        shootingStar.y += shootingStar.vy;
        shootingStar.life -= 1;
        if (shootingStar.life <= 0) shootingStar = null;
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [customBgUrl]);

  // Bật nhạc nền màn hình chính (tự mở khóa ngay khi bấm chuột/phím)
  useEffect(() => {
    sound.setPaused(false);
    sound.startBGM('menu');

    const unlockAudio = () => {
      sound.init();
      sound.startBGM('menu');
    };

    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });

    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      if (sound.bgmMode === 'menu') {
        sound.stopBGM();
      }
    };
  }, []);

  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center text-white px-4 select-none bg-slate-950 bg-cover bg-center bg-no-repeat overflow-hidden"
      style={customBgUrl ? { backgroundImage: `url('${customBgUrl}')` } : undefined}
    >
      {/* Nền vũ trụ động mặc định nếu chưa có ảnh menu-bg trong public/ */}
      {!customBgUrl && (
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
      )}

      {/* Lớp phủ nhẹ để giữ chữ nổi bật mà không che mất ảnh nền */}
      <div
        className={`absolute inset-0 pointer-events-none ${
          customBgUrl
            ? 'bg-gradient-to-b from-slate-950/45 via-slate-950/30 to-slate-950/60'
            : 'bg-slate-950/20'
        }`}
      />

      {/* Nội dung Menu chính */}
      <div className="relative z-10 w-full flex flex-col items-center justify-center">
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-widest text-blue-400 drop-shadow-[0_0_25px_rgba(59,130,246,0.8)] mb-2 text-center">
          SPACE SHOOTER
        </h1>
        <p className="text-xs sm:text-sm text-slate-200 tracking-widest uppercase mb-7 drop-shadow">
          Galactic Arcade Edition
        </p>

        {/* Chọn độ khó */}
        <div className="mb-6 w-full max-w-md bg-slate-900/70 border border-slate-700/80 rounded-2xl p-4 backdrop-blur-md shadow-2xl">
          <p className="text-center text-xs uppercase tracking-widest text-gray-300 mb-3 font-semibold">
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
                      : 'border-slate-700 bg-slate-950/60 text-gray-400 hover:border-slate-500 hover:text-gray-200'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          <p className="text-center text-xs text-gray-200 mt-3 font-medium">
            {diffCfg.shortDesc}
          </p>
        </div>

        {/* Thông tin phi thuyền đang trang bị */}
        {activeShip && (
          <div className="mb-7 w-full max-w-md bg-slate-900/70 border border-slate-700/70 rounded-xl px-4 py-2.5 flex items-center justify-between gap-3 backdrop-blur-md shadow-xl">
            <div className="text-xs sm:text-sm">
              <div className="font-bold" style={{ color: activeShip.color }}>
                ✈️ {activeShip.name}
              </div>
              <div className="text-gray-300 text-xs mt-0.5">
                ❤️ {totalHp} Máu • 💥 {totalDmg} Sát thương • 💨 {activeShip.speed} Tốc độ
              </div>
            </div>
            <button
              onClick={onOpenShop}
              className="text-xs font-bold px-3 py-1.5 rounded-lg bg-cyan-600/30 hover:bg-cyan-600/50 border border-cyan-500/60 text-cyan-200 transition cursor-pointer shrink-0"
            >
              Đổi tàu
            </button>
          </div>
        )}

        <button
          onClick={onStart}
          className="px-11 py-4 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xl rounded-xl shadow-[0_0_25px_rgba(37,99,235,0.75)] transition transform hover:scale-105 active:scale-95 cursor-pointer"
        >
          BẮT ĐẦU CHƠI
        </button>

        <p className="mt-6 text-gray-200 text-xs sm:text-sm text-center max-w-lg drop-shadow">
          Di chuyển: <span className="text-white font-semibold">WASD / Mũi tên</span> • Bắn:{' '}
          <span className="text-white font-semibold">Space</span> • Bom hạt nhân:{' '}
          <span className="text-yellow-300 font-semibold">E</span> • Tạm dừng:{' '}
          <span className="text-white font-semibold">P</span>
        </p>
      </div>
    </div>
  );
}