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
    <section id={id} className={`py-20 md:py-28 ${className}`}>
      <div className={`${small ? "max-w-4xl" : "max-w-6xl"} mx-auto px-6 md:px-8 lg:px-10`}>{children}</div>
    </section>
  );
}
