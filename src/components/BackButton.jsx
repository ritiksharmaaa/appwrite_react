import { useNavigate } from "react-router-dom";
import Icon from "./Icon";

function BackButton() {
  const navigate = useNavigate();

  const goBack = () => {
    if (
      typeof window.history.state?.idx === "number" &&
      window.history.state.idx > 0
    ) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  return (
    <button
      type="button"
      aria-label="Go back"
      title="Go back"
      onClick={goBack}
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:bg-slate-50 hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-slate-300"
    >
      <Icon name="back" className="h-3.5 w-3.5" />
    </button>
  );
}

export default BackButton;
