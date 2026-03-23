"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { CurrencySelector } from "@/components/features/CurrencySelector";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/components/ui/Toast";
import { BarChart3, LogOut } from "lucide-react";
import Link from "next/link";

export default function SettingsPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [newPassword, setNewPassword] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    async function loadUser() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        setEmail(user.email || "");
      }

      // Load saved currency preference
      try {
        const saved = localStorage.getItem("flio_currency");
        if (saved) setCurrency(saved);
      } catch {
        // localStorage unavailable
      }
    }
    loadUser();
  }, []);

  function handleCurrencyChange(c: string) {
    setCurrency(c);
    try {
      localStorage.setItem("flio_currency", c);
    } catch {
      // ignore
    }
    toast("Currency preference saved", "success");
  }

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      toast("Password must be at least 6 characters", "error");
      return;
    }

    setIsUpdating(true);
    const supabase = createClient();

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) throw error;
      setNewPassword("");
      toast("Password updated", "success");
    } catch (err) {
      toast(
        err instanceof Error ? err.message : "Failed to update password",
        "error"
      );
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleDeleteAccount() {
    toast(
      "Account deletion requires contacting support. Email support@foliolens.app",
      "info"
    );
    setShowDeleteConfirm(false);
  }

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-bg">
      {/* Nav */}
      <header className="border-b border-border bg-surface">
        <div className="max-w-[1120px] mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <BarChart3 size={20} className="text-accent transition-transform duration-normal group-hover:scale-110" />
            <span className="font-heading font-bold text-text-primary">
              FolioLens
            </span>
          </Link>
          <nav className="flex items-center gap-4 text-sm" aria-label="Settings navigation">
            <Link
              href="/dashboard"
              className="text-text-secondary hover:text-text-primary transition-colors duration-fast"
            >
              Dashboard
            </Link>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-1 text-text-secondary hover:text-text-primary transition-colors duration-fast cursor-pointer"
            >
              <LogOut size={14} />
              Sign Out
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-8 space-y-6 stagger-children">
        <h1 className="text-[28px] font-bold font-heading text-text-primary tracking-[-0.02em] animate-fade-in">
          Settings
        </h1>

        {/* Profile */}
        <Card className="animate-fade-in-up">
          <h2 className="text-lg font-semibold font-heading text-text-primary mb-4">
            Profile
          </h2>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium text-text-primary tracking-[0.03em]">
                Email
              </label>
              <p className="text-sm text-text-secondary mt-0.5">{email}</p>
            </div>
          </div>
        </Card>

        {/* Password */}
        <Card className="animate-fade-in-up">
          <h2 className="text-lg font-semibold font-heading text-text-primary mb-4">
            Change Password
          </h2>
          <form onSubmit={handlePasswordChange} className="space-y-3">
            <Input
              label="New Password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 6 characters"
              minLength={6}
            />
            <Button type="submit" size="sm" disabled={isUpdating}>
              {isUpdating ? "Updating..." : "Update Password"}
            </Button>
          </form>
        </Card>

        {/* Currency */}
        <Card className="animate-fade-in-up">
          <h2 className="text-lg font-semibold font-heading text-text-primary mb-4">
            Display Currency
          </h2>
          <CurrencySelector value={currency} onChange={handleCurrencyChange} />
        </Card>

        {/* Danger zone */}
        <Card className="border-error/20 animate-fade-in-up">
          <h2 className="text-lg font-semibold font-heading text-error mb-4">
            Danger Zone
          </h2>
          {!showDeleteConfirm ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowDeleteConfirm(true)}
              className="text-error hover:bg-error/5"
            >
              Delete Account
            </Button>
          ) : (
            <div className="space-y-3 animate-fade-in">
              <p className="text-sm text-text-secondary">
                This will permanently delete your account and all saved
                portfolios. This action cannot be undone.
              </p>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDeleteAccount}
                  className="text-error hover:bg-error/5"
                >
                  Confirm Delete
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowDeleteConfirm(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}
