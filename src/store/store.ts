import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";

import { attendanceApi } from "./features/attendance/attendanceApi";
import { authApi } from "./features/auth/authApi";
import { cameraApi } from "./features/camera/cameraApi";
import { healthApi } from "./features/health/healthApi";
import { hrApi } from "./features/hr/hrApi";
import { orgApi } from "./features/org/orgApi";

export const makeStore = () => {
  const store = configureStore({
    reducer: {
      [authApi.reducerPath]: authApi.reducer,
      [healthApi.reducerPath]: healthApi.reducer,
      [orgApi.reducerPath]: orgApi.reducer,
      [hrApi.reducerPath]: hrApi.reducer,
      [attendanceApi.reducerPath]: attendanceApi.reducer,
      [cameraApi.reducerPath]: cameraApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(
        authApi.middleware,
        healthApi.middleware,
        orgApi.middleware,
        hrApi.middleware,
        attendanceApi.middleware,
        cameraApi.middleware,
      ),
  });
  setupListeners(store.dispatch);
  return store;
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
