
export interface Todo {
  id: string;
  created_at: string;
  task: string;
  is_completed: boolean;
  category: string;
  scope: 'personal' | 'public';
  due_date: string;
  priority: number;
}

export type Category = 'daily' | 'work' | 'personal' | 'shopping';
export type ViewMode = 'list' | 'calendar';
export type Scope = 'all' | 'personal' | 'public';

export const CATEGORIES: { value: Category; label: string; icon: string }[] = [
  { value: 'daily', label: '일상', icon: '🌸' },
  { value: 'work', label: '업무', icon: '💻' },
  { value: 'personal', label: '개인', icon: '🎀' },
  { value: 'shopping', label: '쇼핑', icon: '🛍️' },
];

export const SCOPES: { value: Scope; label: string; color: string }[] = [
  { value: 'all', label: '전체', color: 'bg-pink-400' },
  { value: 'personal', label: '사적 업무', color: 'bg-purple-400' },
  { value: 'public', label: '공적 업무', color: 'bg-blue-400' },
];
