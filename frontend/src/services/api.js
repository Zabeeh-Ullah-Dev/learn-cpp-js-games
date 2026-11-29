async function requestJson(url, options = {}) {
    const { token, headers, ...rest } = options;
    const res = await fetch(url, {
        ...rest,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...headers,
        },
    });
    const data = (await res.json());
    return { ok: res.ok, status: res.status, data };
}
export const authApi = {
    signUp: (payload) => requestJson('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify(payload),
    }),
    signIn: (email, password) => requestJson('/api/auth/signin', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    }),
    signOut: (token) => requestJson('/api/auth/signout', {
        method: 'POST',
        token,
    }),
};
export const accountApi = {
    getMe: (token) => requestJson('/api/account/me', {
        method: 'GET',
        token,
    }),
    updateProfile: (token, patch) => requestJson('/api/account/profile', {
        method: 'PATCH',
        token,
        body: JSON.stringify(patch),
    }),
    syncProgress: (token, snapshot) => requestJson('/api/account/sync', {
        method: 'PUT',
        token,
        body: JSON.stringify(snapshot),
    }),
};
