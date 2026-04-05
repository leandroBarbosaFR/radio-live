import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-44 border-r border-border flex flex-col shrink-0">
        <div className="h-12 px-5 flex items-center border-b border-border">
          <Link
            href="/"
            className="text-[10px] tracking-[0.35em] font-bold uppercase hover:text-muted-foreground transition-colors"
          >
            Onda Radio
          </Link>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-0.5">
          {[
            { href: "/dashboard", label: "Tracks" },
            { href: "/dashboard/upload", label: "Upload" },
          ].map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="block px-3 py-2 text-[10px] tracking-[0.15em] uppercase text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-border">
          <Link
            href="/"
            className="text-[10px] tracking-[0.1em] uppercase text-muted-foreground/50 hover:text-muted-foreground transition-colors"
          >
            ← Public site
          </Link>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 overflow-auto">{children}</div>
    </div>
  );
}
