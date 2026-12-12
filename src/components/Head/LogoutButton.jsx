import { useDispatch } from "react-redux";
import authService from "../../appwrite/auth";
import { logout } from "../../store/authSlice";
import Icon from "../Icon";

function LogoutBtn({ onLogout }) {
  const dispatch = useDispatch();
  const logoutHandler = async () => {
    await authService.logout();
    dispatch(logout());
    onLogout?.();
  };
  return (
    <button
      type="button"
      onClick={logoutHandler}
      className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-50"
    >
      <Icon name="logout" className="h-4 w-4" />
      <span>Log out</span>
    </button>
  );
}

export default LogoutBtn;