export type ListStatus = 'in-progress' | 'pending';

export interface ActiveList {
  id: string;
  title: string;
  subtitle: string;
  status: ListStatus;
  assignee: string;
  date: string;
  spent: string;
  budget: string;
  progress: number;
  productsReady: string;
}
