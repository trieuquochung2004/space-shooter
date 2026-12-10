import { useState, useRef } from 'react';
import MainMenu from './components/MainMenu';
import GameOver from './components/GameOver';
import HUD from './components/HUD';
import GameCanvas from './components/GameCanvas';
import AuthModal from './components/AuthModal';
import Leaderboard from './components/Leaderboard';
import { getCurrentUser, logoutUser, saveUserScore } from './utils/storage';

function App() {
  const [gameState, setGameState] = useState('menu'); 
  const [score, setScore] = useState(0);
  const [hp, setHp] = useState(3);

  // Luôn giữ điểm mới nhất để tránh bị đọc nhầm score = 0 khi Game Over
  const scoreRef = useRef(0);
  scoreRef.current = score;

  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());
  const [showAuth, setShowAuth] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  const startGame = () => {
    setScore(0);
    scoreRef.current = 0;
    setHp(3);
    setGameState('playing');
  };

  const triggerGameOver = (finalScore) => {
    const scoreToSave = typeof finalScore === 'number' ? finalScore : scoreRef.current;
    const activeUser = getCurrentUser();

    if (activeUser && scoreToSave > 0) {
      saveUserScore(activeUser.username, scoreToSave);
      setCurrentUser(getCurrentUser());
    }
    setGameState('gameover');
  };

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
  };

  return (
    <div className="w-screen h-screen relative bg-slate-900 overflow-hidden">
      
      {/* Thanh Tài khoản & BXH (Hiện ở Menu và Game Over) */}
      {gameState !== 'playing' && (
        <div className="absolute top-4 right-4 z-40 flex items-center gap-3">
          <button
            onClick={() => setShowLeaderboard(true)}
            className="px-4 py-2 bg-yellow-600 hover:bg-yellow-500 text-white font-bold rounded-lg transition shadow-lg"
          >
            🏆 Top 10
          </button>

          {currentUser ? (
            <div className="flex items-center gap-3 bg-slate-800/90 px-4 py-2 rounded-lg border border-blue-500 text-white shadow-lg">
              <span>
                👤 <strong>{currentUser.username}</strong>
              </span>
              <button
                onClick={handleLogout}
                className="text-xs bg-red-600 hover:bg-red-500 px-2 py-1 rounded transition"
              >
                Đăng xuất
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowAuth(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg transition shadow-lg"
            >
              Đăng nhập / Đăng ký
            </button>
          )}
        </div>
      )}

      {/* 1. Màn hình Menu */}
      {gameState === 'menu' && <MainMenu onStart={startGame} />}

      {/* 2. Màn hình lúc đang chơi */}
      {gameState === 'playing' && (
        <>
          <HUD score={score} hp={hp} />
          
          <GameCanvas 
            onGameOver={triggerGameOver}
            score={score}
            setScore={setScore}
            hp={hp}
            setHp={setHp}
          />
        </>
      )}

      {/* 3. Màn hình Game Over */}
      {gameState === 'gameover' && (
        <GameOver score={score} onRestart={startGame} />
      )}

      {/* Modal Đăng nhập / Đăng ký */}
      {showAuth && (
        <AuthModal
          onAuthSuccess={(user) => setCurrentUser(user)}
          onClose={() => setShowAuth(false)}
        />
      )}

      {/* Modal Bảng xếp hạng Top 10 */}
      {showLeaderboard && (
        <Leaderboard
          currentUser={currentUser}
          onClose={() => setShowLeaderboard(false)}
        />
      )}

    </div>
  );
}

export default App;