import { useEffect, useState } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { getSales, type Sale } from "../services/sales";

// Defines the structure of the chart data
interface MonthlySales {
  month: string;
  sales: number;
}

function SalesChart() {
  const [salesData, setSalesData] = useState<MonthlySales[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch sales and prepare monthly revenue data
  useEffect(() => {
    const fetchSales = async () => {
      try {
        const sales: Sale[] = await getSales();

        // Exclude draft and cancelled sales
        const completedSales = sales.filter(
          (sale) =>
            sale.status.toLowerCase() !== "draft" &&
            sale.status.toLowerCase() !== "cancelled"
        );

        // Store the total sales amount for each month
        const monthlyTotals: Record<string, number> = {};

        completedSales.forEach((sale) => {
          const date = new Date(sale.created_at);

          // Create a month-year key, such as Dec 2026
          const monthKey = date.toLocaleDateString("en-IN", {
            month: "short",
            year: "numeric",
          });

          monthlyTotals[monthKey] =
            (monthlyTotals[monthKey] || 0) +
            Number(sale.total_amount);
        });

        // Convert monthly totals into chart data
        const chartData = Object.entries(monthlyTotals)
          .map(([month, sales]) => ({ month, sales }))
          .sort(
            (a, b) =>
              new Date(`1 ${a.month}`).getTime() -
              new Date(`1 ${b.month}`).getTime()
          );

        setSalesData(chartData);
      } catch (error) {
        console.error("Failed to load sales chart:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSales();
  }, []);

  // The most recent month that has sales, shown beside the heading
  const latest = salesData[salesData.length - 1];

  return (
    <div className="h-full flex flex-col bg-white border border-[#E9DFDA] rounded-2xl p-6">
      {/* Chart heading */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 mb-5 border-b border-[#EFE8F0]">
        <div>
          <h2 className="text-lg font-semibold text-[#453A4B]">
            Sales overview
          </h2>
          <p className="font-serif italic text-sm text-[#897A8D] mt-0.5">
            Monthly sales performance
          </p>
        </div>

        {latest && (
          <div className="text-right">
            <p className="text-xl font-semibold text-[#453A4B]">
              ₹{latest.sales.toLocaleString("en-IN")}
            </p>
            <p className="text-xs text-[#897A8D]">{latest.month}</p>
          </div>
        )}
      </div>

      {/* Show loading or empty data messages */}
      {loading ? (
        <div className="flex-1 min-h-72 flex items-center justify-center text-sm text-[#897A8D]">
          Loading sales data...
        </div>
      ) : salesData.length === 0 ? (
        <div className="flex-1 min-h-72 flex items-center justify-center text-sm text-[#897A8D]">
          No completed sales available yet.
        </div>
      ) : (
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={salesData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="#EFE8F0" vertical={false} />

              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tickMargin={10}
                tick={{ fill: "#897A8D", fontSize: 12 }}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#897A8D", fontSize: 12 }}
                tickFormatter={(value) => `₹${value.toLocaleString("en-IN")}`}
              />

              <Tooltip
                cursor={{ fill: "#F4EFF5" }}
                formatter={(value) => [
                  `₹${Number(value).toLocaleString("en-IN")}`,
                  "Sales",
                ]}
                contentStyle={{
                  backgroundColor: "#FFFFFF",
                  border: "1px solid #E4D8E6",
                  borderRadius: "10px",
                  color: "#453A4B",
                  fontSize: "13px",
                }}
              />

              {/* Rounded bars stay clear even with one month of data */}
              <Bar dataKey="sales" fill="#76577D" radius={[8, 8, 0, 0]} maxBarSize={56} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export default SalesChart;