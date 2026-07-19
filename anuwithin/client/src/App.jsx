import { Routes, Route } from "react-router-dom";
import CreatePost from "./pages/users/CreatePost";
import MyPosts from "./pages/users/MyPosts";
import MyStories from "./pages/users/MyStories";
import PublicFeed from "./pages/PublicFeed";
import Home from "./pages/Home";
import Login from "./pages/users/Login";
import Signup from "./pages/users/Signup";
import VerifyEmail from "./pages/users/VerifyEmail";
import Dashboard from "./pages/users/Dashboard";
import ManageUsers from "./pages/admin/ManageUsers";
import CreateStory from "./pages/users/CreateStory";
import CheckGuestPost from './pages/users/CheckGuestPost.jsx';
import About from "./pages/About";
import AnuDidiWidget from "./pages/AnuDidiWidget.jsx"; 
import Leaderboard from "./pages/users/Leaderboard.jsx";
import Profile from "./pages/users/Profile.jsx"; // ✅ ADD THIS
import AuthSuccess from "./pages/AuthSuccess.jsx";
import SinglePost from "./pages/SinglePost";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageStories from "./pages/admin/ManageStories";
import Notifications from "./pages/users/Notifications";
import SingleStory from "./pages/users/SingleStory";
import ManageUserPosts from "./pages/admin/ManageUserPosts";
import ManageGuestPosts from "./pages/admin/ManageGuestPosts";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import Layout from "./components/Layout";
import TranslateButton from "./components/TranslateButton";
import './App.css';

export default function App() {
  return (
    <>
      <TranslateButton />
      <Routes>

        {/* PUBLIC WITH NAVBAR */}
        <Route path="/" element={<Layout><Home /></Layout>} />
        <Route path="/feed" element={<Layout><PublicFeed /></Layout>} />
        <Route path="/about" element={<Layout><About /></Layout>} />
        <Route path="/leaderboard" element={<Layout><Leaderboard /></Layout>} />
        <Route path="/profile/:userId" element={<Layout><Profile /></Layout>} /> 
        <Route path="/anu-didi" element={<Layout><AnuDidiWidget /></Layout>} /> 

        {/* AUTH */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/verify-email/:token" element={<VerifyEmail />} />
       <Route path="/auth/success" element={<AuthSuccess />} />
        <Route path="/create-story" element={<Layout><CreateStory /></Layout>} />

        {/* USER DASHBOARD */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout><Dashboard /></Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-posts"
          element={
            <ProtectedRoute>
              <Layout><MyPosts /></Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <Layout><Notifications /></Layout>
            </ProtectedRoute>
          }
        />

        <Route path="/post/:id" element={<SinglePost />} />
        <Route
          path="/stories"
          element={
            <ProtectedRoute>
              <Layout><MyStories /></Layout>
            </ProtectedRoute>
          }
        />

        <Route path="/story/:id"
          element={
            <Layout><SingleStory /></Layout>
          }
        />

        <Route
          path="/post"
          element={
            <Layout><CreatePost /></Layout>
          }
        />
        <Route path="/check-status" element={ <Layout><CheckGuestPost /></Layout> }/>

        {/* ADMIN */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="posts" element={<ManageUserPosts />} />
          <Route path="guest-posts" element={<ManageGuestPosts />} />
          <Route path="stories" element={<ManageStories />} />
          <Route path="users" element={<ManageUsers />} />
        </Route>

      </Routes>
    </>
  );
}