export function Section({
  id,
  children,
  className = "",
  small = false,
}: {
  id?: string;
  children: React.ReactNode;
  className?: string;
  small?: boolean;
}) {
  return (
    <section id={id} className={`scroll-mt-24 py-20 md:py-28 ${className}`}>
      <div className={`${small ? "max-w-3xl" : "max-w-6xl"} mx-auto px-5 sm:px-8`}>
        {children}
      </div>
    </section>
  );
}
