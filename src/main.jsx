import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { Provider } from 'react-redux'
import store from './store/store.js';
import { createBrowserRouter , Navigate, RouterProvider } from 'react-router-dom'
import {Protected , Login } from './components/index.js'

//  importin all pages 

import AllPosts from './pages/AllPost'
import AddPost from './pages/AddPost'
import  Home from './pages/Home'
import EditPost from './pages/EditPost'
import Post from './pages/Post'
import Profile from './pages/Profile'
import EditProfile from './pages/EditProfile'
import MyProfile from './pages/MyProfile'
import ImportHashnode from './pages/ImportHashnode'
import SearchPosts from './pages/Search'
// import Login from './pages/LogIn'
import Signup from './pages/Signup'


const router = createBrowserRouter([
  // {path: '/' ,action: () => App/>}
  {
    path : '/',
    element : <App/>,
    children: [
      {
        path : '/',
        element : <Home />
      },
      {
        path : '/login',
        element : (
        < Protected authentication={false}>
        <Login/>
        
        </Protected>
        
        )
      },
      {
        path : '/signup',
        element : (
        < Protected authentication={false}>
        <Signup/>
        
        </Protected>
        
        )
      },
      {
        path : '/journal',
        element : <AllPosts/>
      },
      {
        path : '/search',
        element : <SearchPosts/>
      },
      {
        path : '/all-posts',
        element : <Navigate to="/journal" replace />
      },
      {
        path : '/my-profile',
        element : (
        <Protected authentication={true}>
          <MyProfile />
        </Protected>
        )
      },
      {
        path : '/profile/edit',
        element : (
        <Protected authentication={true}>
          <EditProfile />
        </Protected>
        )
      },
      {
        path : '/profile/:username',
        element : <Profile />
      },
      {
        path : '/add-post',
        element : (
        < Protected authentication={true}>
          {" "}
        <AddPost/>
        
        </Protected>
        
        )
      },
      {
        path : '/import-hashnode',
        element : (
          <Protected authentication={true}>
            <ImportHashnode />
          </Protected>
        )
      },
      {
        path : '/edit-post/:slug',
        element : (
        < Protected authentication={true}>
        <EditPost />
        
        </Protected>
        
        )

      },
      {
        path : '/post/:slug',
        element : <Post/>
      },
      
    ],
  }
])

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <RouterProvider router={router}/>

    {/* <App />  remove for adding router */}
    </Provider>
  </React.StrictMode>,
)
