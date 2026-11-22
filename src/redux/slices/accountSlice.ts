import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { IBankAccount } from '@/types/banking';

interface AccountState {
  selectedAccountId: string | null;
  accounts: IBankAccount[];
}

const initialState: AccountState = {
  selectedAccountId: null,
  accounts: [],
};

export const accountSlice = createSlice({
  name: 'account',
  initialState,
  reducers: {
    setSelectedAccountId: (state, action: PayloadAction<string | null>) => {
      state.selectedAccountId = action.payload;
    },
    setAccounts: (state, action: PayloadAction<IBankAccount[]>) => {
      state.accounts = action.payload;
      if (!state.selectedAccountId && action.payload.length > 0) {
        state.selectedAccountId = action.payload[0]._id;
      }
    },
  },
});

export const { setSelectedAccountId, setAccounts } = accountSlice.actions;
export default accountSlice.reducer;
