import { Users, UserCheck, UserX } from "lucide-react";

import type { CustomerStats } from "../types/customer.types";

type CustomerStatsProps = {
  stats: CustomerStats;
};

export default function CustomerStatsCards({
  stats,
}: CustomerStatsProps) {
  const cards = [
    {
      title: "Total Customers",
      value: stats.total,
      icon: Users,
      color: "text-indigo-600",
      background: "bg-indigo-50",
    },
    {
      title: "Active Customers",
      value: stats.active,
      icon: UserCheck,
      color: "text-emerald-600",
      background: "bg-emerald-50",
    },
    {
      title: "Inactive Customers",
      value: stats.inactive,
      icon: UserX,
      color: "text-slate-600",
      background: "bg-slate-100",
    },
  ];

  return (
    <section
      aria-label="Customer statistics"
      className="mb-6 grid gap-4 sm:grid-cols-3"
    >
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <article
            key={card.title}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">{card.title}</p>

              <div className={`rounded-lg p-2 ${card.background}`}>
                <Icon size={20} className={card.color} />
              </div>
            </div>

            <p className="mt-3 text-2xl font-bold text-slate-900">
              {card.value}
            </p>
          </article>
        );
      })}
    </section>
  );
}