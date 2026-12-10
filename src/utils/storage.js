const USERS_KEY = 'space_shooter_users';
const CURRENT_USER_KEY = 'space_shooter_current_user';

// Lấy danh sách tất cả tài khoản
export const getUsers = () => {
  return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
};

// Đăng ký tài khoản mới
export const registerUser = (username, password) => {
  const users = getUsers();
  const cleanName = username.trim();

  if (!cleanName || !password) {
    return { success: false, message: 'Vui lòng nhập đầy đủ tên và mật khẩu!' };
  }
  if (users.some((u) => u.username.toLowerCase() === cleanName.toLowerCase())) {
    return { success: false, message: 'Tên tài khoản đã tồn tại!' };
  }

  const newUser = {
    username: cleanName,
    password, // Lưu demo trên localStorage
    bestScore: 0,
  };

  users.push(newUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));
  return { success: true, user: newUser };
};

// Đăng nhập
export const loginUser = (username, password) => {
  const users = getUsers();
  const found = users.find(
    (u) => u.username.toLowerCase() === username.trim().toLowerCase() && u.password === password
  );

  if (!found) {
    return { success: false, message: 'Sai tên tài khoản hoặc mật khẩu!' };
  }

  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(found));
  return { success: true, user: found };
};

// Lấy tài khoản đang đăng nhập
export const getCurrentUser = () => {
  return JSON.parse(localStorage.getItem(CURRENT_USER_KEY)) || null;
};

// Đăng xuất
export const logoutUser = () => {
  localStorage.removeItem(CURRENT_USER_KEY);
};

// Lưu điểm sau khi chơi xong (chỉ cập nhật nếu phá kỷ lục của chính mình)
export const saveUserScore = (username, newScore) => {
  if (!username) return;
  const users = getUsers();
  const updatedUsers = users.map((u) => {
    if (u.username === username && newScore > u.bestScore) {
      return { ...u, bestScore: newScore };
    }
    return u;
  });

  localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));

  // Cập nhật lại session hiện tại
  const current = updatedUsers.find((u) => u.username === username);
  if (current) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(current));
  }
};

// Lấy Top 10 người có điểm cao nhất
export const getTop10Leaderboard = () => {
  const users = getUsers();
  return [...users]
    .sort((a, b) => b.bestScore - a.bestScore)
    .slice(0, 10);
};