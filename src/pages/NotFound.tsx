import { Link } from "@/lib/router-compat";
import PixelMascot from "@/components/PixelMascot";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="text-center">
        <PixelMascot size="lg" mood="confused" className="mx-auto mb-6" />
        <h1 className="font-pixel text-6xl font-bold text-accent mb-4">404</h1>
        <p className="text-lg text-muted-foreground mb-6">Summon can't find this page. It might have been summoned elsewhere.</p>
        <Link to="/" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-accent text-accent-foreground font-medium hover:opacity-90 transition-opacity">
          Return Home
        </Link>
      </div>
    </div>
  );
}
