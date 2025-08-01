import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import CharacterDetailPage from "./pages/CharacterDetailPage";
import CharacterListPage from "./pages/CharacterListPage";

const queryClient = new QueryClient();

// Root route
const rootRoute = createRootRoute({
  component: () => (
    <div>
      <Outlet />
    </div>
  ),
});

// Child routes
const characterListRoute = createRoute({
  path: "/",
  getParentRoute: () => rootRoute,
  component: CharacterListPage,
});

const characterDetailRoute = createRoute({
  path: "/character/$id",
  getParentRoute: () => rootRoute,
  component: CharacterDetailPage,
});

const routeTree = rootRoute.addChildren([
  characterListRoute,
  characterDetailRoute,
]);

const router = createRouter({ routeTree });

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </React.StrictMode>
);
