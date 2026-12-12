import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import appwriteService from "../appwrite/config";
import { Container } from "../components";

function MyProfile() {
  const userData = useSelector((state) => state.auth.userData);
  const userId = userData.$id;
  const userName = userData.name;
  const [destination, setDestination] = useState("");
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setDestination("");
    setLoadError(false);

    appwriteService
      .getOrCreateProfile({ $id: userId, name: userName })
      .then(({ profile, created }) => {
        if (active) {
          setDestination(
            created ? "/profile/edit?onboarding=1" : `/profile/${profile.username}`,
          );
        }
      })
      .catch(() => {
        if (active) setLoadError(true);
      });

    return () => {
      active = false;
    };
  }, [userId, userName, attempt]);

  if (destination) {
    return <Navigate to={destination} replace />;
  }

  return (
    <div className="min-h-[60vh] bg-white py-16">
      <Container>
        <section className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-slate-50 p-8 text-center">
          {loadError ? (
            <>
              <h1 className="text-2xl font-semibold text-slate-950">
                Profile could not be loaded
              </h1>
              <p role="alert" className="mt-3 text-sm text-slate-600">
                We couldn’t check your profile. Please try again.
              </p>
              <button
                type="button"
                onClick={() => setAttempt((current) => current + 1)}
                className="mt-6 rounded-md bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800"
              >
                Try again
              </button>
            </>
          ) : (
            <p role="status" className="text-sm text-slate-600">
              Loading your profile…
            </p>
          )}
          <Link
            to="/"
            className="mt-4 inline-flex text-sm font-semibold text-indigo-700 hover:text-indigo-900"
          >
            Return home
          </Link>
        </section>
      </Container>
    </div>
  );
}

export default MyProfile;
