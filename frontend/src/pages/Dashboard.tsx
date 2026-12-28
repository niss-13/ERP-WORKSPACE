
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Users,
  Package,
  UserRound,
  AlertTriangle,
  Plus,
  Truck,
  ShoppingCart,
  ChartNoAxesColumnIncreasing,
  FileText,
  ArrowUpRight,
  RefreshCw,
  Activity,
} from "lucide-react";

import {
  getDashboardSummary,
  type DashboardSummary,
} from "../services/dashboard";

import SalesChart from "../components/SalesChart";
import RecentActivity from "../components/RecentActivity";

// Dashboard metric cards

const metrics = [
  {
    title: "Total sales",
    dataKey: "total_sales" as const,
    description: "Recorded sales orders",
    icon: ChartNoAxesColumnIncreasing,
    to: "/sales",
    bg: "bg-[#F1DFDA]",
    accent: "text-[#A36F67]",
    border: "border-[#E4C9C1]",
  },
  {
    title: "Total purchases",
    dataKey: "total_purchases" as const,
    description: "Recorded purchase orders",
    icon: ShoppingCart,
    to: "/purchases",
    bg: "bg-[#F1E7D4]",
    accent: "text-[#987746]",
    border: "border-[#E3D3B6]",
  },
  {
    title: "Total products",
    dataKey: "total_products" as const,
    description: "Products in your inventory",
    icon: Package,
    to: "/products",
    bg: "bg-[#DFE9DE]",
    accent: "text-[#57745A]",
    border: "border-[#C7D8C5]",
  },
  {
    title: "Total customers",
    dataKey: "total_customers" as const,
    description: "Registered customers",
    icon: UserRound,
    to: "/customers",
    bg: "bg-[#E8DCEB]",
    accent: "text-[#76577D]",
    border: "border-[#D7C4DB]",
  },
  {
    title: "Total suppliers",
    dataKey: "total_suppliers" as const,
    description: "Registered suppliers",
    icon: Truck,
    to: "/suppliers",
    bg: "bg-[#F1DFDA]",
    accent: "text-[#A36F67]",
    border: "border-[#E4C9C1]",
  },
  {
    title: "Total employees",
    dataKey: "total_employees" as const,
    description: "People in your organisation",
    icon: Users,
    to: "/employees",
    bg: "bg-[#E8DCEB]",
    accent: "text-[#76577D]",
    border: "border-[#D7C4DB]",
  },
];


// Business process flow
const flow = [
  {
    name: "Suppliers",
    icon: Truck,
    note: "Your vendors",
    to: "/suppliers",
    bg: "bg-[#E8DCEB]",
    color: "text-[#76577D]",
  },
  {
    name: "Purchases",
    icon: ShoppingCart,
    note: "Stock coming in",
    to: "/purchases",
    bg: "bg-[#F1E7D4]",
    color: "text-[#987746]",
  },
  {
    name: "Products",
    icon: Package,
    note: "Your inventory",
    to: "/products",
    bg: "bg-[#DFE9DE]",
    color: "text-[#57745A]",
  },
  {
    name: "Sales",
    icon: ChartNoAxesColumnIncreasing,
    note: "Stock going out",
    to: "/sales",
    bg: "bg-[#F1DFDA]",
    color: "text-[#A36F67]",
  },
  {
    name: "Invoices",
    icon: FileText,
    note: "Customer billing",
    to: "/invoices",
    bg: "bg-[#E5E0EC]",
    color: "text-[#6F6487]",
  },
];

// Dashboard quick actions
const quickActions = [
  { label: "Add employee", to: "/employees" },
  { label: "Add product", to: "/products" },
  { label: "Add customer", to: "/customers" },
];

// Reusable section heading
function SectionTitle({
  title,
  detail,
}: {
  title: string;
  detail?: string;
}) {
  return (
    <div className="mb-4 flex items-end justify-between gap-3">
      <div>
        <h2 className="font-serif text-2xl italic text-[#514354]">
          {title}
        </h2>

        {detail && (
          <p className="mt-1 text-xs text-[#8B7D89]">
            {detail}
          </p>
        )}
      </div>

      <span className="mb-1 h-px flex-1 bg-[#E6DCE3]" />
    </div>
  );
}

// Formats financial values as Indian rupees
function formatRupees(value: number | string | undefined) {
  return value != null
    ? `₹${Number(value).toLocaleString("en-IN")}`
    : "—";
}

// Loading placeholder for dashboard cards
function DashboardSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse border border-[#E9DFDA] bg-white p-5"
        >
          <div className="h-3 w-28 bg-[#F0EBE8]" />
          <div className="mt-6 h-8 w-20 bg-[#F0EBE8]" />
          <div className="mt-3 h-3 w-36 bg-[#F0EBE8]" />
        </div>
      ))}
    </div>
  );
}

function Dashboard() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Fetch dashboard information from the backend
  const fetchSummary = async () => {
    try {
      setError(false);

      const data = await getDashboardSummary();
      setSummary(data);
    } catch (err) {
      console.error("Failed to load dashboard summary:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  // Current date for the welcome section
  const now = new Date();

  const weekday = now.toLocaleDateString("en-IN", {
    weekday: "short",
  });

  const month = now.toLocaleDateString("en-IN", {
    month: "long",
  });

  // Financial figures displayed on the dashboard
  const totals = [
    {
      title: "Total sales value",
      value: summary?.total_sales_value,
      note: "Revenue generated from sales",
      icon: ChartNoAxesColumnIncreasing,
      bg: "bg-[#F1DFDA]",
      border: "border-[#E4C9C1]",
      accent: "text-[#A36F67]",
    },
    {
      title: "Total purchase value",
      value: summary?.total_purchase_value,
      note: "Value of recorded purchases",
      icon: ShoppingCart,
      bg: "bg-[#E8DCEB]",
      border: "border-[#D7C4DB]",
      accent: "text-[#76577D]",
    },
  ];

  const lowStockCount = Number(summary?.low_stock_products ?? 0);

  return (
    <div className="space-y-7">

      {/* Welcome section */}
      <section className="relative overflow-hidden rounded-xl bg-[#514354] px-6 py-6 sm:px-8 sm:py-7">

        <div className="flex items-center justify-between gap-5">

          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D9C3DB]">
              Your workspace
            </p>

            <h1 className="mt-2 font-serif text-3xl leading-tight text-white sm:text-4xl">
              Welcome back.
              <span className="block font-normal italic text-[#E8C5B9]">
                Your business, at a glance.
              </span>
            </h1>

            <p className="mt-3 max-w-lg text-xs leading-6 text-[#E1D8E3] sm:text-sm">
              Keep an eye on your people, inventory and business performance.
            </p>
          </div>

          {/* Date tile */}
          <div className="hidden w-24 shrink-0 flex-col items-center justify-center border border-white/20 bg-white/10 py-4 sm:flex">
            <p className="font-serif text-sm italic text-[#E8C5B9]">
              {weekday}
            </p>

            <p className="mt-1 text-4xl font-semibold leading-tight text-white">
              {now.getDate()}
            </p>

            <p className="mt-1 text-xs text-[#E1D8E3]">
              {month}
            </p>
          </div>
        </div>
</section>


{/* Quick access */}
<section>
  <div className="mb-3 flex items-center justify-between">
    <h2 className="font-serif text-xl italic text-[#514354]">
      Quick access
    </h2>
    <span className="text-[10px] uppercase tracking-wider text-[#968A94]">
      Shortcuts
    </span>
  </div>

  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
    {quickActions.map((action) => (
      <Link
        key={action.label}
        to={action.to}
        className="group flex items-center justify-between border border-[#E9DFDA] bg-white px-4 py-3 transition-colors hover:border-[#C7A6C9] hover:bg-[#FBF8FA]"
      >
        <span className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center bg-[#E8DCEB] text-[#76577D]">
            <Plus size={15} />
          </span>

          <span className="text-xs font-semibold text-[#514354]">
            {action.label}
          </span>
        </span>

        <ArrowUpRight
          size={15}
          className="text-[#9A789F] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        />
      </Link>
    ))}
  </div>
</section>


      {/* Operational overview */}
      <section>
        <SectionTitle
          title="Business overview"
          detail="A quick look at your organisation and inventory."
        />

        {loading ? (
          <DashboardSkeleton />
        ) : error ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border border-[#E4C9C1] bg-[#F1DFDA] px-5 py-4">
            <div>
              <p className="text-sm font-semibold text-[#514354]">
                Dashboard information unavailable
              </p>
              <p className="mt-1 text-xs text-[#8B6B67]">
                We couldn't retrieve the latest figures.
              </p>
            </div>

            <button
              onClick={() => {
                setLoading(true);
                fetchSummary();
              }}
              className="inline-flex items-center gap-2 border border-[#D7B7AE] bg-white px-3 py-2 text-xs font-medium text-[#765F70] hover:bg-[#FAF4F1]"
            >
              <RefreshCw size={13} />
              Try again
            </button>
          </div>
        ) : (
          
<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
  {metrics.map((metric) => {
    const Icon = metric.icon;

    return (
      <Link
        key={metric.title}
        to={metric.to}
        className={`${metric.bg} group relative min-w-0 border ${metric.border} p-4 transition-colors duration-200 hover:brightness-[0.98] focus-visible:outline-2 focus-visible:outline-[#514354]`}
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[#514354]">
            {metric.title}
          </p>

          <Icon
            size={16}
            strokeWidth={1.7}
            className={`${metric.accent} shrink-0`}
          />
        </div>

        <div className="mt-5 flex items-end justify-between">
          <p className="text-3xl font-semibold tracking-tight text-[#382B3C] tabular-nums">
            {summary ? summary[metric.dataKey] : "—"}
          </p>

          <ArrowUpRight
            size={15}
            className={`${metric.accent} mb-1 opacity-0 transition-opacity group-hover:opacity-100`}
          />
        </div>

        <p className="mt-2 font-serif text-sm italic text-[#766A76]">
          {metric.description}
        </p>
      </Link>
    );
  })}
        </div>
        )}
      </section>

      {/* Attention area */}
      <section>
        <SectionTitle
          title="Needs attention"
          detail="Inventory information that may require your attention."
        />

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">

          {/* Low stock summary */}
          <Link
            to="/products"
            className="flex items-center justify-between gap-4 border border-[#E3D3B6] bg-[#F1E7D4] px-5 py-5 transition-colors hover:bg-[#EEE2CB]"
          >
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-white/70 text-[#987746]">
                <AlertTriangle size={19} strokeWidth={1.7} />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#514354]">
                  Low-stock products
                </p>

                <p className="mt-1 text-xs text-[#86745B]">
                  Products below their minimum stock level.
                </p>
              </div>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-2xl font-semibold tabular-nums text-[#765B32]">
                {summary ? lowStockCount : "—"}
              </p>
              <p className="text-[10px] text-[#86745B]">
                {lowStockCount === 1 ? "product" : "products"}
              </p>
            </div>
          </Link>

          {/* Business activity summary */}
          <Link
            to="/sales"
            className="flex items-center justify-between gap-4 border border-[#D7C4DB] bg-[#E8DCEB] px-5 py-5 transition-colors hover:bg-[#E2D5E5]"
          >
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-white/70 text-[#76577D]">
                <Activity size={19} strokeWidth={1.7} />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#514354]">
                  Sales management
                </p>

                <p className="mt-1 text-xs text-[#806D82]">
                  Review sales orders and their current status.
                </p>
              </div>
            </div>

            <ArrowUpRight
              size={17}
              className="shrink-0 text-[#76577D]"
            />
          </Link>
        </div>
      </section>

      {/* Financial overview */}
      <section>
        <SectionTitle
          title="Financial overview"
          detail="Recorded sales and purchase values."
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {totals.map(
            ({ title, value, note, icon: Icon, bg, border, accent }) => (
              <div
                key={title}
                className={`${bg} border ${border} px-5 py-5`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#514354]">
                    {title}
                  </p>

                  <Icon
                    size={17}
                    strokeWidth={1.7}
                    className={accent}
                  />
                </div>

                <p className="mt-5 text-3xl font-semibold tracking-tight text-[#382B3C] tabular-nums">
                  {formatRupees(value)}
                </p>

                <p className={`mt-2 font-serif text-sm italic ${accent}`}>
                  {note}
                </p>
              </div>
            )
          )}
        </div>
      </section>

      {/* Business process flow */}
      <section>
        <SectionTitle
          title="How your business flows"
          detail="Move between the main stages of your business operations."
        />

        <div className="border border-[#E9DFDA] bg-white px-5 py-5 sm:px-6">
          <ol className="grid grid-cols-2 gap-x-5 gap-y-6 sm:grid-cols-5">
            {flow.map(
              ({ name, icon: StepIcon, note, to, bg, color }, index) => (
                <li key={name}>
                  <Link
                    to={to}
                    className="group block focus-visible:outline-2 focus-visible:outline-[#514354]"
                  >
                    <div className="mb-3 flex items-center gap-2">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center ${bg} ${color} transition-transform group-hover:scale-105`}
                      >
                        <StepIcon size={17} strokeWidth={1.7} />
                      </span>

                      {index < flow.length - 1 && (
                        <span className="hidden h-px flex-1 bg-[#DCCED9] sm:block" />
                      )}
                    </div>

                    <p className="text-xs font-semibold text-[#514354]">
                      {name}
                    </p>

                    <p className="mt-1 font-serif text-sm italic text-[#8B7D89]">
                      {note}
                    </p>
                  </Link>
                </li>
              )
            )}
          </ol>
        </div>
      </section>

      {/* Sales chart and recent activity */}
      <section>
        <SectionTitle
          title="Sales and activity"
          detail="A closer look at your business transactions."
        />

        <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-[3fr_2fr]">
          <div className="min-w-0 border border-[#E9DFDA] bg-white p-3 sm:p-4">
            <SalesChart />
          </div>

          <div className="min-w-0 border border-[#E9DFDA] bg-white p-3 sm:p-4">
            <RecentActivity />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E9DFDA] pt-4 pb-2">
        <p className="text-[10px] text-[#968A94]">
          ERP Workspace · Business overview
        </p>

        <p className="flex items-center gap-1.5 text-[10px] text-[#968A94]">
          <Activity size={11} />
          Dashboard information from your workspace
        </p>
      </footer>
    </div>
  );
}

export default Dashboard;
