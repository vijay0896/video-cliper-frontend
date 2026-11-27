/**
 * @file src/components/layout/sidebar.types.js
 * @description Centralized navigation route definitions and metadata
 */
import {
  LayoutDashboard,
  Image,
  Clapperboard,
  Settings,
} from 'lucide-react';

export const NAVIGATION_ITEMS = [
  {
    id: 'dashboard',
    path: '/',
    ord: '01',
    icon: LayoutDashboard,
    label: 'Clip Generator',
    short: 'Clips',
    primary: true,
  },
  {
    id: 'thumbnails',
    path: '/thumbnails',
    ord: '02',
    icon: Image,
    label: 'YouTube Studio',
    short: 'Studio',
    primary: true,
  },
  {
    id: 'ai-reels',
    path: '/ai-reels',
    ord: '03',
    icon: Clapperboard,
    label: 'AI Reels',
    short: 'AI Reels',
    primary: true,
  },
  {
    id: 'settings',
    path: '/settings',
    ord: '04',
    icon: Settings,
    label: 'Settings',
    short: 'Settings',
  },
];

