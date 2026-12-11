const DIFFICULTY_KEY = 'space_shooter_difficulty';

export const DIFFICULTIES = {
  easy: {
    id: 'easy',
    label: 'DỄ',
    shortDesc: '+1 Máu • Địch chậm • x1.0 Điểm',
    badgeClass: 'bg-emerald-500/20 border-emerald-400 text-emerald-300',
    cardActiveClass: 'border-emerald-400 bg-emerald-600/20 text-emerald-300 shadow-emerald-500/20',
    bonusHp: 1,
    enemySpeedMult: 0.82,
    spawnRateMult: 0.85,
    bossHpMult: 0.8,
    bossFireRateMult: 0.85,
    scoreMult: 1,
    coinMult: 1,
  },
  normal: {
    id: 'normal',
    label: 'THƯỜNG',
    shortDesc: 'Cân bằng • x1.25 Điểm • x1.0 Xu',
    badgeClass: 'bg-blue-500/20 border-blue-400 text-blue-300',
    cardActiveClass: 'border-blue-400 bg-blue-600/20 text-blue-300 shadow-blue-500/20',
    bonusHp: 0,
    enemySpeedMult: 1,
    spawnRateMult: 1,
    bossHpMult: 1,
    bossFireRateMult: 1,
    scoreMult: 1.25,
    coinMult: 1,
  },
  hard: {
    id: 'hard',
    label: 'KHÓ',
    shortDesc: 'Địch nhanh • Boss dày • x1.75 Điểm • x1.5 Xu',
    badgeClass: 'bg-rose-500/20 border-rose-400 text-rose-300',
    cardActiveClass: 'border-rose-400 bg-rose-600/20 text-rose-300 shadow-rose-500/20',
    bonusHp: 0,
    enemySpeedMult: 1.28,
    spawnRateMult: 1.3,
    bossHpMult: 1.45,
    bossFireRateMult: 1.25,
    scoreMult: 1.75,
    coinMult: 1.5,
  },
};

export const DIFFICULTY_LIST = [DIFFICULTIES.easy, DIFFICULTIES.normal, DIFFICULTIES.hard];

export const getSavedDifficulty = () => {
  const saved = localStorage.getItem(DIFFICULTY_KEY);
  return DIFFICULTIES[saved] ? saved : 'normal';
};

export const saveDifficulty = (id) => {
  if (DIFFICULTIES[id]) {
    localStorage.setItem(DIFFICULTY_KEY, id);
  }
};