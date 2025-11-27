"use client";
import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/firebase/client";
import { CircleCheck } from "lucide-react";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Referral, EnrichedReferral } from "@/types";
export default function ReferralTable({ userUid }: { userUid: string }) {
  const { referrals } = useDashboardData(userUid);
  const [enriched, setEnriched] = useState<EnrichedReferral[]>([]);

  useEffect(() => {
    if (!referrals || referrals.length === 0) {
      setEnriched([]);
      return;
    }

    const loadUserData = async () => {
      try {
        const enrichedList = await Promise.all(
          referrals.map(async (r: Referral): Promise<EnrichedReferral> => {
            let displayName = "-";
            let email = "-";

            if (r.referredUid) {
              const userSnap = await getDoc(doc(db, "users", r.referredUid));
              if (userSnap.exists()) {
                const userData = userSnap.data() as {
                  displayName?: string;
                  email?: string;
                };
                displayName = userData.displayName ?? "-";
                email = userData.email ?? "-";
              }
            }

            return {
              id: r.id ?? crypto.randomUUID(),
              displayName,
              email,
              convertedToPaying: r.convertedToPaying,
              rewardAmount: r.rewardAmount,
              rewardMonth: r.rewardMonth,
            };
          })
        );

        setEnriched(enrichedList);
      } catch (err) {
        console.error("Error loading user data:", err);
      }
    };

    loadUserData();
  }, [referrals]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Referrals</CardTitle>
        <CardDescription>
          People you referred and their conversion status
        </CardDescription>
      </CardHeader>
      <CardContent>
        {enriched.length === 0 ? (
          <p className="text-sm text-muted-foreground">No referrals yet.</p>
        ) : (
          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Full Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Converted</TableHead>
                  <TableHead>Reward</TableHead>
                  <TableHead>Month</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {enriched.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.displayName}</TableCell>
                    <TableCell>{r.email}</TableCell>
                    <TableCell>
                      {r.convertedToPaying && (
                        <CircleCheck className="text-primary h-5 w-5" />
                      )}
                    </TableCell>
                    <TableCell>${r.rewardAmount}</TableCell>
                    <TableCell>{r.rewardMonth}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
