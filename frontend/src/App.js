import "@fontsource-variable/red-hat-display";
import "@fontsource-variable/red-hat-text";
import "@/site.css";
import { createBrowserRouter, Navigate, Outlet, RouterProvider, ScrollRestoration } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import Home from "@/pages/Home";
import Project from "@/pages/Project";

const Layout = () => (
  <>
    <Header />
    <Outlet />
    <Footer />
    <ScrollRestoration />
  </>
);

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/work/:id", element: <Project /> },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
