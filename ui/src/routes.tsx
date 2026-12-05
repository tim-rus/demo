import { createBrowserRouter } from "react-router";
import BaseLayout from "./layouts/Base";
import HomePage from "./pages/HomePage";

const router = createBrowserRouter([
  {
    path: "/",
    element: <BaseLayout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: "about",
        element: <h1>About Page</h1>,
      },
      {
        path: "dashboard",
        element: <h1>Dashboard</h1>,
      },
    ],
  },
]);

export default router
