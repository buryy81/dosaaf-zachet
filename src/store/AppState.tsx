import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react';
import type { Action, AppState } from '../data/types';
import { reducer } from './reducer';
import { loadState, saveState } from './persistence';

const StateContext = createContext<AppState | null>(null);
const DispatchContext = createContext<Dispatch<Action> | null>(null);

type Props = {
  children: ReactNode;
  initialState?: AppState;
};

export function AppProvider({ children, initialState }: Props) {
  const [state, dispatch] = useReducer(reducer, initialState, (init) => init ?? loadState());

  useEffect(() => {
    saveState(state);
  }, [state]);

  return (
    <StateContext.Provider value={state}>
      <DispatchContext.Provider value={dispatch}>{children}</DispatchContext.Provider>
    </StateContext.Provider>
  );
}

export function useApp(): { state: AppState; dispatch: Dispatch<Action> } {
  const state = useContext(StateContext);
  const dispatch = useContext(DispatchContext);
  if (!state || !dispatch) throw new Error('useApp используется вне AppProvider');
  return { state, dispatch };
}
