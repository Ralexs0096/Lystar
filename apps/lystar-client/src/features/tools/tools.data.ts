import { MaterialIcons } from '@expo/vector-icons';

export interface ToolModuleItem {
  icon: keyof typeof MaterialIcons.glyphMap;
  iconColor: string;
  iconBg: string;
  title: string;
  subtitle: string;
  badge?: string;
  metric?: string;
  progress?: number;
  hoverBorder?: string;
  /** Expo Router path opened when the tool card is pressed. */
  href?: `/${string}`;
}

export const TOOL_MODULES: ToolModuleItem[] = [
  {
    icon: 'playlist-add',
    iconColor: '#2563eb',
    iconBg: '#eff6ff',
    title: 'Nueva Lista',
    subtitle: 'Planificar y asignar compra',
    hoverBorder: 'active:border-blue-300',
  },
  {
    icon: 'inventory-2',
    iconColor: '#2563eb',
    iconBg: '#eff6ff',
    title: 'Catálogo',
    subtitle: '142 productos y precios base',
    badge: 'Ayer',
    hoverBorder: 'active:border-blue-300',
    href: '/catalog',
  },
  {
    icon: 'insights',
    iconColor: '#2563eb',
    iconBg: '#eff6ff',
    title: 'Reportes de Gastos',
    subtitle: 'Carnes 38% del mes',
    metric: 'C$ 312.80',
    progress: 65,
    hoverBorder: 'active:border-blue-300',
  },
  {
    icon: 'history',
    iconColor: '#d97706',
    iconBg: '#fffbeb',
    title: 'Historial',
    subtitle: '28 listas cerradas',
    badge: '28 listas',
    hoverBorder: 'active:border-amber-300',
  },
];
