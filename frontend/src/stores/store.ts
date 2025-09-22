import { configureStore } from '@reduxjs/toolkit';
import styleReducer from './styleSlice';
import mainReducer from './mainSlice';
import authSlice from './authSlice';

import usersSlice from "./users/usersSlice";
import billing_statementsSlice from "./billing_statements/billing_statementsSlice";
import pointsSlice from "./points/pointsSlice";
import virtual_goodsSlice from "./virtual_goods/virtual_goodsSlice";
import wwwSlice from "./www/wwwSlice";

export const store = configureStore({
  reducer: {
    style: styleReducer,
    main: mainReducer,
    auth: authSlice,

users: usersSlice,
billing_statements: billing_statementsSlice,
points: pointsSlice,
virtual_goods: virtual_goodsSlice,
www: wwwSlice,
  },
})

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch
