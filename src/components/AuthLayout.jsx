import { useEffect, useState } from 'react'
import { useSelector  } from 'react-redux'

import { useLocation, useNavigate } from 'react-router-dom'

function Protected({children , authentication=true}) {
    const  [ loader , setLoader] = useState(true)
    const authStatus = useSelector(state => state.auth.status)
    const navigate = useNavigate()
    const location = useLocation()
    const isAuthorized = authStatus === authentication
    useEffect(()=>{
        if (!isAuthorized) {
            navigate(authentication ? "/login" : "/", {
                replace: true,
                ...(authentication ? { state: { from: location } } : {}),
            })
        }
        setLoader(false)
    } , [isAuthorized, navigate, authentication, location])

  if (loader) {
    return (
      <p role="status" className="p-6 text-center text-sm text-slate-600">
        Loading…
      </p>
    );
  }
  return isAuthorized ? children : null;
}

export default  Protected

//  this can run when you are setting up your reduch router ....