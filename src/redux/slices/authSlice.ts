import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { IUser } from '@/types/banking';

interface AuthState {
  user: IUser | null;
  token: string | null;
  isAuthenticated: boolean;
}

const getStoredToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('apex_token');
  }
  return null;
};

const getStoredUser = (): IUser | null => {
  if (typeof window !== 'undefined') {
    const raw = localStorage.getItem('apex_user');
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        return null;
      }
    }
  }
  return null;
};

const initialState: AuthState = {
  user: getStoredUser(),
  token: getStoredToken(),
  isAuthenticated: !!getStoredToken(),
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: IUser; token: string }>
    ) => {
      const { user, token } = action.payload;
      state.user = user;
      state.token = token;
      state.isAuthenticated = true;

      if (typeof window !== 'undefined') {
        localStorage.setItem('apex_token', token);
        localStorage.setItem('apex_user', JSON.stringify(user));
        document.cookie = `apex_token=${token}; path=/; max-age=86400; SameSite=Lax`;
        document.cookie = `apex_role=${user.role}; path=/; max-age=86400; SameSite=Lax`;
      }
    },
    updateUser: (state, action: PayloadAction<IUser>) => {
      state.user = action.payload;
      if (typeof window !== 'undefined') {
        localStorage.setItem('apex_user', JSON.stringify(action.payload));
        document.cookie = `apex_role=${action.payload.role}; path=/; max-age=86400; SameSite=Lax`;
      }
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;

      if (typeof window !== 'undefined') {
        localStorage.removeItem('apex_token');
        localStorage.removeItem('apex_user');
        document.cookie = 'apex_token=; path=/; max-age=0; SameSite=Lax';
        document.cookie = 'apex_role=; path=/; max-age=0; SameSite=Lax';
      }
    },
  },
});

export const { setCredentials, updateUser, logout } = authSlice.actions;
export default authSlice.reducer;
