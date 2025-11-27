"use client";
import { useEffect, useMemo, useState } from "react";
import { db } from "@/firebase/client";
import { collection, doc, onSnapshot, query, where } from "firebase/firestore";
import { Referral, UserDataDashboard, ReferralReward } from "@/types";

export function useDashboardData(userUid?: string) {
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [userData, setUserData] = useState<UserDataDashboard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userUid) return;

    const q = query(
      collection(db, "referrals"),
      where("inviterUid", "==", userUid)
    );

    const unsubReferrals = onSnapshot(q, (snapshot) => {
      setReferrals(
        snapshot.docs.map((d) => {
          const data = d.data();
          const createdAt =
            data.createdAt && typeof data.createdAt.toDate === "function"
              ? data.createdAt.toDate()
              : data.createdAt;

          return {
            id: d.id,
            inviterUid: data.inviterUid,
            inviterCode: data.inviterCode,
            referredUid: data.referredUid,
            rewardAmount: data.rewardAmount as ReferralReward,
            rewardMonth: data.rewardMonth,
            convertedToPaying: data.convertedToPaying,
            createdAt: createdAt,
          } as Referral;
        })
      );
      setLoading(false);
    });

    const unsubUser = onSnapshot(doc(db, "users", userUid), (snap) => {
      const data = snap.data();
      setUserData({
        displayName: data?.displayName || "",
        affiliateCode: data?.affiliateCode || "",
      });
    });

    return () => {
      unsubReferrals();
      unsubUser();
    };
  }, [userUid]);

  const stats = useMemo(() => {
    const totalReferrals = referrals.length;
    const converted = referrals.filter((r) => r.convertedToPaying);
    const convertedReferrals = converted.length;
    const totalEarnings = converted.reduce(
      (s, r) => s + (r.rewardAmount || 0),
      0
    );

    const currentMonth = new Date().toISOString().slice(0, 7);
    const monthlyEarnings = converted
      .filter((r) => r.rewardMonth === currentMonth)
      .reduce((s, r) => s + (r.rewardAmount || 0), 0);

    const avgEarningsPerReferral =
      totalReferrals > 0 ? totalEarnings / totalReferrals : 0;

    return {
      totalReferrals,
      convertedReferrals,
      totalEarnings,
      monthlyEarnings,
      avgEarningsPerReferral,
    };
  }, [referrals]);

  const monthlyConversions = useMemo(() => {
    const monthMap: Record<string, number> = {};
    referrals.forEach((r) => {
      if (r.convertedToPaying && r.rewardMonth) {
        monthMap[r.rewardMonth] = (monthMap[r.rewardMonth] || 0) + 1;
      }
    });
    return Object.entries(monthMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, converted]) => ({ month, converted }));
  }, [referrals]);

  const monthlyEarnings = useMemo(() => {
    const monthMap: Record<string, number> = {};
    referrals.forEach((r) => {
      if (r.convertedToPaying && r.rewardMonth && r.rewardAmount) {
        monthMap[r.rewardMonth] =
          (monthMap[r.rewardMonth] || 0) + r.rewardAmount;
      }
    });
    return Object.entries(monthMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, earnings]) => ({ month, earnings }));
  }, [referrals]);

  return {
    stats,
    referrals,
    userData,
    loading,
    monthlyConversions,
    monthlyEarnings,
  };
}
