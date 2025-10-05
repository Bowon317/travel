import React from 'react';

const DataTable = ({ columns, data, actions }) => (
  <div className="table-responsive">
    <table className="table table-striped table-bordered">
      <thead className="table-light">
        <tr>
          {columns.map(col => <th key={col.key}>{col.label}</th>)}
          {actions && <th>การจัดการ</th>}
        </tr>
      </thead>
      <tbody>
        {data.length === 0 ? (
          <tr><td colSpan={columns.length + (actions ? 1 : 0)} className="text-center">ไม่มีข้อมูล</td></tr>
        ) : data.map((row, idx) => (
          <tr key={row.id || idx}>
            {columns.map(col => <td key={col.key}>{row[col.key]}</td>)}
            {actions && <td>{actions(row)}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default DataTable;
