const ACCESS_KEY = "auth_access_token";
const REFRESH_KEY = "auth_refresh_token";

function primaryStorage() {
    // Prefer whichever storage already holds a token (set by the last login's remember-me choice)
    if (localStorage.getItem(ACCESS_KEY) !== null) return localStorage;
    return sessionStorage;
}

export function saveTokens(accessToken, refreshToken, rememberMe) {
    const storage = rememberMe ? localStorage : sessionStorage;
    const other = rememberMe ? sessionStorage : localStorage;
    storage.setItem(ACCESS_KEY, accessToken);
    storage.setItem(REFRESH_KEY, refreshToken);
    other.removeItem(ACCESS_KEY);
    other.removeItem(REFRESH_KEY);
}

export function getAccessToken() {
    return localStorage.getItem(ACCESS_KEY) || sessionStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken() {
    return localStorage.getItem(REFRESH_KEY) || sessionStorage.getItem(REFRESH_KEY);
}

export function setAccessToken(token) {
    primaryStorage().setItem(ACCESS_KEY, token);
}

export function clearTokens() {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    sessionStorage.removeItem(ACCESS_KEY);
    sessionStorage.removeItem(REFRESH_KEY);
}
