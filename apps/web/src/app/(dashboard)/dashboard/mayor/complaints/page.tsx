import React from 'react';
import { DataTable } from '@/components/dashboard/DataTable';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';

export default function MayorComplaintsPage() {
  const complaintsData = [
    {
      id: 'CMP-402',
      house: 'House #12/A',
      area: 'Ward 01 - Gulshan',
      category: 'Delayed Pickup',
      assignedAuthority: 'Ward Inspector',
      age: '2.5 hrs',
      status: 'In Progress',
    },
    {
      id: 'CMP-399',
      house: 'House #44/C',
      area: 'Ward 02 - Banani',
      category: 'STS Odor Issue',
      assignedAuthority: 'STS Manager',
      age: '5.0 hrs',
      status: 'In Progress',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="City-Wide Complaint Administration"
        description="High-level escalation and oversight of citizen service complaints."
        breadcrumb="Mayor / Complaints"
      />

      <SectionCard title="Municipal Complaints Register" description="Cross-ward active grievances">
        <DataTable
          columns={[
            { header: 'Complaint ID', accessorKey: 'id' },
            { header: 'House', accessorKey: 'house' },
            { header: 'Area', accessorKey: 'area' },
            { header: 'Category', accessorKey: 'category' },
            { header: 'Assigned Authority', accessorKey: 'assignedAuthority' },
            { header: 'Age', accessorKey: 'age' },
            { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
            {
              header: 'Actions',
              cell: () => (
                <button className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700">
                  Escalate
                </button>
              ),
            },
          ]}
          data={complaintsData}
          keyExtractor={(row) => row.id}
        />
      </SectionCard>
    </div>
  );
}
