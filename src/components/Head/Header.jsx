import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Logo, LogoutBtn } from "../index.js";
import Icon from "../Icon";
import ProfileAvatar from "../ProfileAvatar";
import appwriteService from "../../appwrite/config";

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const authStatus = useSelector((state) => state.auth.status);
  const userData = useSelector((state) => state.auth.userData);
  const accountMenuRef = useRef(null);
  const searchInputRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [accountProfile, setAccountProfile] = useState(null);
  const linkClass =
    "block rounded-md px-2.5 py-1.5 text-sm font-medium text-slate-600 transition hover:text-slate-950";

  const closeMenus = () => {
    setMenuOpen(false);
    setAccountMenuOpen(false);
    setMobileSearchOpen(false);
  };

  useEffect(() => {
    if (mobileSearchOpen) searchInputRef.current?.focus();
  }, [mobileSearchOpen]);

  useEffect(() => {
    setSearchTerm(new URLSearchParams(location.search).get("q") || "");
  }, [location.search]);

  const submitSearch = (event) => {
    event.preventDefault();
    const query = searchTerm.trim();
    if (!query) return;

    closeMenus();
    navigate(`/search?q=${encodeURIComponent(query)}`);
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
          className="relative flex min-h-[56px] items-center justify-between gap-2 md:gap-4"
        >
          <Link
            to="/"
            aria-label="Logpost home"
            onClick={closeMenus}
            className={mobileSearchOpen ? "hidden md:block" : "block"}
          >
            <Logo />
          </Link>

          <form
            role="search"
            aria-label="Search stories"
            onSubmit={submitSearch}
            onKeyDown={(event) => {
              if (event.key === "Escape") setMobileSearchOpen(false);
            }}
            className={`${mobileSearchOpen ? "flex" : "hidden"} w-full min-w-0 items-center md:absolute md:left-1/2 md:top-1/2 md:flex md:w-[40vw] md:max-w-[520px] md:-translate-x-1/2 md:-translate-y-1/2`}
          >
            <label htmlFor="site-search" className="sr-only">
              Search stories
            </label>
            <div className="flex h-10 w-full min-w-0 flex-1 overflow-hidden rounded-full border border-slate-300 bg-slate-50 transition focus-within:border-indigo-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-100">
              <input
                id="site-search"
                ref={searchInputRef}
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                maxLength={100}
                placeholder="Search"
                className="min-w-0 flex-1 bg-transparent px-4 text-sm text-slate-900 outline-none placeholder:text-slate-500"
              />
              {mobileSearchOpen && (
                <button
                  type="button"
                  aria-label="Close search"
                  onClick={() => setMobileSearchOpen(false)}
                  className="inline-flex w-10 shrink-0 items-center justify-center text-2xl leading-none text-slate-700 hover:bg-slate-100 md:hidden"
                >
                  <span aria-hidden="true">×</span>
                </button>
              )}
              <button
                type="submit"
                aria-label="Search"
                className="inline-flex w-12 shrink-0 items-center justify-center border-l border-slate-300 bg-slate-100 text-slate-700 transition hover:bg-slate-200"
              >
                <Icon name="search" className="h-5 w-5" />
              </button>
            </div>
          </form>

          <button
            type="button"
            aria-label="Open search"
            onClick={() => {
              setMenuOpen(false);
              setMobileSearchOpen(true);
            }}
            className={`${mobileSearchOpen ? "hidden" : "inline-flex"} h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 md:hidden`}
          >
            <Icon name="search" className="h-5 w-5" />
          </button>

          <button
            type="button"
            className={`${mobileSearchOpen ? "hidden" : "inline-flex"} h-10 w-10 shrink-0 items-center justify-center rounded-md border border-slate-200 text-slate-800 transition hover:bg-slate-50 md:hidden`}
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
            className={`${menuOpen ? "flex" : "hidden"} absolute left-0 right-0 top-full flex-col gap-1 border-b border-slate-200 bg-white px-6 py-4 shadow-lg md:static md:ml-auto md:flex md:flex-row md:items-center md:gap-1 md:border-0 md:bg-transparent md:p-0 md:shadow-none`}
          >
            <Link to="/" className={linkClass} onClick={closeMenus}>
              Home
            </Link>
            <Link to="/journal" className={linkClass} onClick={closeMenus}>
              Journal
            </Link>
            {authStatus ? (
              <>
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
                        to="/add-post"
                        onClick={closeMenus}
                        className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
                      >
                        <Icon name="plus" className="h-4 w-4" />
                        Create a post
                      </Link>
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
