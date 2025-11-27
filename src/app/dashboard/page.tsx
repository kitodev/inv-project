"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import StatCard from "@/components/stat-card";
import ReferralTable from "@/components/referral-table";
import Payout from "@/components/payout";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSkeleton from "@/components/dashboard-skeleton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  MonthlyConversionsChart,
  MonthlyEarningsChart,
} from "@/components/dashboard-charts";

export default function Dashboard() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const { stats, userData, loading, monthlyConversions, monthlyEarnings } =
    useDashboardData(user?.uid);

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
  }, [authLoading, user, router]);

  const statCards = useMemo(
    () => [
      {
        title: "Total Referrals",
        value: stats.totalReferrals,
        subtitle: "People who signed up using your affiliate link",
      },
      {
        title: "Converted Referrals",
        value: stats.convertedReferrals,
        subtitle: "Referred users who became paying customers",
      },
      {
        title: "Conversion Rate",
        value: `${stats.totalReferrals > 0 ? Math.round((stats.convertedReferrals / stats.totalReferrals) * 100) : 0}%`,
        subtitle: "Percentage of referrals that became customers",
      },
      {
        title: "Earnings This Month",
        value: `$${stats.monthlyEarnings}`,
        subtitle: "Total rewards earned in the current month",
      },
      {
        title: "Total Earnings",
        value: `$${stats.totalEarnings}`,
        subtitle: "Lifetime rewards earned from all referrals",
      },
      {
        title: "Avg. Earnings per Referral",
        value: `$${stats.avgEarningsPerReferral.toFixed(2)}`,
        subtitle: "Average reward amount per referred user",
      },
    ],
    [stats]
  );

  const isLoading = !user || authLoading || loading;
  if (isLoading) return <DashboardSkeleton />;

  return (
    <main className="p-6 max-w-6xl mx-auto space-y-8">
      {userData && (
        <DashboardHeader
          displayName={userData.displayName}
          affiliateCode={userData.affiliateCode}
          logout={logout}
        />
      )}

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="your-referrals">Your referrals</TabsTrigger>
          <TabsTrigger value="payout">Payout</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {statCards.map((card) => (
              <StatCard
                key={card.title}
                title={card.title}
                value={card.value}
                subtitle={card.subtitle}
              />
            ))}
            <MonthlyConversionsChart data={monthlyConversions} />
            <MonthlyEarningsChart data={monthlyEarnings} />
          </section>
          <section>
            <div className="grid gap-6 md:grid-cols-2"></div>
          </section>
        </TabsContent>

        <TabsContent value="your-referrals">
          <section className="mt-6">
            <ReferralTable userUid={user.uid} />
          </section>
        </TabsContent>

        <TabsContent value="payout">
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Payout />
          </section>
        </TabsContent>
      </Tabs>
    </main>
  );
}
