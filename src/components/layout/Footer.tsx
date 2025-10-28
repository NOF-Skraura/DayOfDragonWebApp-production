export function Footer() {
  return (
    <footer className="bg-card border-t border-border mt-auto">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between">
          <div className="text-sm text-muted-foreground">
            © 2024 Day of Dragons WebApp v1.0.0
          </div>
          <div className="flex items-center space-x-4 mt-4 md:mt-0">
            <a
              href={import.meta.env.VITE_DISCORD_INVITE || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              Discord
            </a>
            <span className="text-muted-foreground">•</span>
            <span className="text-sm text-muted-foreground">
              Fan-made project - Not affiliated with Beawesome Games
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}