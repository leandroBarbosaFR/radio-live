import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center">
      <p className="text-[10px] tracking-[0.35em] uppercase text-muted-foreground mb-10">
        Onda Radio
      </p>
      <SignIn />
    </div>
  );
}
