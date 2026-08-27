export default function TerminalCursor({ className = "" }: { className?: string }) {
  return <span className={`inline-block w-2 h-5 bg-current animate-pulse ${className}`} />;
}
