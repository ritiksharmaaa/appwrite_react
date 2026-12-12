import { Link } from "react-router-dom";
import Logo from "../Logo";

function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link to="/" aria-label="Logpost home">
            <Logo />
          </Link>
          <p className="mt-4 max-w-md text-sm leading-6 text-slate-500">
            A journal for curious people building thoughtful things.
          </p>
        </div>
        <div className="flex items-center gap-5 text-sm font-medium text-slate-600">
          <Link to="/" className="transition hover:text-indigo-700">
            Home
          </Link>
          <Link to="/signup" className="transition hover:text-indigo-700">
            Get started
          </Link>
        </div>
        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} Logpost
        </p>
      </div>
    </footer>
  );
}

export default Footer;
