'use client';

import React from 'react';
import type { NotificationItem } from '@/features/dashboard/types/dashboard.types';
import { NotificationCenter } from '../notifications/NotificationCenter';

interface NotificationMenuProps {
  notifications?: NotificationItem[];
}

export const NotificationMenu: React.FC<NotificationMenuProps> = () => {
  return <NotificationCenter />;
};
