import React, { createContext, useContext } from 'react';

export const NarrationContext = createContext(null);

export function useNarration() {
  const value = useContext(NarrationContext);
  if (!value) {
    throw new Error('useNarration must be used inside NarrationContext.Provider');
  }
  return value;
}
