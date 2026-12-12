import { useEffect, useState } from "react";
import { BackButton, Container, PostForm } from "../components";
import { Link, useNavigate, useParams } from "react-router-dom";
import appwriteService from "../appwrite/config";

function EditPost() {
  const [post, setPosts] = useState(null);
  const { slug } = useParams();
  const navigate = useNavigate();
  useEffect(() => {
    if (slug) {
      appwriteService.getPost(slug).then((post) => {
        if (post) {
          setPosts(post);
        }
      });
    }else{
        navigate('/')
    }
  }, [slug, navigate]);

  return post ? (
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
              <span className="text-slate-900">Edit story</span>
            </div>
          </div>
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
              Your journal
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              Edit story
            </h1>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            <PostForm post={post} />
          </div>
        </section>
      </Container>
    </div>
  ) : null;
}

export default EditPost;
