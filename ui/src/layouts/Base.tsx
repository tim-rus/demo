import { Link, Outlet } from "react-router";

export default function BaseLayout() {
  return (
    <div>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
        <Link to="/dashboard">Dashboard</Link>
      </nav>
      <div>
        <Outlet />
      </div>
    </div>
  );
}
