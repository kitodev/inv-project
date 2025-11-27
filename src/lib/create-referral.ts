// create-referral:
"use client";
import { collection, query, where, getDocs, addDoc } from "firebase/firestore";
import { db } from "@/firebase/client";
import { Referral, ReferralReward } from "@/types"; // Only change the import if needed, but it already uses ReferralReward

export const createReferral = async (
  refCode: string,
  newUserUid: string
): Promise<string | null> => {
  const q = query(
    collection(db, "users"),
    where("affiliateCode", "==", refCode)
  );
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;

  const inviterDoc = snapshot.docs[0];
  const now: Date = new Date();
  const rewardMonth: string = `${now.getFullYear()}-${(now.getMonth() + 1)
    .toString()
    .padStart(2, "0")}`;

  const newReferral: Referral = {
    inviterUid: inviterDoc.id,
    inviterCode: refCode,
    referredUid: newUserUid,
    rewardAmount: ReferralReward.Basic, // This is correct according to the enum
    rewardMonth,
    convertedToPaying: false,
    createdAt: now,
  };

  await addDoc(collection(db, "referrals"), newReferral);
  return inviterDoc.id;
};
