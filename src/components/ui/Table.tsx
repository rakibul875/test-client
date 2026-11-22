import React from 'react';

export const Table: React.FC<React.TableHTMLAttributes<HTMLTableElement>> = ({
  children,
  className = '',
  ...props
}) => {
  return (
    <div className="w-full overflow-x-auto">
      <table className={`w-full text-left border-collapse text-sm ${className}`} {...props}>
        {children}
      </table>
    </div>
  );
};

export const TableHeader: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({
  children,
  className = '',
  ...props
}) => {
  return (
    <thead
      className={`border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 ${className}`}
      {...props}
    >
      {children}
    </thead>
  );
};

export const TableBody: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({
  children,
  className = '',
  ...props
}) => {
  return (
    <tbody
      className={`divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900 ${className}`}
      {...props}
    >
      {children}
    </tbody>
  );
};

export const TableRow: React.FC<React.HTMLAttributes<HTMLTableRowElement>> = ({
  children,
  className = '',
  ...props
}) => {
  return (
    <tr
      className={`transition-colors hover:bg-slate-50/60 dark:hover:bg-slate-800/40 ${className}`}
      {...props}
    >
      {children}
    </tr>
  );
};

export const TableHead: React.FC<React.ThHTMLAttributes<HTMLTableCellElement>> = ({
  children,
  className = '',
  ...props
}) => {
  return (
    <th
      className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 select-none ${className}`}
      {...props}
    >
      {children}
    </th>
  );
};

export interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  tabularNums?: boolean;
}

export const TableCell: React.FC<TableCellProps> = ({
  children,
  tabularNums = false,
  className = '',
  ...props
}) => {
  return (
    <td
      className={`px-4 py-3.5 text-slate-700 dark:text-slate-300 align-middle ${
        tabularNums ? 'tabular-nums font-mono' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </td>
  );
};

export const TableEmptyState: React.FC<{ message?: string; colSpan?: number }> = ({
  message = 'No data records available.',
  colSpan = 5,
}) => {
  return (
    <tr>
      <td
        colSpan={colSpan}
        className="px-4 py-12 text-center text-xs text-slate-400 dark:text-slate-500"
      >
        {message}
      </td>
    </tr>
  );
};
