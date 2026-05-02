import { Search, Shield } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from './ui/button';
import Link from 'next/link';

export function Navbar() {
  return (
    <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="flex items-center justify-between h-16 px-6">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <Shield className="h-8 w-8 text-[color:var(--cyber-blue)]" />
          <span className="text-xl font-bold text-foreground">CyberSentinel AI</span>
        </div>

        {/* Search Bar */}
        <div className="flex-1 max-w-md mx-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Scan target: IP/domain..."
              className="pl-10 bg-secondary border-border text-foreground placeholder:text-muted-foreground"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4">
          <Link href="/start-scan">
            <Button variant="default" className="bg-[color:var(--cyber-blue)] text-white hover:opacity-90">
              Start Scan
            </Button>
          </Link>
          <Avatar>
            <AvatarImage src="https://avatar.vercel.sh/user" />
            <AvatarFallback>CS</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </nav>
  );
}
