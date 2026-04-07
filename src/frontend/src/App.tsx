import { Layout } from "@/components/Layout";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { Suspense, lazy } from "react";

const MenuPage = lazy(() =>
  import("@/pages/MenuPage").then((m) => ({ default: m.MenuPage })),
);
const GamePage = lazy(() =>
  import("@/pages/GamePage").then((m) => ({ default: m.GamePage })),
);
const CareerPage = lazy(() =>
  import("@/pages/CareerPage").then((m) => ({ default: m.CareerPage })),
);
const MissionResultsPage = lazy(() =>
  import("@/pages/MissionResultsPage").then((m) => ({
    default: m.MissionResultsPage,
  })),
);

const rootRoute = createRootRoute({
  component: () => (
    <Layout>
      <Suspense fallback={<LoadingScreen />}>
        <Outlet />
      </Suspense>
    </Layout>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: MenuPage,
});

const gameRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/game",
  component: GamePage,
});

const careerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/career",
  component: CareerPage,
});

const resultsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/results",
  component: MissionResultsPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  gameRoute,
  careerRoute,
  resultsRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

function LoadingScreen() {
  return (
    <div className="flex items-center justify-center w-full h-full bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="w-16 h-16 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
        <p className="font-mono text-sm text-accent tracking-widest uppercase">
          Loading
        </p>
      </div>
    </div>
  );
}

export default function App() {
  return <RouterProvider router={router} />;
}
