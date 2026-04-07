import type { ReactNode } from "react";

interface LayoutProps {
  children: ReactNode;
}

/**
 * Full-viewport layout for the racing game.
 * No header/footer — game fills the screen.
 * All UI is overlaid as HUD elements.
 */
export function Layout({ children }: LayoutProps) {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-background">
      {children}
    </div>
  );
}
