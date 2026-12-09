import { configureStore, createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

type Status = "idle" | "sending" | "success" | "error";

const contact = createSlice({
  name: "contact",
  initialState: { status: "idle" as Status, message: "" },
  reducers: {
    setFeedback: (_state, action: PayloadAction<{ status: Status; message: string }>) => action.payload,
  },
});

export const { setFeedback } = contact.actions;
export const makeStore = () => configureStore({ reducer: { contact: contact.reducer } });
export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
