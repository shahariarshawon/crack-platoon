import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth/current-user';
import { getRoleDashboardPath } from '@/lib/auth/role-redirect';

export default function DashboardRootPage() {
  const user = getCurrentUser();
  const targetPath = getRoleDashboardPath(user.role);
  redirect(targetPath);
}
