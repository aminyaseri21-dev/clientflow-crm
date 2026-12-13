
import {
  ArrowDownRight,
  ArrowUpRight,
  BriefcaseBusiness,
  CircleDollarSign,
  Users,
  CheckCircle2,
  Clock3,
  Plus,
  MoreHorizontal,
} from "lucide-react";

const stats = [
  {
    title: "Total Customers",
    value: "2,420",
    change: "+12.8%",
    positive: true,
    icon: Users,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Active Deals",
    value: "184",
    change: "+8.2%",
    positive: true,
    icon: BriefcaseBusiness,
    color: "bg-purple-50 text-purple-600",
  },
  {
    title: "Revenue",
    value: "$48,290",
    change: "+16.4%",
    positive: true,
    icon: CircleDollarSign,
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "Pending Tasks",
    value: "28",
    change: "-3.1%",
    positive: false,
    icon: CheckCircle2,
    color: "bg-orange-50 text-orange-600",
  },
];

const deals = [
  {
    name: "Website Redesign",
    customer: "Acme Corporation",
    amount: "$12,500",
    status: "Negotiation",
    color: "bg-amber-50 text-amber-700",
  },
  {
    name: "Mobile Application",
    customer: "Nova Technologies",
    amount: "$8,400",
    status: "In Progress",
    color: "bg-blue-50 text-blue-700",
  },
  {
    name: "Annual Software Plan",
    customer: "Bright Solutions",
    amount: "$6,200",
    status: "Qualified",
    color: "bg-purple-50 text-purple-700",
  },
  {
    name: "Cloud Migration",
    customer: "Vertex Systems",
    amount: "$15,800",
    status: "Negotiation",
    color: "bg-amber-50 text-amber-700",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen min-w-0 flex-1 bg-slate-50 p-5 md:p-8">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">
            Your workspace
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Here&apos;s what&apos;s happening with your business today.
          </p>
        </div>

        <button className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700">
          <Plus size={18} />
          Add New
        </button>
      </header>

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          const ChangeIcon = stat.positive
            ? ArrowUpRight
            : ArrowDownRight;

          return (
            <article
              key={stat.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {stat.title}
                </p>
                <div className={`rounded-lg p-2 ${stat.color}`}>
                  <Icon size={20} />
                </div>
              </div>

              <div className="mt-5 flex items-end justify-between">
                <h2 className="text-2xl font-bold text-slate-900">
                  {stat.value}
                </h2>
                <span
                  className={`flex items-center gap-1 text-xs font-semibold ${
                    stat.positive
                      ? "text-emerald-600"
                      : "text-red-600"
                  }`}
                >
                  <ChangeIcon size={15} />
                  {stat.change}
                </span>
              </div>

              <p className="mt-2 text-xs text-slate-400">
                Compared to last month
              </p>
            </article>
          );
        })}
      </section>

      <section className="mt-8 grid gap-6 xl:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">
                Revenue Overview
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Revenue performance during the last 7 months
              </p>
            </div>

            <button className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-600">
              Last 7 months
            </button>
          </div>

          <div className="mt-8 flex h-52 items-end justify-between gap-3">
            {[42, 65, 50, 78, 58, 90, 72].map((height, index) => (
              <div
                key={index}
                className="flex h-full flex-1 flex-col items-center justify-end gap-3"
              >
                <div className="flex h-full w-full items-end">
                  <div
                    className="w-full rounded-t-md bg-indigo-500 transition hover:bg-indigo-700"
                    style={{ height: `${height}%` }}
                  />
                </div>
                <span className="text-xs text-slate-400">
                  {["Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][index]}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-semibold text-slate-900">
            Tasks Summary
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Your task progress
          </p>

          <div className="mt-8 flex items-center justify-center">
            <div className="flex h-36 w-36 flex-col items-center justify-center rounded-full border-[12px] border-indigo-100">
              <span className="text-3xl font-bold text-slate-900">
                72%
              </span>
              <span className="text-xs text-slate-500">
                Completed
              </span>
            </div>
          </div>

          <div className="mt-8 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                Completed
              </span>
              <span className="font-semibold text-slate-900">72</span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full bg-orange-400" />
                In progress
              </span>
              <span className="font-semibold text-slate-900">28</span>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-6">
          <div>
            <h2 className="font-semibold text-slate-900">
              Recent Deals
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Track your latest sales opportunities
            </p>
          </div>

          <button className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
            View all
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4 font-medium">Deal</th>
                <th className="px-6 py-4 font-medium">Customer</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {deals.map((deal) => (
                <tr key={deal.name} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-medium text-slate-900">
                    {deal.name}
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    {deal.customer}
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-900">
                    {deal.amount}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${deal.color}`}>
                      {deal.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button aria-label={`More actions for ${deal.name}`}>
                      <MoreHorizontal
                        size={19}
                        className="text-slate-400"
                      />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <footer className="mt-8 flex items-center justify-between text-xs text-slate-400">
        <span>© 2026 ClientFlow. All rights reserved.</span>
        <span className="flex items-center gap-1">
          <Clock3 size={13} />
          Updated just now
        </span>
      </footer>
    </main>
  );
}
