import { SalesReport } from "../types/report";

interface Props {
  data: SalesReport[];
}

const ReportTable = ({ data }: Props) => {
  if (data.length === 0) {
    return (
      <p className="text-center text-gray-500 mt-4">
        Data laporan belum tersedia
      </p>
    );
  }

  return (
    <div className="overflow-x-auto mt-4">
      <table className="min-w-full border border-gray-200 rounded">
        <thead className="bg-gray-100">
          <tr>
            <th className="border px-4 py-2">Tanggal</th>
            <th className="border px-4 py-2">Order ID</th>
            <th className="border px-4 py-2">Total (Rp)</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => (
            <tr key={index} className="text-center">
              <td className="border px-4 py-2">{item.date}</td>
              <td className="border px-4 py-2">{item.order_id}</td>
              <td className="border px-4 py-2">
                Rp {item.total.toLocaleString("id-ID")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ReportTable;
