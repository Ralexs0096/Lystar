import { ActiveList } from '../../types/active-list';

export const ACTIVE_LISTS: ActiveList[] = [
  {
    id: '1',
    title: 'Compras 6 Nov',
    subtitle: 'Supermercado Central • Creada hoy',
    status: 'in-progress',
    assignee: 'Annette',
    date: 'Hoy',
    spent: 'C$ 48.50',
    budget: 'C$ 64.00',
    progress: 72,
    productsReady: '18 de 25 productos listos',
  },
  {
    id: '2',
    title: 'Súper 13 Nov',
    subtitle: 'Mercado Oriental • Programada',
    status: 'pending',
    assignee: 'Alex',
    date: '13 Nov',
    spent: 'C$ 0.00',
    budget: 'C$ 120.00',
    progress: 0,
    productsReady: '',
  },
];
