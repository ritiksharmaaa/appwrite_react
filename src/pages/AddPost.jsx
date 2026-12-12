import { Link } from "react-router-dom";
import { BackButton, Container, PostForm } from "../components";

function AddPost() {
  return (
    <div className="min-h-screen bg-slate-50 py-6 sm:py-8">
      <Container>
        <section className="mx-auto max-w-6xl">
          <div className="mb-6 flex items-center gap-3">
            <BackButton />
            <div className="text-sm text-slate-500">
              <Link to="/journal" className="hover:text-indigo-700">
                Journal
              </Link>
              <span className="mx-2" aria-hidden="true">
                /
              </span>
              <span className="text-slate-900">New story</span>
            </div>
          </div>
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
              Your next idea
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              Create a story
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
              Shape your draft, choose a cover image, and publish it to the
              journal.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            <PostForm />
          </div>
        </section>
      </Container>
    </div>
  );
}

export default AddPost;
