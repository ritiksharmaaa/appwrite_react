import PropTypes from "prop-types";
import { Link } from "react-router-dom";

function AuthSplitLayout({ eyebrow, title, description, children }) {
  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center bg-slate-50 px-4 py-8">
      <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:min-h-[600px] md:grid-cols-2">
        <aside className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-700 via-blue-800 to-slate-950 p-7 text-white sm:p-10">
          <div
            aria-hidden="true"
            className="absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full border border-white/10"
          />
          <Link
            to="/"
            aria-label="Logpost home"
            className="relative text-xl font-semibold tracking-tight"
          >
            log<span className="text-blue-200">post</span>
          </Link>
          <div className="relative my-12 max-w-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-200">
              {eyebrow}
            </p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              {title}
            </h1>
            <p className="mt-5 text-base leading-7 text-blue-100">
              {description}
            </p>
          </div>
          <p className="relative text-sm text-blue-100">
            Thoughtful stories for curious people.
          </p>
        </aside>
        <div className="flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
}

AuthSplitLayout.propTypes = {
  eyebrow: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

export default AuthSplitLayout;
