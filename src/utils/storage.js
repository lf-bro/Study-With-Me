import { getTodayStr } from './intervals';

const STORAGE_KEY = 'study_with_me_pixel_v1';
const COOKIE_NAME = 'study_with_me_backup';

// Cookie helpers
export function setCookie(name, value, days = 365) {
  if (typeof document === 'undefined') return;
  try {
    const d = new Date();
    d.setTime(d.getTime() + days * 24 * 60 * 60 * 1000);
    const expires = 'expires=' + d.toUTCString();
    const encoded = encodeURIComponent(value);
    document.cookie = `${name}=${encoded};${expires};path=/;SameSite=Lax`;
  } catch (e) {
    console.warn('Cookie save failed', e);
  }
}

export function getCookie(name) {
  if (typeof document === 'undefined') return null;
  try {
    const cname = name + '=';
    const decodedCookie = decodeURIComponent(document.cookie);
    const ca = decodedCookie.split(';');
    for (let i = 0; i < ca.length; i++) {
      let c = ca[i].trim();
      if (c.indexOf(cname) === 0) {
        return c.substring(cname.length, c.length);
      }
    }
  } catch (e) {
    console.warn('Cookie read failed', e);
  }
  return null;
}

// Generate a fresh, empty data state for a new user
export function generateFreshData(userName = '') {
  const today = getTodayStr();
  return {
    version: '1.0',
    subjects: [],
    topics: [],
    userProfile: {
      name: userName || '',
      petType: 'cat',
      xp: 0,
      streak: 0,
      lastActiveDate: null,
    },
    settings: {
      soundEnabled: true,
      dailyGoalMinutes: 60,
    },
    createdAt: today,
  };
}

// Load App Data with fallback: LocalStorage -> Default fresh state
export function loadAppData() {
  if (typeof window === 'undefined') return generateFreshData();

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.subjects && parsed.topics) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Error reading from localStorage:', e);
  }

  // First time — return fresh empty data (do NOT save yet; let onboarding do it)
  return generateFreshData();
}

// Save App Data to both LocalStorage and Cookie
export function saveAppData(data) {
  if (typeof window === 'undefined') return;

  try {
    const serialized = JSON.stringify(data);
    localStorage.setItem(STORAGE_KEY, serialized);

    // Sync light summary to cookie (cookies have 4KB max limit, so save core metadata)
    const backupSummary = {
      version: data.version,
      updatedAt: new Date().toISOString(),
      userName: data.userProfile?.name || '',
      topicCount: data.topics.length,
      subjectCount: data.subjects.length,
      xp: data.userProfile?.xp || 0,
      streak: data.userProfile?.streak || 0,
    };
    setCookie(COOKIE_NAME, JSON.stringify(backupSummary), 365);
  } catch (e) {
    console.error('Failed to save study data:', e);
  }
}

// Check if the user has completed onboarding (has a saved name)
export function hasCompletedOnboarding() {
  if (typeof window === 'undefined') return false;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return !!(parsed?.userProfile?.name);
    }
  } catch {
    // ignore
  }
  return false;
}

// Export data as JSON file for download
export function exportDataToJson(data) {
  const jsonStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(data, null, 2));
  const dlAnchor = document.createElement('a');
  dlAnchor.setAttribute('href', jsonStr);
  dlAnchor.setAttribute('download', `study_with_me_backup_${getTodayStr()}.json`);
  dlAnchor.click();
}

// Import data from user uploaded JSON string
export function importDataFromJson(jsonStr) {
  try {
    const data = JSON.parse(jsonStr);
    if (!data.subjects || !data.topics) {
      throw new Error('Invalid study data structure: missing subjects or topics');
    }
    saveAppData(data);
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}
