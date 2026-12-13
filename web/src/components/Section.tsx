import type { ReactNode } from "react";

interface Props {
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}

/** Titled block of the side panel. */
export function Section({ title, aside, children }: Props) {
  return (
    <section className="panel-section">
      <header className="panel-section__head">
        <h2>{title}</h2>
        {aside}
      </header>
      {children}
    </section>
  );
}
