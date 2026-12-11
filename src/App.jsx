import { useState, useRef } from 'react';
import MainMenu from './components/MainMenu';
import GameOver from './components/GameOver';
import HUD from './components/HUD';
import GameCanvas from './components/GameCanvas';
import AuthModal from './components/AuthModal';
import Leaderboard from './components/Leaderboard';
import ShopModal from './components/ShopModal';
import ProfileModal from './components/ProfileModal';
import { sound } from './utils/sound';
import { DIFFICULTIES, getSavedDifficulty, saveDifficulty } from './utils/difficulty';
import { syncProfileToCloud } from './utils/cloudLeaderboard';
import {
  getAchievementById,
  getActiveProfile,
  getCurrentUser,
  getShipById,
  logoutUser,
  saveGameResult,
} from './utils/storage';

const INITIAL_HUD = {
  level: 1,
  coins: 0,
  combo: 0,
  comboMult: 1,
  ultCharge: 0,
  buffs: {
    tripleSec: 0,
    tripleRatio: 0,
    doubleSec: 0,
    doubleRatio: 0,
    shield: false,
  },
};

function App() {
  const [gameState, setGameState] = useState('menu');
  const [gameSessionId, setGameSessionId] = useState(0);
  const [difficulty, setDifficultyState] = useState(() => getSavedDifficulty());
  const [audioPrefs, setAudioPrefs] = useState(() => sound.getPrefs());

  const [score, setScore] = useState(0);
  const [profile, setProfile] = useState(() => getActiveProfile());
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());

  const activeShip = getShipById(profile.selectedShip);
  const equippedBadge = getAchievementById(profile.equippedBadge);
  const diffConfig = DIFFICULTIES[difficulty] || DIFFICULTIES.normal;

  const [hp, setHp] = useState(activeShip.hp + diffConfig.bonusHp);
  const [lastEarnedCoins, setLastEarnedCoins] = useState(0);
  const [newlyUnlocked, setNewlyUnlocked] = useState([]);
  const [hudStats, setHudStats] = useState(INITIAL_HUD);

  const [showAuth, setShowAuth] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showShop, setShowShop] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const scoreRef = useRef(0);
  scoreRef.current = score;
  const ultTriggerRef = useRef(null);
  const pauseTriggerRef = useRef(null);

  const setDifficulty = (id) => {
    setDifficultyState(id);
    saveDifficulty(id);
  };

  const refreshAccountState = () => {
    const latestUser = getCurrentUser();
    const latestProfile = getActiveProfile();
    setCurrentUser(latestUser);
    setProfile(latestProfile);
  };

  const handleProfileChange = (updatedProfile) => {
    setProfile(updatedProfile);
    setCurrentUser(getCurrentUser());
    // Đồng bộ danh hiệu/phi thuyền mới lên BXH Online nếu có cấu hình
    syncProfileToCloud(updatedProfile);
  };

  const handleToggleBgm = () => setAudioPrefs(sound.toggleBgm());
  const handleToggleSfx = () => setAudioPrefs(sound.toggleSfx());

  const startGame = () => {
    sound.init();
    sound.setPaused(false);
    const ship = getShipById(getActiveProfile().selectedShip);
    setScore(0);
    scoreRef.current = 0;
    setHp(ship.hp + diffConfig.bonusHp);
    setLastEarnedCoins(0);
    setNewlyUnlocked([]);
    setHudStats(INITIAL_HUD);
    setGameSessionId((id) => id + 1);
    setGameState('playing');
  };

  const goToMainMenu = () => {
    sound.stopBGM();
    sound.setPaused(false);
    setGameState('menu');
  };

  const triggerGameOver = (finalScore, earnedCoins = 0, runStats = {}) => {
    const scoreToSave = typeof finalScore === 'number' ? finalScore : scoreRef.current;
    const { profile: updatedProfile, newlyUnlocked: unlocked } = saveGameResult(
      scoreToSave,
      earnedCoins,
      runStats
    );

    setProfile(updatedProfile);
    setCurrentUser(getCurrentUser());
    setLastEarnedCoins(earnedCoins);
    setNewlyUnlocked(unlocked);
    setGameState('gameover');

    // Tự động đẩy kỷ lục + huy hiệu lên BXH Online nếu đã đăng nhập & cấu hình Supabase
    syncProfileToCloud(updatedProfile);
  };

  const handleLogout = () => {
    logoutUser();
    refreshAccountState();
  };

  return (
    <div className="w-screen h-screen relative bg-slate-950 overflow-hidden">
      {/* Thanh chức năng ở Menu và Game Over */}
      {gameState !== 'playing' && (
        <div className="absolute top-4 right-4 z-40 flex flex-wrap items-center justify-end gap-2 sm:gap-2.5">
          <button
            onClick={handleToggleBgm}
            className={`px-3 py-2 border font-bold rounded-lg transition shadow-lg cursor-pointer text-sm ${
              audioPrefs.bgmMuted
                ? 'bg-slate-900 border-slate-700 text-gray-500'
                : 'bg-slate-800 hover:bg-slate-700 border-cyan-500/50 text-cyan-300'
            }`}
            title={audioPrefs.bgmMuted ? 'Bật nhạc nền' : 'Tắt nhạc nền'}
          >
            {audioPrefs.bgmMuted ? '🎵✕' : '🎵'}
          </button>

          <button
            onClick={handleToggleSfx}
            className={`px-3 py-2 border font-bold rounded-lg transition shadow-lg cursor-pointer text-sm ${
              audioPrefs.sfxMuted
                ? 'bg-slate-900 border-slate-700 text-gray-500'
                : 'bg-slate-800 hover:bg-slate-700 border-blue-500/50 text-blue-300'
            }`}
            title={audioPrefs.sfxMuted ? 'Bật âm hiệu' : 'Tắt âm hiệu'}
          >
            {audioPrefs.sfxMuted ? '🔇' : '🔊'}
          </button>

          <button
            onClick={() => setShowProfile(true)}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg transition shadow-lg cursor-pointer text-sm"
          >
            🏅 Hồ sơ ({profile.achievements.length})
          </button>

          <button
            onClick={() => setShowShop(true)}
            className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg transition shadow-lg cursor-pointer text-sm"
          >
            🚀 Cửa hàng ({profile.coins.toLocaleString()} Xu)
          </button>

          <button
            onClick={() => setShowLeaderboard(true)}
            className="px-4 py-2 bg-yellow-600 hover:bg-yellow-500 text-white font-bold rounded-lg transition shadow-lg cursor-pointer text-sm"
          >
            🏆 Top 10
          </button>

          {currentUser ? (
            <div className="flex items-center gap-2.5 bg-slate-800/90 px-3.5 py-2 rounded-lg border border-blue-500 text-white shadow-lg text-sm">
              <button
                onClick={() => setShowProfile(true)}
                className="flex items-center gap-1.5 hover:text-cyan-300 transition cursor-pointer"
                title="Mở hồ sơ cá nhân"
              >
                <span>👤 <strong>{currentUser.username}</strong></span>
                {equippedBadge && (
                  <span className="text-xs" title={equippedBadge.title}>
                    {equippedBadge.icon}
                  </span>
                )}
              </button>
              <button
                onClick={handleLogout}
                className="text-xs bg-red-600 hover:bg-red-500 px-2 py-1 rounded transition cursor-pointer"
              >
                Đăng xuất
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowAuth(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg transition shadow-lg cursor-pointer text-sm"
            >
              Đăng nhập / Đăng ký
            </button>
          )}
        </div>
      )}

      {/* 1. Màn hình Menu */}
      {gameState === 'menu' && (
        <MainMenu
          onStart={startGame}
          difficulty={difficulty}
          setDifficulty={setDifficulty}
          activeShip={activeShip}
          upgrades={profile.upgrades}
          onOpenShop={() => setShowShop(true)}
        />
      )}

      {/* 2. Màn hình đang chơi */}
      {gameState === 'playing' && (
        <>
          <HUD
            score={score}
            hp={hp}
            maxHp={activeShip.hp + diffConfig.bonusHp}
            bestScore={profile.bestScore}
            level={hudStats.level}
            coins={hudStats.coins}
            combo={hudStats.combo}
            comboMult={hudStats.comboMult}
            ultCharge={hudStats.ultCharge}
            buffs={hudStats.buffs}
            difficultyLabel={diffConfig.label}
            difficultyBadgeClass={diffConfig.badgeClass}
            audioPrefs={audioPrefs}
            onToggleBgm={handleToggleBgm}
            onToggleSfx={handleToggleSfx}
            onTogglePause={() => pauseTriggerRef.current?.()}
            onTriggerUlt={() => ultTriggerRef.current?.()}
          />

          <GameCanvas
            key={gameSessionId}
            onGameOver={triggerGameOver}
            onRestart={startGame}
            onBackToMenu={goToMainMenu}
            setScore={setScore}
            setHp={setHp}
            setHudStats={setHudStats}
            shipConfig={activeShip}
            upgrades={profile.upgrades}
            difficultyConfig={diffConfig}
            ultTriggerRef={ultTriggerRef}
            pauseTriggerRef={pauseTriggerRef}
          />
        </>
      )}

      {/* 3. Màn hình Game Over */}
      {gameState === 'gameover' && (
        <GameOver
          score={score}
          bestScore={profile.bestScore}
          earnedCoins={lastEarnedCoins}
          newlyUnlocked={newlyUnlocked}
          difficultyLabel={diffConfig.label}
          difficultyBadgeClass={diffConfig.badgeClass}
          onRestart={startGame}
          onBackToMenu={goToMainMenu}
        />
      )}

      {/* Modals */}
      {showAuth && (
        <AuthModal
          onAuthSuccess={() => refreshAccountState()}
          onClose={() => setShowAuth(false)}
        />
      )}

      {showLeaderboard && (
        <Leaderboard
          currentUser={currentUser}
          onClose={() => setShowLeaderboard(false)}
        />
      )}

      {showShop && (
        <ShopModal
          profile={profile}
          onProfileChange={handleProfileChange}
          onClose={() => setShowShop(false)}
        />
      )}

      {showProfile && (
        <ProfileModal
          profile={profile}
          onProfileChange={handleProfileChange}
          onClose={() => setShowProfile(false)}
        />
      )}
    </div>
  );
}

export default App;