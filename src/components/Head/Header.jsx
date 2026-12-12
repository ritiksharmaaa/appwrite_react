import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { Logo, LogoutBtn } from "../index.js";
import Icon from "../Icon";
import ProfileAvatar from "../ProfileAvatar";
import appwriteService from "../../appwrite/config";

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const authStatus = useSelector((state) => state.auth.status);
  const userData = useSelector((state) => state.auth.userData);
  const accountMenuRef = useRef(null);
  const location = useLocation();
  const [accountProfile, setAccountProfile] = useState(null);
  const linkClass =
    "block rounded-md px-2.5 py-1.5 text-sm font-medium text-slate-600 transition hover:text-slate-950";

  const closeMenus = () => {
    setMenuOpen(false);
    setAccountMenuOpen(false);
  };

  useEffect(() => {
    let active = true;
    if (!authStatus || !userData?.$id) {
      setAccountProfile(null);
      return () => {
        active = false;
      };
    }

    appwriteService
      .getProfileById(userData.$id)
      .then((profile) => {
        if (active) setAccountProfile(profile);
      })
      .catch((error) => {
        if (active) {
          console.error("Could not load the account profile photo.", error);
        }
      });

    return () => {
      active = false;
    };
  }, [authStatus, userData?.$id, location.pathname]);

  useEffect(() => {
    if (!accountMenuOpen) return undefined;

    const closeOnOutsideClick = (event) => {
      if (!accountMenuRef.current?.contains(event.target)) {
        setAccountMenuOpen(false);
      }
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setAccountMenuOpen(false);
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [accountMenuOpen]);

  const avatarProfile = accountProfile || {
    displayName: userData?.name || "User",
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto w-full max-w-5xl px-4">
        <nav
          aria-label="Main navigation"
          className="flex min-h-[56px] items-center justify-between gap-4"
        >
          <Link to="/" aria-label="Logpost home" onClick={closeMenus}>
            <Logo />
          </Link>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-slate-800 transition hover:bg-slate-50 md:hidden"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="text-xl leading-none" aria-hidden="true">
              {menuOpen ? "×" : "☰"}
            </span>
          </button>

          <div
            id="primary-navigation"
            className={`${menuOpen ? "flex" : "hidden"} absolute left-0 right-0 top-full flex-col gap-1 border-b border-slate-200 bg-white px-6 py-4 shadow-lg md:static md:flex md:flex-row md:items-center md:gap-1 md:border-0 md:bg-transparent md:p-0 md:shadow-none`}
          >
            <Link to="/" className={linkClass} onClick={closeMenus}>
              Home
            </Link>
            <Link to="/journal" className={linkClass} onClick={closeMenus}>
              Journal
            </Link>
            {authStatus ? (
              <>
                <Link
                  to="/add-post"
                  aria-label="Create a post"
                  title="Create a post"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-indigo-700 text-white transition hover:bg-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  onClick={closeMenus}
                >
                  <Icon name="plus" className="h-5 w-5" />
                </Link>
                <div className="relative" ref={accountMenuRef}>
                  <button
                    type="button"
                    aria-label={`Account options${userData?.name ? ` for ${userData.name}` : ""}`}
                    aria-expanded={accountMenuOpen}
                    aria-controls="account-menu"
                    onClick={() => setAccountMenuOpen((open) => !open)}
                    className="inline-flex h-9 w-9 translate-y-0.5 items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-slate-300"
                  >
                    <ProfileAvatar
                      profile={avatarProfile}
                      sizeClass="h-9 w-9"
                      textSizeClass="text-sm"
                    />
                  </button>
                  {accountMenuOpen && (
                    <div
                      id="account-menu"
                      aria-label="Account options"
                      className="absolute right-0 top-full z-50 mt-2 w-52 rounded-lg border border-slate-200 bg-white p-2 shadow-lg"
                    >
                      <p className="truncate px-3 py-2 text-sm font-semibold text-slate-900">
                        {userData?.name || "Your account"}
                      </p>
                      <Link
                        to="/my-profile"
                        onClick={closeMenus}
                        className="block rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                      >
                        My profile
                      </Link>
                      <LogoutBtn onLogout={closeMenus} />
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/signup"
                  className="ml-1 rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-950"
                  onClick={closeMenus}
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}

export default Header;
