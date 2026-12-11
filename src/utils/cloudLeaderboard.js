const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const TABLE_NAME = 'leaderboard';

export const isCloudConfigured = () => Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

const getHeaders = (extra = {}) => {
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
    ...extra,
  };

  // Chỉ gắn Authorization Bearer khi dùng legacy anon key (dạng JWT bắt đầu bằng eyJ)
  if (SUPABASE_ANON_KEY && SUPABASE_ANON_KEY.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
  }

  return headers;
};

// Lấy Top 10 toàn cầu từ Supabase
export const fetchOnlineTop10 = async () => {
  if (!isCloudConfigured()) {
    return { configured: false, data: [] };
  }

  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/${TABLE_NAME}?select=username,best_score,badge_id,achievements_count,selected_ship,updated_at&order=best_score.desc&limit=10`,
      { headers: getHeaders() }
    );

    if (!res.ok) {
      const detail = await res.text();
      console.error('Supabase fetch error:', res.status, detail);
      throw new Error(`HTTP ${res.status}`);
    }

    const rows = await res.json();
    const mapped = rows.map((r) => ({
      username: r.username,
      bestScore: r.best_score || 0,
      equippedBadge: r.badge_id || null,
      achievementsCount: r.achievements_count || 0,
      selectedShip: r.selected_ship || 'classic',
    }));

    return { configured: true, data: mapped, error: null };
  } catch (err) {
    return {
      configured: true,
      data: [],
      error: `Không thể kết nối BXH Online (${err.message}). Kiểm tra lại bảng SQL hoặc mạng.`,
    };
  }
};

// Đồng bộ điểm cao + danh hiệu của tài khoản lên Supabase
export const syncProfileToCloud = async (profile) => {
  if (!isCloudConfigured() || !profile || profile.isGuest) return { synced: false };

  try {
    const checkRes = await fetch(
      `${SUPABASE_URL}/rest/v1/${TABLE_NAME}?username=eq.${encodeURIComponent(profile.username)}&select=best_score`,
      { headers: getHeaders() }
    );
    let remoteBest = 0;
    if (checkRes.ok) {
      const existing = await checkRes.json();
      if (existing.length > 0) {
        remoteBest = existing[0].best_score || 0;
      }
    }

    const payload = {
      username: profile.username,
      best_score: Math.max(remoteBest, profile.bestScore || 0),
      badge_id: profile.equippedBadge || null,
      achievements_count: (profile.achievements || []).length,
      selected_ship: profile.selectedShip || 'classic',
      updated_at: new Date().toISOString(),
    };

    const upsertRes = await fetch(
      `${SUPABASE_URL}/rest/v1/${TABLE_NAME}?on_conflict=username`,
      {
        method: 'POST',
        headers: getHeaders({ Prefer: 'resolution=merge-duplicates' }),
        body: JSON.stringify(payload),
      }
    );

    if (!upsertRes.ok) {
      console.error('Supabase sync error:', upsertRes.status, await upsertRes.text());
    }

    return { synced: upsertRes.ok };
  } catch (err) {
    console.error('Supabase sync exception:', err);
    return { synced: false };
  }
};