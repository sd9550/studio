import { AuthForm } from "@/components/auth/auth-form";
import { Swords } from "lucide-react";

export default function SignupPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4">
       <div className="w-full max-w-md">
        <div className="flex flex-col items-center justify-center gap-4 mb-8">
            <Swords className="h-12 w-12 text-primary" />
            <h1 className="text-4xl font-headline font-bold text-center">Text Adventures</h1>
        </div>
        <AuthForm mode="signup" />
      </div>
    </main>
  );
}
