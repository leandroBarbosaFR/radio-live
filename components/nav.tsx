import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";

export async function Nav() {
  const { userId } = await auth();
  const isSignedIn = !!userId;

  return (
    <header className="border-b border-border h-12 flex items-center px-6">
      <div className="flex items-center justify-between w-full max-w-screen-2xl mx-auto">
        <Link
          href="/"
          className="text-xs tracking-[0.35em] font-bold uppercase hover:text-muted-foreground transition-colors"
        >
          Onda Radio
        </Link>

        <nav className="flex items-center gap-8">
          <Link
            href="/"
            className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground hover:text-foreground transition-colors"
          >
            Archive
          </Link>
          {isSignedIn ? (
            <>
              <Link
                href="/dashboard"
                className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground hover:text-foreground transition-colors"
              >
                Dashboard
              </Link>
              <UserButton
                appearance={{ elements: { avatarBox: "w-5 h-5" } }}
              />
            </>
          ) : (
            <Link
              href="/sign-in"
              className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground hover:text-foreground transition-colors"
            >
              Sign In
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
