import { createContext, useContext } from 'react';
import type { User } from './types';

interface CurrentUser {
  user: User;
  replaceUser: (user: User) => void;
}

export const CurrentUserContext = createContext<CurrentUser | null>(null);

export function useCurrentUser(): CurrentUser {
  const currentUser = useContext(CurrentUserContext);
  if (!currentUser) {
    throw new Error('useCurrentUser must be used inside the signed-in layout');
  }
  return currentUser;
}
