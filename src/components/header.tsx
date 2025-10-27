import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Scales } from 'lucide-react';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card shadow-sm">
      <div className="container mx-auto flex h-16 items-center px-4 md:px-6">
        <Link href="/" className="mr-6 flex items-center gap-2">
          <Scales className="h-6 w-6 text-primary" />
          <span className="text-xl font-bold font-headline text-primary">
            LegalFind
          </span>
        </Link>
        <nav className="hidden md:flex flex-1 items-center gap-6 text-sm font-medium">
          <Link
            href="/onboarding"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            For Lawyers
          </Link>
        </nav>
        <div className="flex items-center gap-2 ml-auto">
          <Button variant="ghost">Login</Button>
          <Button>Sign Up</Button>
        </div>
      </div>
    </header>
  );
}
