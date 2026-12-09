import { createContext, useContext } from 'react';
import { api } from './api';
import { useFetch } from './hooks';

const AdminContext = createContext({ schema: null, categories: [] });

export function AdminProvider({ children }) {
  const { data: schema, loading: schemaLoading, error } = useFetch(() => api.get('/api/admin/schema'), [], null);
  const { data: categories } = useFetch(() => api.get('/api/categories'), [], []);

  return (
    <AdminContext.Provider value={{ schema, schemaLoading, error, categories: categories || [] }}>
      {children}
    </AdminContext.Provider>
  );
}

export const useAdmin = () => useContext(AdminContext);

export const selectOptions = (field, categories) => {
  if (field.options) {
    return field.options.map((option) => (typeof option === 'string'
      ? { value: option, label: option }
      : option));
  }
  if (field.optionsSource === 'categories') {
    return categories.map((category) => ({ value: String(category.id), label: category.title }));
  }
  return [];
};

/** ISO timestamp -> value for <input type="datetime-local"> (local time). */
export const toLocalInput = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
