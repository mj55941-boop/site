import { createContext, useContext } from 'react';
import { api } from './api';
import { useFetch } from './hooks';

const SiteContext = createContext({ settings: {}, loading: true });

export function SiteProvider({ children }) {
  const { data, loading } = useFetch(() => api.get('/api/settings'), [], {});
  return (
    <SiteContext.Provider value={{ settings: data || {}, loading }}>
      {children}
    </SiteContext.Provider>
  );
}

export const useSite = () => useContext(SiteContext);
