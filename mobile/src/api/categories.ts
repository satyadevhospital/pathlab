import { apiClient } from './client';
import { Category } from './types';

export async function fetchCategories() {
  const { data } = await apiClient.get<{ categories: Category[] }>('/categories');
  return data.categories;
}
