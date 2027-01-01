import { useMemo, useState } from 'react';
import { ActionIcon, Button, Select, Tooltip } from '@mantine/core';
import { ConfirmModal, DataTable, Icon, StaffCell, StatusBadge, TableToolbar, type AppColumnDef } from '../../../../components/common';
import { useDeleteEmployee, useResetPassword } from '../../../../hooks';
import type { Employee } from '../../../../services';
import type { ExportColumn } from '../../../../utils/export';
import { formatCurrency, formatDate, getAge } from '../../../../utils/format';
import { sumAllowances } from '../../../../utils/payroll';
import { EmployeeFormDrawer } from './EmployeeFormDrawer';
import { CITIZENSHIP_LABEL } from './employeeLabels';

const yesNo = (v: boolean) => (v ? 'Yes' : 'No');

const exportColumns: ExportColumn<Employee>[] = [
  { header: 'Employee Name', value: (e) => e.name },
  { header: 'Staff ID', value: (e) => e.staffId },
  { header: 'DOB', value: (e) => formatDate(e.dob) },
  { header: 'Age', value: (e) => getAge(e.dob) ?? '' },
  { header: 'Designation', value: (e) => e.designation },
  { header: 'Citizenship', value: (e) => CITIZENSHIP_LABEL[e.citizenship] },
  { header: 'Date Joined', value: (e) => formatDate(e.dateJoined) },
  { header: 'Basic Pay', value: (e) => formatCurrency(e.basicPay) },
  { header: 'Transport', value: (e) => formatCurrency(e.allowances.transport) },
  { header: 'EMT', value: (e) => formatCurrency(e.allowances.emt) },
  { header: 'Driving', value: (e) => formatCurrency(e.allowances.driving) },
  { header: 'Data', value: (e) => formatCurrency(e.allowances.data) },
  { header: 'Misc.', value: (e) => formatCurrency(e.allowances.misc) },
  { header: 'Total Allowances', value: (e) => formatCurrency(sumAllowances(e.allowances)) },
  { header: 'CPF', value: (e) => yesNo(e.cpfApplicable) },
  { header: 'MBMF', value: (e) => yesNo(e.mbmfApplicable) },
  { header: 'Status', value: (e) => (e.status === 'ACTIVE' ? 'Active' : 'Inactive') },
];

const allowanceColumn = (key: keyof Employee['allowances'], header: string): AppColumnDef<Employee> => ({
  id: key,
  header,
  accessorFn: (e) => e.allowances[key],
  cell: ({ row }) => (row.original.allowances[key] ? formatCurrency(row.original.allowances[key]) : '—'),
  meta: { align: 'right' },
});

export function EmployeeListTab({ employees: data, loading }: { employees: Employee[]; loading: boolean }) {
  const del = useDeleteEmployee();
  const reset = useResetPassword();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [designation, setDesignation] = useState<string | null>(null);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [toReset, setToReset] = useState<Employee | null>(null);
  const [toDelete, setToDelete] = useState<Employee | null>(null);

  const designations = useMemo(() => Array.from(new Set(data.map((e) => e.designation))).sort(), [data]);
  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.filter(
      (e) =>
        (status === 'ALL' || e.status === status) &&
        (!designation || e.designation === designation) &&
        (!q || e.name.toLowerCase().includes(q) || e.staffId.toLowerCase().includes(q)),
    );
  }, [data, search, status, designation]);

  const openForm = (employee: Employee | null) => {
    setEditing(employee);
    setFormOpen(true);
  };

  const columns = useMemo<AppColumnDef<Employee>[]>(
    () => [
      { id: 'name', header: 'Employee Name', accessorFn: (e) => e.name },
      { id: 'staffId', header: 'Staff ID', accessorFn: (e) => e.staffId },
      { id: 'dob', header: 'DOB', accessorFn: (e) => e.dob ?? '', cell: ({ row }) => formatDate(row.original.dob) },
      { id: 'age', header: 'Age', accessorFn: (e) => getAge(e.dob) ?? 0, cell: ({ row }) => getAge(row.original.dob) ?? '—', meta: { align: 'right' } },
      { id: 'designation', header: 'Designation', accessorFn: (e) => e.designation },
      { id: 'citizenship', header: 'Citizenship', accessorFn: (e) => CITIZENSHIP_LABEL[e.citizenship] },
      { id: 'joined', header: 'Date Joined', accessorFn: (e) => e.dateJoined ?? '', cell: ({ row }) => formatDate(row.original.dateJoined) },
      { id: 'basic', header: 'Basic Pay', accessorFn: (e) => e.basicPay, cell: ({ row }) => formatCurrency(row.original.basicPay), meta: { align: 'right' } },
      allowanceColumn('transport', 'Transport'),
      allowanceColumn('emt', 'EMT'),
      allowanceColumn('driving', 'Driving'),
      allowanceColumn('data', 'Data'),
      allowanceColumn('misc', 'Misc.'),
      { id: 'allow', header: 'Total Allowances', accessorFn: (e) => sumAllowances(e.allowances), cell: ({ row }) => formatCurrency(sumAllowances(row.original.allowances)), meta: { align: 'right' } },
      { id: 'cpf', header: 'CPF', accessorFn: (e) => yesNo(e.cpfApplicable) },
      { id: 'mbmf', header: 'MBMF', accessorFn: (e) => yesNo(e.mbmfApplicable) },
      { id: 'status', header: 'Status', accessorFn: (e) => e.status, cell: ({ row }) => (row.original.status === 'ACTIVE' ? 'Active' : <span className="text-rose-700">Inactive</span>) },
      {
        id: 'actions',
        header: 'Actions',
        enableSorting: false,
        meta: { align: 'center' },
        cell: ({ row }) => (
          <div className="flex justify-center gap-1">
            <Tooltip label="Edit"><ActionIcon size="sm" variant="subtle" color="gray" aria-label="Edit employee" onClick={() => openForm(row.original)}><Icon name="edit" size={15} /></ActionIcon></Tooltip>
            <Tooltip label="Reset password"><ActionIcon size="sm" variant="subtle" color="gray" aria-label="Reset password" onClick={() => setToReset(row.original)}><Icon name="lock" size={15} /></ActionIcon></Tooltip>
            <Tooltip label="Delete"><ActionIcon size="sm" variant="subtle" color="red" aria-label="Delete employee" onClick={() => setToDelete(row.original)}><Icon name="trash" size={15} /></ActionIcon></Tooltip>
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <>
      <div className="surface overflow-hidden">
        <TableToolbar title="Employees"
          search={search}
          onSearch={setSearch}
          exportColumns={exportColumns}
          exportRows={rows}
          chips={[
            ...(designation ? [{ label: designation, onClear: () => setDesignation(null) }] : []),
            ...(status === 'ALL' ? [] : [{ label: status === 'ACTIVE' ? 'Active' : 'Inactive', onClear: () => setStatus('ALL') }]),
          ]}
          onResetFilters={() => {
            setDesignation(null);
            setStatus('ALL');
          }}
          filters={
            <>
              <Select label="Designation" placeholder="All designations" clearable comboboxProps={{ withinPortal: false }} data={designations} value={designation} onChange={setDesignation} />
              <Select
                label="Status"
                allowDeselect={false}
                comboboxProps={{ withinPortal: false }}
                value={status}
                onChange={(v) => setStatus(v as typeof status)}
                data={[{ value: 'ALL', label: 'All status' }, { value: 'ACTIVE', label: 'Active' }, { value: 'INACTIVE', label: 'Inactive' }]}
              />
            </>
          }
          action={<Button leftSection={<Icon name="plus" size={16} />} onClick={() => openForm(null)}>Add Employee</Button>}
        />
        <DataTable
          data={rows}
          columns={columns}
          id="employees"
          initialSort={{ id: 'name', desc: false }}
          loading={loading}
          getRowId={(e) => String(e.id)}
          emptyTitle="No employees found"
          emptyIcon="users"
          emptyAction={<Button variant="light" onClick={() => { setSearch(''); setStatus('ALL'); setDesignation(null); }}>Clear filters</Button>}
          renderMobileCard={(e) => (
            <div className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <StaffCell name={e.name} staffId={e.staffId} sub={e.designation} />
                <StatusBadge dot label={e.status === 'ACTIVE' ? 'Active' : 'Inactive'} variant={e.status === 'ACTIVE' ? 'success' : 'neutral'} />
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Basic <b className="tabular text-slate-900">{formatCurrency(e.basicPay)}</b></span>
                <div className="flex gap-1">
                  <Button size="compact-sm" variant="default" onClick={() => openForm(e)}>Edit</Button>
                  <Button size="compact-sm" variant="default" onClick={() => setToReset(e)}>Password</Button>
                  <Button size="compact-sm" variant="light" color="red" onClick={() => setToDelete(e)}>Delete</Button>
                </div>
              </div>
            </div>
          )}
        />
      </div>

      <EmployeeFormDrawer opened={formOpen} employee={editing} existing={data} onClose={() => setFormOpen(false)} />
      <ConfirmModal
        opened={!!toReset}
        title="Reset password?"
        message={toReset ? `A default password will be set for ${toReset.name} (${toReset.staffId}).` : ''}
        confirmLabel="Reset password"
        loading={reset.isPending}
        onClose={() => setToReset(null)}
        onConfirm={() => toReset && reset.mutate(toReset, { onSettled: () => setToReset(null) })}
      />
      <ConfirmModal
        opened={!!toDelete}
        title="Delete employee?"
        message={toDelete ? `${toDelete.name} (${toDelete.staffId}) will be permanently removed. Consider marking them inactive instead to keep payroll history.` : ''}
        loading={del.isPending}
        onClose={() => setToDelete(null)}
        onConfirm={() => toDelete && del.mutate(toDelete.id, { onSettled: () => setToDelete(null) })}
      />
    </>
  );
}
