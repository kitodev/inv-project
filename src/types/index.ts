// Enums
export enum PayoutType {
  Bank = "bank",
  PayPal = "paypal",
  Bitcoin = "bitcoin",
}

export enum SubscriptionPlan {
  Free = "free",
  Basic = "basic",
  Pro = "pro",
}

export enum ReferralReward {
  Basic = 10,
  Pro = 20,
}

// Types / Interfaces
export type PayoutDetails = Record<PayoutType, string>;
export type PayoutData = PayoutDetails & {
  type: PayoutType;
  updatedAt: string;
};
export interface Subscription {
  plan: SubscriptionPlan;
  isActive: boolean;
  startedAt: Date | null;
}
export interface UserData {
  displayName: string;
  email: string;
  affiliateCode: string;
  referredBy?: string | null;
  payout?: PayoutData;
  totalEarnings: number;
  createdAt: Date;
  lastLogin: Date;
  webAffiliate: boolean;
}

export type UserDataDashboard = Pick<UserData, "displayName" | "affiliateCode">;

export interface Referral {
  id?: string;
  inviterUid: string;
  inviterCode: string;
  referredUid: string;
  rewardAmount: ReferralReward;
  rewardMonth: string;
  convertedToPaying: boolean;
  createdAt: Date;
}

export interface EnrichedReferral extends Pick<UserData, "displayName" | "email"> {
  id: string;
  convertedToPaying: boolean;
  rewardAmount: ReferralReward;
  rewardMonth: string;
}
