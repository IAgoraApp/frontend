import { createContext, useContext } from 'react';

export const ContextoGora = createContext(null);
export const useGora = () => useContext(ContextoGora);
