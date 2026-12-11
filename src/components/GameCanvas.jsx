import React, { useEffect, useRef, useState } from 'react';
import { sound } from '../utils/sound';

const TRIPLE_DURATION = 360; // 6 giây (60fps)
const DOUBLE_DURATION = 480; // 8 giây (60fps)
const INVULN_DURATION = 90;  // 1.5 giây bất tử sau khi trúng đạn

export default function GameCanvas({
  onGameOver,
  onRestart,
  onBackToMenu,
  setScore,
  setHp,
  setHudStats,
  shipConfig,
  upgrades,
  difficultyConfig,
  ultTriggerRef,
  pauseTriggerRef,
}) {
  const canvasRef = useRef(null);
  const [isPaused, setIsPaused] = useState(false);
  const [ultReadyMobile, setUltReadyMobile] = useState(false);

  const touchControls = useRef({ left: false, right: false, shoot: false });
  const onGameOverRef = useRef(onGameOver);
  onGameOverRef.current = onGameOver;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const shipImg = new Image();
    shipImg.src = '/ship.png';

    sound.setPaused(false);
    sound.startBGM('normal');

    const maxHp = shipConfig.hp + (difficultyConfig.bonusHp || 0);
    const bulletDamage = shipConfig.damage + (upgrades.damage || 0) * 0.5;
    const fireCooldownMax = Math.max(
      5,
      Math.round(shipConfig.fireCooldown * Math.pow(0.9, upgrades.fireRate || 0))
    );
    const magnetRadius = (upgrades.magnet || 0) > 0 ? 95 + upgrades.magnet * 55 : 0;

    let score = 0;
    let hp = maxHp;
    let level = 1;
    let runCoins = 0;
    let combo = 0;
    let comboTimer = 0;
    let ultCharge = 0;
    let isGameOver = false;
    let paused = false;

    // Thống kê trận đấu cho Huy hiệu & Lịch sử 5 trận
    let bossesDefeated = 0;
    let maxCombo = 0;
    let tookDamage = false;
    let flawlessLv5 = false;

    // Boss nhiều cấp + Cảnh báo Boss
    let boss = null;
    let bossTier = 1;
    let nextBossScore = 1000;
    let bossWarningTimer = 0;

    // Hiệu ứng Game Juice
    let shakeIntensity = 0;
    let hitstopFrames = 0;
    let flashAlpha = 0;
    let damageFlashAlpha = 0;
    let shockwaves = [];
    let floatingTexts = [];
    let particles = [];

    const addShake = (amount) => {
      shakeIntensity = Math.min(22, Math.max(shakeIntensity, amount));
    };

    // Nền sao 3 lớp Parallax (xa - trung - gần)
    const stars = [
      ...Array.from({ length: 45 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: 1.1,
        speed: 0.45,
        alpha: 0.35,
        color: '#94a3b8',
      })),
      ...Array.from({ length: 35 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: 1.8,
        speed: 1.25,
        alpha: 0.65,
        color: '#e2e8f0',
      })),
      ...Array.from({ length: 18 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: 2.5,
        speed: 2.4,
        alpha: 0.9,
        color: '#bae6fd',
      })),
    ];

    const player = {
      x: canvas.width / 2 - 24,
      y: canvas.height - 125,
      width: 48,
      height: 48,
      speed: shipConfig.speed,
      fireCooldown: 0,
      tripleShotTimer: 0,
      doubleScoreTimer: 0,
      shield: false,
      invulnFrames: 0,
    };

    let bullets = [];
    let enemies = [];
    let enemyBullets = [];
    let powerUps = [];
    let coins = [];

    const keys = {};
    let spawnTimer = 0;
    let hudTick = 0;
    let prevBuffActive = false;
    let animId;

    const getComboMultiplier = (c) => {
      if (c >= 20) return 5;
      if (c >= 10) return 3;
      if (c >= 5) return 2;
      return 1;
    };

    const syncHud = () => {
      setScore(score);
      setHp(hp);
      setUltReadyMobile(ultCharge >= 100);
      setHudStats({
        level,
        coins: runCoins,
        combo,
        comboMult: getComboMultiplier(combo),
        ultCharge,
        buffs: {
          tripleSec: player.tripleShotTimer / 60,
          tripleRatio: player.tripleShotTimer / TRIPLE_DURATION,
          doubleSec: player.doubleScoreTimer / 60,
          doubleRatio: player.doubleScoreTimer / DOUBLE_DURATION,
          shield: player.shield,
        },
      });
    };
    syncHud();

    const togglePause = () => {
      if (isGameOver) return;
      paused = !paused;
      sound.setPaused(paused);
      setIsPaused(paused);
    };

    if (pauseTriggerRef) {
      pauseTriggerRef.current = togglePause;
    }

    const addFloatingText = (x, y, text, color = '#fff', size = 16) => {
      floatingTexts.push({ x, y, text, color, size, life: 52, maxLife: 52, vy: -1.35 });
    };

    const spawnExplosion = (x, y, color, count = 12, speedScale = 1) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (Math.random() * 3.8 + 1) * speedScale;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 22 + Math.random() * 16,
          maxLife: 38,
          color,
          size: Math.random() * 3.2 + 1.8,
        });
      }
    };

    const dropCoins = (x, y, count, baseValue) => {
      const value = Math.max(1, Math.round(baseValue * (difficultyConfig.coinMult || 1)));
      for (let i = 0; i < count; i++) {
        coins.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 3.4,
          vy: -1.6 - Math.random() * 2,
          radius: 9,
          value,
        });
      }
    };

    const maybeDropPowerUp = (x, y, force = false) => {
      if (!force && Math.random() > 0.16) return;
      const types = ['P', 'S', 'H', 'X'];
      const type = types[Math.floor(Math.random() * types.length)];
      powerUps.push({ x, y, size: 26, type, vy: 2.3 });
    };

    const addScoreWithCombo = (basePoints, x, y) => {
      combo += 1;
      if (combo > maxCombo) maxCombo = combo;
      comboTimer = 180;
      const comboMult = getComboMultiplier(combo);
      const itemMult = player.doubleScoreTimer > 0 ? 2 : 1;
      const diffMult = difficultyConfig.scoreMult || 1;
      const total = Math.round(basePoints * comboMult * itemMult * diffMult);
      score += total;

      const newLevel = Math.floor(score / 1000) + 1;
      if (newLevel > level) {
        level = newLevel;
        if (level >= 5 && !tookDamage) flawlessLv5 = true;
        sound.playLevelUp();
        addFloatingText(canvas.width / 2, 135, `⬆️ LEVEL UP! CẤP ${level}`, '#a78bfa', 22);
      }

      const label = comboMult > 1 ? `+${total} (x${comboMult})` : `+${total}`;
      addFloatingText(x, y, label, comboMult >= 3 ? '#facc15' : '#e2e8f0', comboMult >= 3 ? 18 : 14);
    };

    const handleBossDefeated = () => {
      if (!boss) return;
      bossesDefeated += 1;
      const bx = boss.x + boss.width / 2;
      const by = boss.y + boss.height / 2;
      const reward = 500 * bossTier;

      sound.playExplosion(true);
      sound.startBGM('normal');
      addShake(16);
      hitstopFrames = 6;
      flashAlpha = 0.4;

      spawnExplosion(bx, by, '#f97316', 35, 1.5);
      spawnExplosion(bx, by, '#fde047', 25, 1.1);
      addScoreWithCombo(reward, bx, by);
      dropCoins(bx, by, 8 + bossTier * 2, 15);
      maybeDropPowerUp(bx, by, true);
      ultCharge = Math.min(100, ultCharge + 30);

      addFloatingText(bx, by - 30, `🏆 HẠ BOSS CẤP ${bossTier}!`, '#facc15', 24);

      boss = null;
      bossTier += 1;
      nextBossScore = score + 2500 + bossTier * 500;
      syncHud();
    };

    const triggerUltimate = () => {
      if (isGameOver || paused || ultCharge < 100) return;

      ultCharge = 0;
      flashAlpha = 0.7;
      addShake(14);
      hitstopFrames = 4;
      sound.playUlt();

      shockwaves.push({
        x: player.x + player.width / 2,
        y: player.y + player.height / 2,
        radius: 20,
        maxRadius: Math.max(canvas.width, canvas.height) * 1.15,
        alpha: 1,
      });

      enemyBullets = [];

      enemies.forEach((en) => {
        const cx = en.x + en.width / 2;
        const cy = en.y + en.height / 2;
        spawnExplosion(cx, cy, '#38bdf8', 10, 1.2);
        addScoreWithCombo(en.points, cx, cy);
        if (Math.random() < 0.7) dropCoins(cx, cy, 1, en.type === 'normal' ? 5 : 10);
      });
      enemies = [];

      if (boss) {
        const ultDmg = 25 + (upgrades.damage || 0) * 6;
        boss.hp -= ultDmg;
        boss.hitFlash = 8;
        addFloatingText(boss.x + boss.width / 2, boss.y + 20, `-${ultDmg} ULT!`, '#f87171', 22);
        if (boss.hp <= 0) {
          handleBossDefeated();
        }
      }

      addFloatingText(player.x + 24, player.y - 20, '💣 BOM HẠT NHÂN!', '#fde047', 20);
      syncHud();
    };

    if (ultTriggerRef) {
      ultTriggerRef.current = triggerUltimate;
    }

    const damagePlayer = () => {
      if (player.invulnFrames > 0 || isGameOver) return;

      if (player.shield) {
        player.shield = false;
        player.invulnFrames = 55;
        sound.playShieldBreak();
        addShake(7);
        spawnExplosion(player.x + 24, player.y + 24, '#38bdf8', 16, 1.1);
        addFloatingText(player.x + 24, player.y - 12, '🛡️ KHIÊN ĐÃ CHẶN!', '#38bdf8', 16);
        syncHud();
        return;
      }

      hp -= 1;
      tookDamage = true;
      combo = 0;
      comboTimer = 0;
      player.invulnFrames = INVULN_DURATION;
      damageFlashAlpha = 0.55;
      addShake(11);
      hitstopFrames = 4;
      sound.playPlayerHit();
      spawnExplosion(player.x + 24, player.y + 24, '#ef4444', 22, 1.2);
      syncHud();

      if (hp <= 0) {
        isGameOver = true;
        sound.stopBGM();
        sound.playGameOver();
        onGameOverRef.current(score, runCoins, {
          bossesDefeated,
          maxCombo,
          levelReached: level,
          flawlessLv5,
          difficultyId: difficultyConfig.id,
          shipId: shipConfig.id,
        });
      }
    };

    const spawnBoss = () => {
      const bossMaxHp = Math.round((35 + (bossTier - 1) * 30) * (difficultyConfig.bossHpMult || 1));
      boss = {
        x: canvas.width / 2 - 70,
        y: -120,
        targetY: 82,
        width: 140,
        height: 90,
        hp: bossMaxHp,
        maxHp: bossMaxHp,
        vx: (2.2 + bossTier * 0.45) * (difficultyConfig.enemySpeedMult || 1),
        shootTimer: 55,
        tier: bossTier,
        hitFlash: 0,
      };
      sound.startBGM('boss');
      addShake(7);
    };

    const spawnEnemy = () => {
      const rand = Math.random();
      let type = 'normal';
      if (level >= 2 && rand > 0.72) type = 'zigzag';
      else if (rand > 0.48) type = 'fast';

      const baseHp = type === 'normal' ? 1 + Math.floor(level / 4) : 1 + Math.floor(level / 3);
      const speedBoost = (1 + (level - 1) * 0.08) * (difficultyConfig.enemySpeedMult || 1);
      const size = type === 'fast' ? 36 : type === 'zigzag' ? 42 : 44;
      const radius = size / 2;

      const vertexCount = type === 'zigzag' ? 7 : 9;
      const vertices = Array.from({ length: vertexCount }, (_, idx) => {
        const a = (idx / vertexCount) * Math.PI * 2;
        const r = radius * (0.72 + Math.random() * 0.34);
        return { x: Math.cos(a) * r, y: Math.sin(a) * r };
      });

      const craters = Array.from({ length: 2 + Math.floor(Math.random() * 2) }, () => ({
        x: (Math.random() - 0.5) * radius * 0.85,
        y: (Math.random() - 0.5) * radius * 0.85,
        r: radius * (0.14 + Math.random() * 0.14),
      }));

      const xPos = Math.random() * (canvas.width - size);
      enemies.push({
        x: xPos,
        y: -size - 10,
        baseX: xPos,
        width: size,
        height: size,
        type,
        hp: baseHp,
        vy: (type === 'fast' ? 4.4 : type === 'zigzag' ? 2.6 : 2.1) * speedBoost,
        angle: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() > 0.5 ? 1 : -1) * (type === 'fast' ? 0.09 : 0.035),
        vertices,
        craters,
        hitFlash: 0,
        points: type === 'fast' ? 25 : type === 'zigzag' ? 35 : 15,
      });
    };

    const shootPlayerBullets = () => {
      sound.playShoot(shipConfig.id === 'titan' || shipConfig.doubleShot);
      const cx = player.x + player.width / 2;
      const topY = player.y;

      const makeBullet = (x, vx, vy = -11.5) => ({
        x,
        y: topY,
        width: 5,
        height: 16,
        vx,
        vy,
        damage: bulletDamage,
        color: shipConfig.bulletColor,
      });

      if (player.tripleShotTimer > 0) {
        bullets.push(makeBullet(cx - 2, 0));
        bullets.push(makeBullet(cx - 12, -2.2));
        bullets.push(makeBullet(cx + 8, 2.2));
        if (shipConfig.doubleShot) {
          bullets.push(makeBullet(cx - 20, -4.2));
          bullets.push(makeBullet(cx + 16, 4.2));
        }
      } else if (shipConfig.doubleShot) {
        bullets.push(makeBullet(cx - 12, 0));
        bullets.push(makeBullet(cx + 8, 0));
      } else {
        bullets.push(makeBullet(cx - 2, 0));
      }
    };

    const isColliding = (a, b) =>
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y;

    const handleKeyDown = (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.key === 'p' || e.key === 'P') {
        togglePause();
        return;
      }
      if (e.key === 'e' || e.key === 'E') {
        triggerUltimate();
        return;
      }
      keys[e.code] = true;
    };

    const handleKeyUp = (e) => {
      keys[e.code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const drawPlayerShip = () => {
      const cx = player.x + player.width / 2;
      const cy = player.y + player.height / 2;

      ctx.save();

      // Hiệu ứng nhấp nháy trong 1.5s bất tử sau khi mất máu
      if (player.invulnFrames > 0) {
        ctx.globalAlpha = Math.floor(player.invulnFrames / 5) % 2 === 0 ? 0.35 : 0.95;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(cx, cy, 30, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Khiên năng lượng
      if (player.shield) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, 34, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Lửa động cơ
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.moveTo(cx - 7, player.y + player.height - 2);
      ctx.lineTo(cx + 7, player.y + player.height - 2);
      ctx.lineTo(cx, player.y + player.height + 11 + Math.random() * 9);
      ctx.closePath();
      ctx.fill();

      if (shipConfig.id === 'classic' && shipImg.complete && shipImg.naturalWidth > 0) {
        ctx.drawImage(shipImg, player.x, player.y, player.width, player.height);
        ctx.restore();
        return;
      }

      ctx.fillStyle = shipConfig.color;
      ctx.beginPath();
      if (shipConfig.id === 'titan') {
        ctx.moveTo(cx, player.y);
        ctx.lineTo(player.x + player.width, player.y + 22);
        ctx.lineTo(player.x + player.width - 4, player.y + player.height);
        ctx.lineTo(player.x + 4, player.y + player.height);
        ctx.lineTo(player.x, player.y + 22);
      } else if (shipConfig.id === 'phantom') {
        ctx.moveTo(cx, player.y - 4);
        ctx.lineTo(player.x + player.width + 2, player.y + player.height);
        ctx.lineTo(cx, player.y + player.height - 12);
        ctx.lineTo(player.x - 2, player.y + player.height);
      } else {
        ctx.moveTo(cx, player.y);
        ctx.lineTo(player.x + player.width, player.y + player.height);
        ctx.lineTo(cx, player.y + player.height - 10);
        ctx.lineTo(player.x, player.y + player.height);
      }
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, cy + 2, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const update = () => {
      // Suy giảm mượt độ rung & chớp màn hình (kể cả khi đang Hitstop)
      shakeIntensity *= 0.86;
      if (shakeIntensity < 0.25) shakeIntensity = 0;
      if (flashAlpha > 0) flashAlpha = Math.max(0, flashAlpha - 0.04);
      if (damageFlashAlpha > 0) damageFlashAlpha = Math.max(0, damageFlashAlpha - 0.025);

      if (hitstopFrames > 0) {
        hitstopFrames -= 1;
        return;
      }

      // Sao Parallax 3 lớp
      const starBoost = boss ? 1.5 : 1;
      stars.forEach((s) => {
        s.y += s.speed * starBoost;
        if (s.y > canvas.height) {
          s.y = -4;
          s.x = Math.random() * canvas.width;
        }
      });

      if (player.fireCooldown > 0) player.fireCooldown -= 1;
      if (player.tripleShotTimer > 0) player.tripleShotTimer -= 1;
      if (player.doubleScoreTimer > 0) player.doubleScoreTimer -= 1;
      if (player.invulnFrames > 0) player.invulnFrames -= 1;

      // Đồng bộ thanh đếm ngược Power-Up (kể cả thời điểm vừa về 0)
      const isBuffActive = player.tripleShotTimer > 0 || player.doubleScoreTimer > 0;
      hudTick += 1;
      if ((isBuffActive && hudTick % 6 === 0) || (prevBuffActive && !isBuffActive)) {
        syncHud();
      }
      prevBuffActive = isBuffActive;

      if (comboTimer > 0) {
        comboTimer -= 1;
        if (comboTimer === 0 && combo > 0) {
          combo = 0;
          syncHud();
        }
      }

      // Di chuyển tàu
      const moveLeft = keys['ArrowLeft'] || keys['KeyA'] || touchControls.current.left;
      const moveRight = keys['ArrowRight'] || keys['KeyD'] || touchControls.current.right;
      const moveUp = keys['ArrowUp'] || keys['KeyW'];
      const moveDown = keys['ArrowDown'] || keys['KeyS'];
      const shooting = keys['Space'] || touchControls.current.shoot;

      if (moveLeft) player.x -= player.speed;
      if (moveRight) player.x += player.speed;
      if (moveUp) player.y -= player.speed;
      if (moveDown) player.y += player.speed;

      player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
      player.y = Math.max(70, Math.min(canvas.height - player.height - 15, player.y));

      if (shooting && player.fireCooldown <= 0) {
        shootPlayerBullets();
        player.fireCooldown = fireCooldownMax;
      }

      // Cảnh báo Boss & gọi Boss
      if (!boss && bossWarningTimer === 0 && score >= nextBossScore) {
        bossWarningTimer = 110;
        sound.playBossWarning();
        addShake(5);
      }

      if (bossWarningTimer > 0) {
        bossWarningTimer -= 1;
        if (bossWarningTimer === 0) {
          spawnBoss();
        }
      }

      // Sinh thiên thạch
      spawnTimer += 1;
      const baseInterval = Math.max(18, 52 - level * 3);
      const spawnInterval = Math.max(14, Math.round(baseInterval / (difficultyConfig.spawnRateMult || 1)));
      if (bossWarningTimer === 0) {
        if (spawnTimer >= spawnInterval && !boss) {
          spawnEnemy();
          spawnTimer = 0;
        } else if (boss && spawnTimer >= 115) {
          spawnEnemy();
          spawnTimer = 0;
        }
      }

      bullets = bullets.filter((b) => {
        b.x += b.vx;
        b.y += b.vy;
        return b.y > -20 && b.x > -20 && b.x < canvas.width + 20;
      });

      // Cập nhật thiên thạch
      for (let i = enemies.length - 1; i >= 0; i--) {
        const en = enemies[i];
        en.y += en.vy;
        en.rotation += en.rotSpeed;
        if (en.hitFlash > 0) en.hitFlash -= 1;

        if (en.type === 'zigzag') {
          en.angle += 0.08;
          en.x = Math.max(0, Math.min(canvas.width - en.width, en.baseX + Math.sin(en.angle) * 65));
        }

        if (en.y > canvas.height + 50) {
          enemies.splice(i, 1);
          continue;
        }

        if (isColliding(player, en)) {
          enemies.splice(i, 1);
          damagePlayer();
          continue;
        }

        for (let j = bullets.length - 1; j >= 0; j--) {
          if (isColliding(bullets[j], en)) {
            en.hp -= bullets[j].damage;
            en.hitFlash = 4;
            bullets.splice(j, 1);

            if (en.hp <= 0) {
              const cx = en.x + en.width / 2;
              const cy = en.y + en.height / 2;
              sound.playExplosion(false);
              addShake(2.2);
              spawnExplosion(cx, cy, en.type === 'zigzag' ? '#c084fc' : '#f97316', 12);
              addScoreWithCombo(en.points, cx, cy);

              ultCharge = Math.min(100, ultCharge + (en.type === 'normal' ? 6 : 10));

              if (Math.random() < (en.type === 'normal' ? 0.6 : 0.85)) {
                dropCoins(cx, cy, 1, en.type === 'normal' ? 5 : 10);
              }
              maybeDropPowerUp(cx, cy);

              enemies.splice(i, 1);
              syncHud();
            } else {
              sound.playHitArmor();
              spawnExplosion(en.x + en.width / 2, en.y + en.height / 2, '#e2e8f0', 4, 0.7);
            }
            break;
          }
        }
      }

      // Cập nhật Boss
      if (boss) {
        if (boss.hitFlash > 0) boss.hitFlash -= 1;

        if (boss.y < boss.targetY) {
          boss.y += 2.6;
        } else {
          boss.x += boss.vx;
          if (boss.x <= 15 || boss.x + boss.width >= canvas.width - 15) {
            boss.vx *= -1;
          }

          boss.shootTimer -= 1;
          if (boss.shootTimer <= 0) {
            const bx = boss.x + boss.width / 2;
            const by = boss.y + boss.height;
            const fireMult = difficultyConfig.bossFireRateMult || 1;

            if (boss.tier === 1) {
              enemyBullets.push({ x: bx - 4, y: by, width: 8, height: 14, vx: 0, vy: 5.5 });
              enemyBullets.push({ x: bx - 30, y: by - 10, width: 8, height: 14, vx: -1.4, vy: 5 });
              enemyBullets.push({ x: bx + 22, y: by - 10, width: 8, height: 14, vx: 1.4, vy: 5 });
              boss.shootTimer = Math.round(58 / fireMult);
            } else if (boss.tier === 2) {
              [-2.6, -1.2, 0, 1.2, 2.6].forEach((vx) => {
                enemyBullets.push({ x: bx - 4, y: by, width: 9, height: 14, vx, vy: 5.4 });
              });
              boss.shootTimer = Math.round(50 / fireMult);
            } else {
              [-3, -1.5, 0, 1.5, 3].forEach((vx) => {
                enemyBullets.push({ x: bx - 4, y: by, width: 9, height: 14, vx, vy: 5.8 });
              });
              const dx = player.x + 24 - bx;
              const dy = player.y + 24 - by;
              const dist = Math.hypot(dx, dy) || 1;
              enemyBullets.push({
                x: bx - 5,
                y: by,
                width: 11,
                height: 11,
                vx: (dx / dist) * 6.5,
                vy: (dy / dist) * 6.5,
                aimed: true,
              });
              boss.shootTimer = Math.max(26, Math.round((48 - boss.tier * 2) / fireMult));
            }
          }
        }

        if (isColliding(player, boss)) {
          damagePlayer();
        }

        for (let j = bullets.length - 1; j >= 0; j--) {
          if (boss && isColliding(bullets[j], boss)) {
            boss.hp -= bullets[j].damage;
            boss.hitFlash = 4;
            ultCharge = Math.min(100, ultCharge + 1);
            sound.playHitArmor();
            spawnExplosion(bullets[j].x, bullets[j].y, '#fde047', 4, 0.8);
            bullets.splice(j, 1);

            if (boss.hp <= 0) {
              handleBossDefeated();
            } else {
              syncHud();
            }
          }
        }
      }

      // Đạn Boss
      for (let i = enemyBullets.length - 1; i >= 0; i--) {
        const eb = enemyBullets[i];
        eb.x += eb.vx;
        eb.y += eb.vy;
        if (eb.y > canvas.height + 20 || eb.x < -20 || eb.x > canvas.width + 20) {
          enemyBullets.splice(i, 1);
          continue;
        }
        if (isColliding(player, eb)) {
          enemyBullets.splice(i, 1);
          damagePlayer();
        }
      }

      // Xu & Nam châm hút Xu
      const px = player.x + player.width / 2;
      const py = player.y + player.height / 2;

      for (let i = coins.length - 1; i >= 0; i--) {
        const c = coins[i];
        c.vy = Math.min(c.vy + 0.08, 3.2);

        if (magnetRadius > 0) {
          const dx = px - c.x;
          const dy = py - c.y;
          const dist = Math.hypot(dx, dy);
          if (dist < magnetRadius && dist > 1) {
            c.x += (dx / dist) * 6.8;
            c.y += (dy / dist) * 6.8;
          } else {
            c.x += c.vx;
            c.y += c.vy;
          }
        } else {
          c.x += c.vx;
          c.y += c.vy;
        }
        c.vx *= 0.96;

        if (c.y > canvas.height + 30) {
          coins.splice(i, 1);
          continue;
        }

        if (Math.hypot(px - c.x, py - c.y) < 32) {
          runCoins += c.value;
          sound.playCoin(combo);
          addFloatingText(c.x, c.y, `+${c.value} Xu`, '#fde047', 14);
          coins.splice(i, 1);
          syncHud();
        }
      }

      // Vật phẩm hỗ trợ (P, S, H, X)
      for (let i = powerUps.length - 1; i >= 0; i--) {
        const p = powerUps[i];
        if (magnetRadius > 0) {
          const dx = px - (p.x + p.size / 2);
          const dy = py - (p.y + p.size / 2);
          const dist = Math.hypot(dx, dy);
          if (dist < magnetRadius && dist > 1) {
            p.x += (dx / dist) * 5.2;
            p.y += (dy / dist) * 5.2;
          } else {
            p.y += p.vy;
          }
        } else {
          p.y += p.vy;
        }

        if (p.y > canvas.height + 30) {
          powerUps.splice(i, 1);
          continue;
        }

        if (isColliding(player, { x: p.x, y: p.y, width: p.size, height: p.size })) {
          sound.playPowerUp();
          if (p.type === 'P') {
            player.tripleShotTimer = TRIPLE_DURATION;
            addFloatingText(px, py - 15, '🔫 ĐẠN CHÙM 6s!', '#38bdf8', 16);
          } else if (p.type === 'S') {
            player.shield = true;
            addFloatingText(px, py - 15, '🛡️ KHIÊN NĂNG LƯỢNG!', '#60a5fa', 16);
          } else if (p.type === 'H') {
            hp = Math.min(maxHp, hp + 1);
            addFloatingText(px, py - 15, '❤️ +1 MÁU!', '#4ade80', 16);
          } else if (p.type === 'X') {
            player.doubleScoreTimer = DOUBLE_DURATION;
            addFloatingText(px, py - 15, '✨ x2 ĐIỂM 8s!', '#facc15', 16);
          }
          powerUps.splice(i, 1);
          syncHud();
        }
      }

      shockwaves = shockwaves.filter((sw) => {
        sw.radius += 28;
        sw.alpha = Math.max(0, 1 - sw.radius / sw.maxRadius);
        return sw.radius < sw.maxRadius;
      });

      particles = particles.filter((pt) => {
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life -= 1;
        return pt.life > 0;
      });

      floatingTexts = floatingTexts.filter((ft) => {
        ft.y += ft.vy;
        ft.life -= 1;
        return ft.life > 0;
      });
    };

    const draw = () => {
      const now = performance.now();
      ctx.save();

      // Rung màn hình mượt
      if (shakeIntensity > 0) {
        const dx = (Math.random() - 0.5) * shakeIntensity * 2;
        const dy = (Math.random() - 0.5) * shakeIntensity * 2;
        ctx.translate(dx, dy);
      }

      // Nền không gian + Tinh vân nhẹ (chuyển ánh đỏ khi có Boss)
      const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      bgGrad.addColorStop(0, boss || bossWarningTimer > 0 ? '#1b0b18' : '#060a14');
      bgGrad.addColorStop(1, '#090e1c');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(-30, -30, canvas.width + 60, canvas.height + 60);

      // Sao 3 lớp Parallax
      stars.forEach((s) => {
        ctx.fillStyle = s.color;
        ctx.globalAlpha = s.alpha;
        ctx.fillRect(s.x, s.y, s.size, s.size);
      });
      ctx.globalAlpha = 1;

      // Sóng xung kích Bom hạt nhân
      shockwaves.forEach((sw) => {
        ctx.save();
        ctx.strokeStyle = `rgba(56, 189, 248, ${sw.alpha})`;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // Đạn người chơi
      bullets.forEach((b) => {
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x, b.y, b.width, b.height);
      });

      // Thiên thạch / đá xoay + Hit-Flash
      enemies.forEach((en) => {
        const cx = en.x + en.width / 2;
        const cy = en.y + en.height / 2;

        ctx.save();
        ctx.translate(cx, cy);

        if (en.type === 'fast') {
          const flameGrad = ctx.createLinearGradient(0, 0, 0, -en.height * 1.4);
          flameGrad.addColorStop(0, 'rgba(251, 146, 60, 0.9)');
          flameGrad.addColorStop(0.5, 'rgba(239, 68, 68, 0.5)');
          flameGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
          ctx.fillStyle = flameGrad;
          ctx.beginPath();
          ctx.moveTo(-en.width * 0.32, 0);
          ctx.lineTo(en.width * 0.32, 0);
          ctx.lineTo(0, -en.height * 1.35 - Math.random() * 10);
          ctx.closePath();
          ctx.fill();
        }

        ctx.rotate(en.rotation);

        const palette =
          en.hitFlash > 0
            ? { fill: '#ffffff', stroke: '#fde047', crater: '#cbd5e1' }
            : en.type === 'fast'
            ? { fill: '#7c2d12', stroke: '#fb923c', crater: '#431407' }
            : en.type === 'zigzag'
            ? { fill: '#4c1d95', stroke: '#c084fc', crater: '#2e1065' }
            : { fill: '#64748b', stroke: '#cbd5e1', crater: '#334155' };

        ctx.fillStyle = palette.fill;
        ctx.strokeStyle = palette.stroke;
        ctx.lineWidth = 2;
        ctx.beginPath();
        en.vertices.forEach((v, idx) => {
          if (idx === 0) ctx.moveTo(v.x, v.y);
          else ctx.lineTo(v.x, v.y);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = palette.crater;
        en.craters.forEach((cr) => {
          ctx.beginPath();
          ctx.arc(cr.x, cr.y, cr.r, 0, Math.PI * 2);
          ctx.fill();
        });

        ctx.restore();
      });

      // Boss theo từng cấp + Hit-Flash
      if (boss) {
        const bx = boss.x + boss.width / 2;
        const by = boss.y + boss.height / 2;
        const t = now * 0.005;
        const flashing = boss.hitFlash > 0;

        ctx.save();

        if (boss.tier === 1) {
          ctx.fillStyle = flashing ? '#ffffff' : '#991b1b';
          ctx.strokeStyle = '#f87171';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(boss.x + 25, boss.y + 15);
          ctx.lineTo(boss.x - 10, boss.y + 45);
          ctx.lineTo(boss.x + 15, boss.y + 82);
          ctx.lineTo(boss.x + 40, boss.y + 65);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(boss.x + boss.width - 25, boss.y + 15);
          ctx.lineTo(boss.x + boss.width + 10, boss.y + 45);
          ctx.lineTo(boss.x + boss.width - 15, boss.y + 82);
          ctx.lineTo(boss.x + boss.width - 40, boss.y + 65);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = flashing ? '#fef08a' : '#dc2626';
          ctx.beginPath();
          ctx.moveTo(bx - 42, boss.y + 5);
          ctx.lineTo(bx + 42, boss.y + 5);
          ctx.lineTo(bx + 56, by);
          ctx.lineTo(bx + 35, boss.y + boss.height - 6);
          ctx.lineTo(bx - 35, boss.y + boss.height - 6);
          ctx.lineTo(bx - 56, by);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#475569';
          ctx.fillRect(bx - 30, boss.y + boss.height - 8, 12, 12);
          ctx.fillRect(bx + 18, boss.y + boss.height - 8, 12, 12);

          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.moveTo(bx - 32, boss.y + 30);
          ctx.lineTo(bx - 10, boss.y + 38);
          ctx.lineTo(bx - 28, boss.y + 46);
          ctx.closePath();
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(bx + 32, boss.y + 30);
          ctx.lineTo(bx + 10, boss.y + 38);
          ctx.lineTo(bx + 28, boss.y + 46);
          ctx.closePath();
          ctx.fill();
        } else if (boss.tier === 2) {
          ctx.strokeStyle = flashing ? '#ffffff' : '#a855f7';
          ctx.lineWidth = 7;
          ctx.lineCap = 'round';
          for (let i = 0; i < 6; i++) {
            const startX = boss.x + 20 + i * 20;
            const startY = boss.y + 55;
            const sway = Math.sin(t * 2 + i * 1.1) * 14;
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.quadraticCurveTo(startX + sway, startY + 22, startX - sway * 0.7, startY + 42);
            ctx.stroke();
          }

          ctx.fillStyle = flashing ? '#f5d0fe' : '#6b21a8';
          ctx.strokeStyle = '#d8b4fe';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(bx, boss.y + 38, 60, 36, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          [
            { x: bx - 26, y: boss.y + 38, r: 8 },
            { x: bx, y: boss.y + 28, r: 10 },
            { x: bx + 26, y: boss.y + 38, r: 8 },
          ].forEach((eye) => {
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.arc(eye.x, eye.y, eye.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.arc(eye.x, eye.y + 2, eye.r * 0.45, 0, Math.PI * 2);
            ctx.fill();
          });
        } else {
          const auraRadius = 72 + Math.sin(t * 3) * 6;
          const aura = ctx.createRadialGradient(bx, by, 15, bx, by, auraRadius);
          aura.addColorStop(0, 'rgba(244, 63, 94, 0.45)');
          aura.addColorStop(1, 'rgba(244, 63, 94, 0)');
          ctx.fillStyle = aura;
          ctx.beginPath();
          ctx.arc(bx, by, auraRadius, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = flashing ? '#ffffff' : '#881337';
          ctx.strokeStyle = '#fb7185';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(bx - 35, boss.y + 18);
          ctx.lineTo(bx - 62, boss.y - 12);
          ctx.lineTo(bx - 18, boss.y + 8);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(bx + 35, boss.y + 18);
          ctx.lineTo(bx + 62, boss.y - 12);
          ctx.lineTo(bx + 18, boss.y + 8);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = flashing ? '#fecdd3' : '#be185d';
          ctx.beginPath();
          ctx.moveTo(bx, boss.y + 10);
          ctx.lineTo(boss.x + boss.width + 18, boss.y + 38);
          ctx.lineTo(boss.x + boss.width - 12, boss.y + boss.height);
          ctx.lineTo(bx, boss.y + boss.height - 14);
          ctx.lineTo(boss.x + 12, boss.y + boss.height);
          ctx.lineTo(boss.x - 18, boss.y + 38);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          const coreR = 13 + Math.sin(t * 4) * 3;
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(bx, by + 6, coreR, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(bx, by + 6, coreR * 0.45, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#f43f5e';
          ctx.fillRect(bx - 34, boss.y + 26, 20, 7);
          ctx.fillRect(bx + 14, boss.y + 26, 20, 7);
        }

        ctx.restore();

        // Thanh máu Boss
        const barW = boss.width;
        const hpRatio = Math.max(0, boss.hp / boss.maxHp);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(boss.x, boss.y - 24, barW, 8);
        ctx.fillStyle = boss.tier >= 3 ? '#f43f5e' : boss.tier === 2 ? '#a855f7' : '#ef4444';
        ctx.fillRect(boss.x, boss.y - 24, barW * hpRatio, 8);

        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        const bossTitle =
          boss.tier === 1
            ? 'CHIẾN GIÁP ĐỎ (LV.1)'
            : boss.tier === 2
            ? 'BẠCH TUỘC KHÔNG GIAN (LV.2)'
            : `CHÚA TỂ HƯ KHÔNG (LV.${boss.tier})`;
        ctx.fillText(bossTitle, boss.x + barW / 2, boss.y - 30);
      }

      // Đạn Boss
      enemyBullets.forEach((eb) => {
        ctx.fillStyle = eb.aimed ? '#f43f5e' : '#fb923c';
        ctx.fillRect(eb.x, eb.y, eb.width, eb.height);
      });

      // Xu
      coins.forEach((c) => {
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#854d0e';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('$', c.x, c.y + 1);
      });

      // Vật phẩm hỗ trợ
      powerUps.forEach((p) => {
        const bg =
          p.type === 'P' ? '#0284c7' : p.type === 'S' ? '#2563eb' : p.type === 'H' ? '#16a34a' : '#ca8a04';
        ctx.fillStyle = bg;
        ctx.fillRect(p.x, p.y, p.size, p.size);
        ctx.strokeStyle = '#ffffff';
        ctx.strokeRect(p.x, p.y, p.size, p.size);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.type, p.x + p.size / 2, p.y + p.size / 2 + 1);
      });

      drawPlayerShip();

      // Hạt nổ
      particles.forEach((pt) => {
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
      });
      ctx.globalAlpha = 1;

      // Chữ nổi
      floatingTexts.forEach((ft) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
        ctx.fillStyle = ft.color;
        ctx.font = `bold ${ft.size}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      });

      ctx.restore(); // Kết thúc Screen Shake

      // Banner cảnh báo Boss sắp xuất hiện
      if (bossWarningTimer > 0) {
        const blink = 0.55 + Math.sin(now * 0.025) * 0.4;
        ctx.save();
        ctx.fillStyle = `rgba(220, 38, 38, ${0.22 * blink})`;
        ctx.fillRect(0, canvas.height * 0.36, canvas.width, 76);
        ctx.strokeStyle = `rgba(248, 113, 113, ${blink})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, canvas.height * 0.36);
        ctx.lineTo(canvas.width, canvas.height * 0.36);
        ctx.moveTo(0, canvas.height * 0.36 + 76);
        ctx.lineTo(canvas.width, canvas.height * 0.36 + 76);
        ctx.stroke();

        ctx.fillStyle = `rgba(254, 240, 138, ${blink})`;
        ctx.font = 'bold 26px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`⚠️ CẢNH BÁO: BOSS CẤP ${bossTier} ĐANG TIẾN ĐẾN!`, canvas.width / 2, canvas.height * 0.36 + 47);
        ctx.restore();
      }

      // Chớp sáng Bom hạt nhân / Hạ Boss
      if (flashAlpha > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      // Chớp đỏ khi trúng đạn + nhịp tim cảnh báo khi còn 1 máu
      const lowHpPulse = hp === 1 ? 0.14 + Math.sin(now * 0.008) * 0.08 : 0;
      const redEdgeAlpha = Math.max(damageFlashAlpha, lowHpPulse);
      if (redEdgeAlpha > 0) {
        const grad = ctx.createRadialGradient(
          canvas.width / 2,
          canvas.height / 2,
          canvas.width * 0.22,
          canvas.width / 2,
          canvas.height / 2,
          canvas.width * 0.72
        );
        grad.addColorStop(0, 'rgba(239, 68, 68, 0)');
        grad.addColorStop(1, `rgba(239, 68, 68, ${redEdgeAlpha})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    };

    const loop = () => {
      if (!isGameOver) {
        if (!paused) {
          update();
        }
        draw();
        animId = requestAnimationFrame(loop);
      }
    };

    animId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animId);
      sound.stopBGM();
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [
    shipConfig.id,
    upgrades.damage,
    upgrades.fireRate,
    upgrades.magnet,
    difficultyConfig.id,
  ]);

  return (
    <div className="relative w-full h-full">
      <canvas ref={canvasRef} className="block w-full h-full" />

      {/* Màn hình tạm dừng */}
      {isPaused && (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-xs flex flex-col items-center justify-center z-30 text-white px-4">
          <h2 className="text-4xl font-extrabold text-cyan-400 mb-2 tracking-wider">TẠM DỪNG</h2>
          <p className="text-gray-300 mb-6 text-sm text-center">
            Nhấn phím P hoặc chọn thao tác bên dưới
          </p>
          <div className="flex flex-col gap-3 w-full max-w-xs">
            <button
              onClick={() => pauseTriggerRef?.current?.()}
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-base shadow-lg transition cursor-pointer"
            >
              ▶ TIẾP TỤC
            </button>
            <button
              onClick={onRestart}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 rounded-xl font-bold text-base shadow-lg transition cursor-pointer"
            >
              🔄 CHƠI LẠI
            </button>
            <button
              onClick={onBackToMenu}
              className="w-full py-3 bg-slate-700 hover:bg-slate-600 rounded-xl font-bold text-base shadow-lg transition cursor-pointer"
            >
              🏠 VỀ MÀN HÌNH CHÍNH
            </button>
          </div>
        </div>
      )}

      {/* Nút điều khiển cảm ứng Mobile */}
      <div className="md:hidden absolute bottom-6 left-4 right-4 z-30 flex items-center justify-between select-none touch-none">
        <div className="flex gap-3">
          <button
            onTouchStart={(e) => {
              e.preventDefault();
              touchControls.current.left = true;
            }}
            onTouchEnd={() => (touchControls.current.left = false)}
            onTouchCancel={() => (touchControls.current.left = false)}
            className="w-14 h-14 rounded-full bg-slate-800/80 border border-slate-500 text-2xl text-white active:bg-blue-600"
          >
            ⬅
          </button>
          <button
            onTouchStart={(e) => {
              e.preventDefault();
              touchControls.current.right = true;
            }}
            onTouchEnd={() => (touchControls.current.right = false)}
            onTouchCancel={() => (touchControls.current.right = false)}
            className="w-14 h-14 rounded-full bg-slate-800/80 border border-slate-500 text-2xl text-white active:bg-blue-600"
          >
            ➡
          </button>
        </div>

        <div className="flex gap-3 items-center">
          <button
            onTouchStart={(e) => {
              e.preventDefault();
              ultTriggerRef?.current?.();
            }}
            disabled={!ultReadyMobile}
            className={`w-14 h-14 rounded-full font-bold text-lg border ${
              ultReadyMobile
                ? 'bg-yellow-500 border-yellow-200 text-black animate-pulse'
                : 'bg-slate-800/60 border-slate-600 text-gray-500'
            }`}
          >
            💣
          </button>
          <button
            onTouchStart={(e) => {
              e.preventDefault();
              touchControls.current.shoot = true;
            }}
            onTouchEnd={() => (touchControls.current.shoot = false)}
            onTouchCancel={() => (touchControls.current.shoot = false)}
            className="w-16 h-16 rounded-full bg-red-600/90 border-2 border-red-300 font-bold text-white active:bg-red-500"
          >
            BẮN
          </button>
        </div>
      </div>
    </div>
  );
}