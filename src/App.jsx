import  { useState  , useEffect  } from 'react'
import './App.css'
import { useDispatch } from 'react-redux';
import authService from './appwrite/auth';
import { login, logout } from './store/authSlice';
import {Header , Footer} from './components';
import { Outlet, useLocation } from 'react-router-dom'

// console.log(process.env.React_APP_APPWRITE_URL); this not work in vite react so we use another .
// console.log(import.meta.env.VITE_APPWRITE_URL)

function App() {
  const [loading , setLoading] = useState(true)
  const [authError, setAuthError] = useState("")
  const dispatch = useDispatch()
  const location = useLocation()
  useEffect(() => {
    authService.getCurrentUser()
    .then((userData) => {
      if (userData) {
        dispatch(login({userData}))
      } else {
        dispatch(logout())
      }
    })
    .catch((error) => {
      console.error("Could not verify the current session.", error)
      setAuthError("We couldn’t verify your sign-in status. Please refresh and try again.")
      dispatch(logout())
    })
    .finally(() => setLoading(false))
  }, [dispatch])
  useEffect(() => {
    if (!location.hash) return undefined;
    const frame = window.requestAnimationFrame(() => {
      document
        .getElementById(location.hash.slice(1))
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [location.pathname, location.hash])
  return !loading ? (
    <div className='min-h-screen flex flex-wrap content-between border-r-orange-50'>
      <div className='w-full block'>
        <Header />
        {authError && (
          <p role="alert" className="bg-red-50 px-6 py-3 text-center text-sm text-red-700">
            {authError}
          </p>
        )}
        <main>
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  ) : null
}

// or 

// return !loading ? () : () ; this type of code you can also see in many react code .

export default App
