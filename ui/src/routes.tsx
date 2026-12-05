import { createBrowserRouter } from "react-router";
import BaseLayout from "./layouts/Base";

const router = createBrowserRouter([
  {
    path: "/",
    element: <BaseLayout />,
    children: [
      {
        index: true,
        element: <h1>Home Page</h1>,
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
