import Link from "next/link";
import { Bell, User, Home } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border-light bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center px-4 md:px-8 max-w-screen-xl mx-auto">
        <div className="mr-4 hidden md:flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <span className="hidden font-bold sm:inline-block text-primary text-xl">
              EnvRes SNS
            </span>
          </Link>
          <nav className="flex items-center space-x-6 text-sm font-medium">
            <Link
              href="/"
              className="transition-colors hover:text-foreground/80 text-foreground"
            >
              ホーム
            </Link>
            <Link
              href="/papers"
              className="transition-colors hover:text-foreground/80 text-foreground/60"
            >
              論文一覧
            </Link>
          </nav>
        </div>
        
        {/* Mobile Logo */}
        <Link href="/" className="mr-6 flex items-center space-x-2 md:hidden">
          <span className="font-bold text-primary">EnvRes</span>
        </Link>

        <div className="flex flex-1 items-center justify-end space-x-4">
          <nav className="flex items-center space-x-2">
            <button className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground h-9 py-2 w-9">
              <Bell className="h-5 w-5 text-text-muted" />
              <span className="sr-only">通知</span>
            </button>
            <Link href="/profile">
              <button className="inline-flex items-center justify-center rounded-full bg-gray-200 h-8 w-8">
                <User className="h-5 w-5 text-text-muted" />
                <span className="sr-only">プロフィール</span>
              </button>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
