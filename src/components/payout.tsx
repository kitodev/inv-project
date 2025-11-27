"use client";

import { useState, useEffect, ChangeEvent, FormEvent } from "react";
import { getAuth, User } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/firebase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PayoutType, PayoutDetails, PayoutData } from "@/types";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

const DETAIL_LABELS: Record<PayoutType, string> = {
  [PayoutType.Bank]: "IBAN",
  [PayoutType.PayPal]: "PayPal Email",
  [PayoutType.Bitcoin]: "Bitcoin Address",
};

const PLACEHOLDERS: Record<PayoutType, string> = {
  [PayoutType.Bank]: "Enter your IBAN",
  [PayoutType.PayPal]: "Enter your PayPal email",
  [PayoutType.Bitcoin]: "Enter your Bitcoin address",
};

export default function Payout() {
  const [type, setType] = useState<PayoutType>(PayoutType.Bank);
  const [details, setDetails] = useState<PayoutDetails>({
    [PayoutType.Bank]: "",
    [PayoutType.PayPal]: "",
    [PayoutType.Bitcoin]: "",
  });
  const [activeType, setActiveType] = useState<PayoutType | null>(null);
  const [nextPayoutDate, setNextPayoutDate] = useState("");
  const [loading, setLoading] = useState(false);

  const user: User | null = getAuth().currentUser;

  useEffect(() => {
    if (!user) return;

    const loadPayout = async () => {
      const snap = await getDoc(doc(db, "users", user.uid));
      if (!snap.exists()) return;

      const payout: Partial<PayoutData> = snap.data()?.payout || {};
      setDetails({
        [PayoutType.Bank]: payout.bank || "",
        [PayoutType.PayPal]: payout.paypal || "",
        [PayoutType.Bitcoin]: payout.bitcoin || "",
      });
      setActiveType(payout.type || null);
      setType(payout.type || PayoutType.Bank);
    };

    loadPayout();

    const now = new Date();
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    setNextPayoutDate(lastDay.toLocaleDateString());
  }, [user]);

  const handleTypeChange = (val: PayoutType) => setType(val);

  const handleDetailChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setDetails((prev) => ({ ...prev, [type]: val }));
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const currentDetail = details[type].trim();
    if (!currentDetail) {
      toast.error("Please fill in the payout detail.");
      return;
    }

    setLoading(true);
    try {
      const payoutData: PayoutData = {
        type,
        ...details,
        updatedAt: new Date().toISOString(),
      };
      await setDoc(
        doc(db, "users", user.uid),
        { payout: payoutData },
        { merge: true }
      );
      setActiveType(type);
      toast.success("Payout method saved.");
    } catch {
      toast.error("Failed to save payout method.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-sm mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Payout Settings</CardTitle>
          <CardDescription>
            Choose how you want to receive your monthly rewards
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSave}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="type">Payout Method</FieldLabel>
                <Select value={type} onValueChange={handleTypeChange}>
                  <SelectTrigger id="type">
                    <SelectValue placeholder="Select payout method" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(PayoutType).map((t) => (
                      <SelectItem key={t} value={t}>
                        {t.charAt(0).toUpperCase() + t.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel htmlFor="detail">{DETAIL_LABELS[type]}</FieldLabel>
                <Input
                  id="detail"
                  placeholder={PLACEHOLDERS[type]}
                  value={details[type]}
                  onChange={handleDetailChange}
                  required
                />
              </Field>

              <Field>
                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? "Saving..." : "Save Payout Method"}
                </Button>
              </Field>

              {activeType && (
                <div className="mt-3 border-t pt-3 text-sm text-muted-foreground space-y-1 rounded-md bg-muted/10 p-3">
                  <div>
                    <b>Active method:</b> {activeType}
                  </div>
                  <div>
                    <b>Next payout:</b> {nextPayoutDate}
                  </div>
                  <div>
                    <b>Status:</b> Due
                  </div>
                </div>
              )}
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
