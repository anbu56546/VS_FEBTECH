import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";

import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

import { Lock } from "lucide-react";

import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "@/lib/firebase";



const loginSchema = z.object({
  username: z.string().min(1, "Username required"),
  password: z.string().min(1, "Password required"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

    async function onSubmit(values: LoginForm) {
      try {
        await signInWithEmailAndPassword(
          auth,
          values.username,
          values.password
        );

        toast({
          title: "Login Success",
          description: "Welcome Admin",
        });

        setLocation("/vsf-admin");

      } catch (error) {
        toast({
          title: "Login Failed",
          description: "Invalid email or password",
          variant: "destructive",
        });
      }
    }

  return (
    <div
      className="min-h-screen bg-background flex items-center justify-center px-4"
      data-testid="page-admin-login"
    >
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-full bg-[#C9A84C]/10 border border-[#C9A84C]/30 flex items-center justify-center mx-auto mb-4">
            <Lock size={20} className="text-[#C9A84C]" />
          </div>

          <h1 className="text-2xl font-serif font-bold text-white">
            Admin Access
          </h1>

          <p className="text-sm text-muted-foreground mt-1">
            VS Fabtech Control Panel
          </p>
        </div>

        <div className="bg-card border border-border rounded-sm p-6">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4"
            >
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm text-muted-foreground">
                      Username
                    </FormLabel>

                    <FormControl>
                      <Input
                        placeholder="Enter username"
                        {...field}
                        className="bg-background border-border"
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm text-muted-foreground">
                      Password
                    </FormLabel>

                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Enter password"
                        {...field}
                        className="bg-background border-border"
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full bg-[#C9A84C] text-black font-semibold hover:opacity-90 rounded-sm"
              >
                Sign In
              </Button>
            </form>
          </Form>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-4">
          Restricted area. Authorized personnel only.
        </p>
      </div>
    </div>
  );
}