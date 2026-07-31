import React from 'react';
import { DataTable } from '@/components/dashboard/DataTable';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { RoleBadge } from '@/components/dashboard/RoleBadge';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { MOCK_USERS } from '@/lib/auth/current-user';

export default function MayorUsersPage() {
  const usersList = Object.values(MOCK_USERS).map((user) => ({
    ...user,
    status: 'ACTIVE',
    assignedAsset: user.assignedAssetName || 'N/A',
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Account Management"
        description="System user directory, role permissions, and asset assignments."
        breadcrumb="Mayor / Users"
      />

      <SectionCard title="System Users Directory" description="Role-based municipal accounts">
        <DataTable
          columns={[
            { header: 'Name', accessorKey: 'name' },
            { header: 'Phone', accessorKey: 'phone' },
            { header: 'Role', cell: (row) => <RoleBadge role={row.role} /> },
            { header: 'Area', cell: (row) => row.areaName || 'Unassigned' },
            { header: 'Assigned Asset', accessorKey: 'assignedAsset' },
            { header: 'Account Status', cell: (row) => <StatusBadge status={row.status} /> },
            {
              header: 'Actions',
              cell: () => (
                <button className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200">
                  Edit Role
                </button>
              ),
            },
          ]}
          data={usersList}
          keyExtractor={(row) => row.id}
        />
      </SectionCard>
    </div>
  );
}
