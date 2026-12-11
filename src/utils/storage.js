const USERS_KEY = 'space_shooter_users';
const CURRENT_USER_KEY = 'space_shooter_current_user';
const GUEST_KEY = 'space_shooter_guest_profile';

export const SHIPS = [
  {
    id: 'classic',
    name: 'Vệ Binh Cổ Điển',
    desc: 'Cân bằng mọi chỉ số, dễ làm quen.',
    price: 0,
    hp: 3,
    speed: 6,
    damage: 1,
    fireCooldown: 14,
    color: '#38bdf8',
    bulletColor: '#facc15',
    doubleShot: false,
  },
  {
    id: 'striker',
    name: 'Tia Chớp Striker',
    desc: 'Di chuyển siêu nhanh, tốc độ xả đạn cực cao.',
    price: 150,
    hp: 3,
    speed: 8.2,
    damage: 1,
    fireCooldown: 9,
    color: '#22d3ee',
    bulletColor: '#67e8f9',
    doubleShot: false,
  },
  {
    id: 'titan',
    name: 'Pháo Đài Titan',
    desc: 'Giáp dày 5 máu, đạn sát thương lớn.',
    price: 300,
    hp: 5,
    speed: 5.2,
    damage: 2,
    fireCooldown: 15,
    color: '#4ade80',
    bulletColor: '#fb923c',
    doubleShot: false,
  },
  {
    id: 'phantom',
    name: 'Hủy Diệt Phantom',
    desc: 'Bắn mặc định 2 tia năng lượng, sát thương cao.',
    price: 500,
    hp: 4,
    speed: 7.2,
    damage: 1.5,
    fireCooldown: 11,
    color: '#c084fc',
    bulletColor: '#f472b6',
    doubleShot: true,
  },
];

export const UPGRADES = [
  {
    id: 'damage',
    name: 'Hỏa Lực Đạn',
    desc: '+0.5 sát thương mỗi cấp',
    maxLevel: 5,
    basePrice: 100,
  },
  {
    id: 'fireRate',
    name: 'Nòng Bắn Nhanh',
    desc: 'Tăng 10% tốc độ bắn mỗi cấp',
    maxLevel: 5,
    basePrice: 100,
  },
  {
    id: 'magnet',
    name: 'Nam Châm Hút Xu',
    desc: 'Tự hút Xu và Vật phẩm ở tầm xa',
    maxLevel: 3,
    basePrice: 120,
  },
];

// Danh sách 8 Huy hiệu & Danh hiệu
export const ACHIEVEMENTS = [
  {
    id: 'first_flight',
    title: 'Phi Công Tập Sự',
    icon: '🚀',
    desc: 'Hoàn thành trận chiến đầu tiên.',
    rewardCoins: 20,
    badgeClass: 'bg-sky-500/20 border-sky-400 text-sky-300',
  },
  {
    id: 'boss_slayer',
    title: 'Kẻ Diệt Boss',
    icon: '💀',
    desc: 'Hạ gục ít nhất 1 Boss trong một trận.',
    rewardCoins: 50,
    badgeClass: 'bg-red-500/20 border-red-400 text-red-300',
  },
  {
    id: 'boss_hunter',
    title: 'Ác Mộng Thiên Hà',
    icon: '👹',
    desc: 'Hạ gục tổng cộng 5 Boss qua các trận.',
    rewardCoins: 100,
    badgeClass: 'bg-rose-600/25 border-rose-400 text-rose-200',
  },
  {
    id: 'flawless_lv5',
    title: 'Bất Tử Qua Level 5',
    icon: '🛡️',
    desc: 'Đạt Level 5 mà không mất giọt máu nào.',
    rewardCoins: 150,
    badgeClass: 'bg-emerald-500/20 border-emerald-400 text-emerald-300',
  },
  {
    id: 'sharpshooter_10k',
    title: 'Thiện Xạ 10.000',
    icon: '🎯',
    desc: 'Ghi từ 10.000 điểm trở lên trong 1 trận.',
    rewardCoins: 150,
    badgeClass: 'bg-amber-500/25 border-amber-400 text-amber-300',
  },
  {
    id: 'combo_king',
    title: 'Vua Combo',
    icon: '🔥',
    desc: 'Đạt chuỗi 20 Combo liên tiếp trong 1 trận.',
    rewardCoins: 80,
    badgeClass: 'bg-orange-500/25 border-orange-400 text-orange-300',
  },
  {
    id: 'hard_survivor',
    title: 'Chiến Binh Thép',
    icon: '⚔️',
    desc: 'Đạt từ 3.000 điểm ở chế độ Khó.',
    rewardCoins: 120,
    badgeClass: 'bg-purple-500/25 border-purple-400 text-purple-300',
  },
  {
    id: 'collector',
    title: 'Đại Gia Ngân Hà',
    icon: '💎',
    desc: 'Sở hữu từ 2 phi thuyền trở lên trong Hangar.',
    rewardCoins: 100,
    badgeClass: 'bg-cyan-500/25 border-cyan-400 text-cyan-200',
  },
];

export const getAchievementById = (id) => ACHIEVEMENTS.find((a) => a.id === id) || null;
export const getShipById = (id) => SHIPS.find((s) => s.id === id) || SHIPS[0];

const normalizeProfile = (profile) => ({
  ...profile,
  bestScore: profile.bestScore || 0,
  coins: profile.coins || 0,
  ownedShips: Array.isArray(profile.ownedShips) ? profile.ownedShips : ['classic'],
  selectedShip: profile.selectedShip || 'classic',
  upgrades: {
    damage: 0,
    fireRate: 0,
    magnet: 0,
    ...(profile.upgrades || {}),
  },
  achievements: Array.isArray(profile.achievements) ? profile.achievements : [],
  equippedBadge: profile.equippedBadge || null,
  stats: {
    gamesPlayed: 0,
    totalBosses: 0,
    maxCombo: 0,
    highestLevel: 1,
    ...(profile.stats || {}),
  },
  matchHistory: Array.isArray(profile.matchHistory) ? profile.matchHistory : [],
});

export const getUsers = () => {
  const raw = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  return raw.map(normalizeProfile);
};

export const registerUser = (username, password) => {
  const users = getUsers();
  const cleanName = username.trim();

  if (!cleanName || !password) {
    return { success: false, message: 'Vui lòng nhập đầy đủ tên và mật khẩu!' };
  }
  if (users.some((u) => u.username.toLowerCase() === cleanName.toLowerCase())) {
    return { success: false, message: 'Tên tài khoản đã tồn tại!' };
  }

  const newUser = normalizeProfile({
    username: cleanName,
    password,
    bestScore: 0,
    coins: 0,
  });

  users.push(newUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));
  return { success: true, user: newUser };
};

export const loginUser = (username, password) => {
  const users = getUsers();
  const found = users.find(
    (u) => u.username.toLowerCase() === username.trim().toLowerCase() && u.password === password
  );

  if (!found) {
    return { success: false, message: 'Sai tên tài khoản hoặc mật khẩu!' };
  }

  const normalized = normalizeProfile(found);
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(normalized));
  return { success: true, user: normalized };
};

export const getCurrentUser = () => {
  const raw = JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
  if (!raw) return null;
  const users = getUsers();
  const latest = users.find((u) => u.username === raw.username);
  return normalizeProfile(latest || raw);
};

export const logoutUser = () => {
  localStorage.removeItem(CURRENT_USER_KEY);
};

export const getActiveProfile = () => {
  const user = getCurrentUser();
  if (user) return { ...user, isGuest: false };

  const guest = JSON.parse(localStorage.getItem(GUEST_KEY));
  return { ...normalizeProfile(guest || { username: 'Khách' }), isGuest: true };
};

const persistActiveProfile = (updatedProfile) => {
  const clean = normalizeProfile(updatedProfile);
  if (updatedProfile.isGuest || !getCurrentUser()) {
    localStorage.setItem(GUEST_KEY, JSON.stringify(clean));
    return { ...clean, isGuest: true };
  }

  const users = getUsers().map((u) => (u.username === clean.username ? clean : u));
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(clean));
  return { ...clean, isGuest: false };
};

// Kiểm tra và mở khóa huy hiệu mới
const evaluateAchievements = (profile, runStats = null) => {
  const owned = new Set(profile.achievements || []);
  const newlyUnlocked = [];

  const check = (id, condition) => {
    if (!owned.has(id) && condition) {
      owned.add(id);
      const cfg = getAchievementById(id);
      if (cfg) newlyUnlocked.push(cfg);
    }
  };

  check('first_flight', profile.stats.gamesPlayed >= 1);
  check('boss_slayer', (runStats?.bossesDefeated || 0) >= 1 || profile.stats.totalBosses >= 1);
  check('boss_hunter', profile.stats.totalBosses >= 5);
  check('flawless_lv5', Boolean(runStats?.flawlessLv5));
  check('sharpshooter_10k', (runStats?.score || profile.bestScore) >= 10000);
  check('combo_king', (runStats?.maxCombo || profile.stats.maxCombo) >= 20);
  check('hard_survivor', runStats?.difficultyId === 'hard' && (runStats?.score || 0) >= 3000);
  check('collector', (profile.ownedShips || []).length >= 2);

  const bonusCoins = newlyUnlocked.reduce((sum, a) => sum + a.rewardCoins, 0);
  const nextAchievements = Array.from(owned);
  const nextEquipped = profile.equippedBadge || (nextAchievements[0] || null);

  return {
    profile: {
      ...profile,
      coins: profile.coins + bonusCoins,
      achievements: nextAchievements,
      equippedBadge: nextEquipped,
    },
    newlyUnlocked,
    bonusCoins,
  };
};

// Lưu kết quả trận đấu, lịch sử 5 trận gần nhất & kiểm tra huy hiệu
export const saveGameResult = (newScore, earnedCoins = 0, runStats = {}) => {
  const profile = getActiveProfile();

  const matchRecord = {
    id: Date.now(),
    date: new Date().toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }),
    score: newScore,
    coins: earnedCoins,
    level: runStats.levelReached || Math.floor(newScore / 1000) + 1,
    bosses: runStats.bossesDefeated || 0,
    maxCombo: runStats.maxCombo || 0,
    difficultyId: runStats.difficultyId || 'normal',
    shipId: runStats.shipId || profile.selectedShip,
  };

  const nextStats = {
    gamesPlayed: profile.stats.gamesPlayed + 1,
    totalBosses: profile.stats.totalBosses + (runStats.bossesDefeated || 0),
    maxCombo: Math.max(profile.stats.maxCombo, runStats.maxCombo || 0),
    highestLevel: Math.max(profile.stats.highestLevel, matchRecord.level),
  };

  const baseUpdated = {
    ...profile,
    bestScore: Math.max(profile.bestScore, newScore),
    coins: profile.coins + earnedCoins,
    stats: nextStats,
    matchHistory: [matchRecord, ...profile.matchHistory].slice(0, 5),
  };

  const { profile: withBadges, newlyUnlocked, bonusCoins } = evaluateAchievements(baseUpdated, {
    ...runStats,
    score: newScore,
  });

  const globalBest = Number(localStorage.getItem('bestScore') || 0);
  if (newScore > globalBest) {
    localStorage.setItem('bestScore', String(newScore));
  }

  const saved = persistActiveProfile(withBadges);
  return { profile: saved, newlyUnlocked, bonusCoins };
};

export const equipBadge = (badgeId) => {
  const profile = getActiveProfile();
  if (badgeId && !profile.achievements.includes(badgeId)) {
    return { success: false, profile };
  }
  const saved = persistActiveProfile({ ...profile, equippedBadge: badgeId || null });
  return { success: true, profile: saved };
};

export const buyShip = (shipId) => {
  const profile = getActiveProfile();
  const ship = getShipById(shipId);
  if (profile.ownedShips.includes(ship.id)) {
    return { success: false, message: 'Bạn đã sở hữu phi thuyền này.' };
  }
  if (profile.coins < ship.price) {
    return { success: false, message: 'Không đủ Xu!' };
  }

  const withShip = {
    ...profile,
    coins: profile.coins - ship.price,
    ownedShips: [...profile.ownedShips, ship.id],
    selectedShip: ship.id,
  };

  const { profile: withBadges } = evaluateAchievements(withShip);
  const saved = persistActiveProfile(withBadges);
  return { success: true, profile: saved };
};

export const selectShip = (shipId) => {
  const profile = getActiveProfile();
  if (!profile.ownedShips.includes(shipId)) {
    return { success: false, message: 'Bạn chưa mở khóa phi thuyền này.' };
  }
  const saved = persistActiveProfile({ ...profile, selectedShip: shipId });
  return { success: true, profile: saved };
};

export const buyUpgrade = (upgradeId) => {
  const profile = getActiveProfile();
  const cfg = UPGRADES.find((u) => u.id === upgradeId);
  if (!cfg) return { success: false, message: 'Nâng cấp không hợp lệ.' };

  const currentLv = profile.upgrades[upgradeId] || 0;
  if (currentLv >= cfg.maxLevel) {
    return { success: false, message: 'Đã đạt cấp tối đa!' };
  }

  const price = cfg.basePrice * (currentLv + 1);
  if (profile.coins < price) {
    return { success: false, message: 'Không đủ Xu!' };
  }

  const saved = persistActiveProfile({
    ...profile,
    coins: profile.coins - price,
    upgrades: {
      ...profile.upgrades,
      [upgradeId]: currentLv + 1,
    },
  });
  return { success: true, profile: saved };
};

export const getTop10Leaderboard = () => {
  return getUsers()
    .sort((a, b) => b.bestScore - a.bestScore)
    .slice(0, 10)
    .map((u) => ({
      username: u.username,
      bestScore: u.bestScore,
      equippedBadge: u.equippedBadge,
      achievementsCount: (u.achievements || []).length,
      selectedShip: u.selectedShip,
    }));
};