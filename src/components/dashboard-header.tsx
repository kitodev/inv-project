import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface DashboardHeaderProps {
  displayName: string;
  affiliateCode: string;
  logout: () => void;
}

export default function DashboardHeader({
  displayName,
  affiliateCode,
  logout,
}: DashboardHeaderProps) {
  const handleCopyLink = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(affiliateCode);
      toast.success('Affiliate code copied to clipboard!');
    } catch (error) {
      console.error("Failed to copy link:", error);
      toast.error("Failed to copy link. Please try again.");
    }
  };

  return (
    <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Affiliate Dashboard
        </h1>
        <p className="text-muted-foreground">
          Track your referral performance and earnings
        </p>
        <h2 className="text-xl font-semibold mt-2">
          <span> Welcome, </span>
          <span className="text-primary">{displayName}</span>
        </h2>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" onClick={handleCopyLink}>
          Copy Affiliate Code
        </Button>
        <span>{affiliateCode}</span>
        <Button variant="outline" onClick={logout}>
          <LogOut />
        </Button>
      </div>
    </header>
  );
}
