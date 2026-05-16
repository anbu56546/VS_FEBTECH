import { useState } from "react";

import { useToast } from "@/hooks/use-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Shield,
  KeyRound,
} from "lucide-react";

import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
} from "firebase/auth";

import { auth } from "@/lib/firebase";

export default function CredentialsPage() {

  const { toast } = useToast();

  const [loading, setLoading] =
    useState(false);

  const [form, setForm] =
    useState({
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

 async function handleChange() {

  if (
    form.newPassword !==
    form.confirmPassword
  ) {

    toast({
      title:
        "Passwords don't match",
      variant:
        "destructive",
    });

    return;
  }

  if (form.newPassword.length < 6) {

    toast({
      title:
        "Weak Password",
      description:
        "Password must be at least 6 characters.",
      variant:
        "destructive",
    });

    return;
  }

  try {

    setLoading(true);

    const user =
      auth.currentUser;

    if (!user || !user.email) {

      toast({
        title:
          "Please login again",
        variant:
          "destructive",
      });

      return;
    }

    // VERIFY OLD PASSWORD

    const credential =
      EmailAuthProvider.credential(
        user.email,
        form.oldPassword
      );

    await reauthenticateWithCredential(
      user,
      credential
    );

    // CHANGE PASSWORD

    await updatePassword(
      user,
      form.newPassword
    );

    // SUCCESS

    toast({
      title:
        "Password Changed",
      description:
        "New password updated successfully.",
    });

    setForm({
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

  } catch (error: any) {

    console.log(error);

    let msg =
      "Something went wrong";

    if (
      error.code ===
      "auth/wrong-password"
    ) {

      msg =
        "Old password is incorrect";
    }

    if (
      error.code ===
      "auth/weak-password"
    ) {

      msg =
        "Password should be minimum 6 characters";
    }

    if (
      error.code ===
      "auth/too-many-requests"
    ) {

      msg =
        "Too many attempts. Try later.";
    }

    toast({
      title:
        "Update Failed",
      description: msg,
      variant:
        "destructive",
    });

  } finally {

    setLoading(false);
  }
}

  return (

    <div
      data-testid="admin-credentials"
      className="max-w-md"
    >

      <h1 className="text-2xl font-serif font-bold text-white mb-2">

        Change Password

      </h1>

      <p className="text-sm text-muted-foreground mb-6">

        Securely update your admin password.

      </p>

      <div className="bg-card border border-border rounded-sm p-6 space-y-5">

        <div className="flex items-center gap-3 mb-2">

          <div className="w-10 h-10 rounded-full bg-[#C9A84C]/10 border border-[#C9A84C]/30 flex items-center justify-center">

            <Shield
              size={18}
              className="text-[#C9A84C]"
            />

          </div>

          <div>

            <div className="text-sm font-semibold text-white">

              Update Password

            </div>

            <div className="text-xs text-muted-foreground">

              Enter current password for security verification

            </div>

          </div>
        </div>

        {/* OLD PASSWORD */}

        <div>

          <Label className="text-muted-foreground text-sm">

            Old Password

          </Label>

          <Input
            type="password"
            value={form.oldPassword}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                oldPassword:
                  e.target.value,
              }))
            }
            placeholder="Enter old password"
            className="mt-1 bg-background border-border"
          />
        </div>

        {/* NEW PASSWORD */}

        <div>

          <Label className="text-muted-foreground text-sm">

            New Password

          </Label>

          <Input
            type="password"
            value={form.newPassword}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                newPassword:
                  e.target.value,
              }))
            }
            placeholder="Enter new password"
            className="mt-1 bg-background border-border"
          />
        </div>

        {/* CONFIRM PASSWORD */}

        <div>

          <Label className="text-muted-foreground text-sm">

            Confirm Password

          </Label>

          <Input
            type="password"
            value={
              form.confirmPassword
            }
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                confirmPassword:
                  e.target.value,
              }))
            }
            placeholder="Confirm new password"
            className="mt-1 bg-background border-border"
          />
        </div>

        <Button
          onClick={handleChange}
          disabled={loading}
          className="bg-[#C9A84C] text-black hover:opacity-90 w-full"
        >

          <KeyRound
            size={15}
            className="mr-1"
          />

          {loading
            ? "Updating..."
            : "Update Password"}

        </Button>
      </div>
    </div>
  );
}