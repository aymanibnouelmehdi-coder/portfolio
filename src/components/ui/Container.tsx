export function Container({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-6xl px-6 md:px-8 lg:px-10 ${className}`}>{children}</div>;
}
