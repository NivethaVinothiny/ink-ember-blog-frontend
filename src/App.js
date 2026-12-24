import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Layout, { RequireAdmin, RequireAuth } from './components/layout/Layout';
import { Spinner } from './components/ui';
import Home from './pages/Home';
import Articles from './pages/Articles';
import ArticlePage from './pages/ArticlePage';
import Author from './pages/Author';
import { About, Contact, NotFound } from './pages/Static';
import { Login, Signup } from './pages/AuthPages';

// dashboards are code-split: they are only needed by signed-in users
const DashboardLayout = lazy(() => import('./pages/dashboard/DashboardLayout'));
const MyArticles = lazy(() => import('./pages/dashboard/MyArticles'));
const Editor = lazy(() => import('./pages/dashboard/Editor'));
const Bookmarks = lazy(() => import('./pages/dashboard/Bookmarks'));
const Profile = lazy(() => import('./pages/dashboard/Profile'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const Overview = lazy(() => import('./pages/admin/Overview'));
const { AdminUsers, AdminArticles, AdminCategories, AdminComments, AdminMessages } = {
  AdminUsers: lazy(() => import('./pages/admin/Manage').then((m) => ({ default: m.AdminUsers }))),
  AdminArticles: lazy(() => import('./pages/admin/Manage').then((m) => ({ default: m.AdminArticles }))),
  AdminCategories: lazy(() => import('./pages/admin/Manage').then((m) => ({ default: m.AdminCategories }))),
  AdminComments: lazy(() => import('./pages/admin/Manage').then((m) => ({ default: m.AdminComments }))),
  AdminMessages: lazy(() => import('./pages/admin/Manage').then((m) => ({ default: m.AdminMessages }))),
};

const Fallback = () => <div className="grid min-h-[40vh] place-items-center text-rust"><Spinner className="h-8 w-8" /></div>;

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Suspense fallback={<Fallback />}>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="home" element={<Home />} />
                <Route path="articles" element={<Articles />} />
                <Route path="blogs" element={<Articles />} />
                <Route path="articles/:slug" element={<ArticlePage />} />
                <Route path="authors/:id" element={<Author />} />
                <Route path="about" element={<About />} />
                <Route path="contact" element={<Contact />} />
                <Route path="login" element={<Login />} />
                <Route path="signup" element={<Signup />} />

                <Route path="dashboard" element={<RequireAuth><DashboardLayout /></RequireAuth>}>
                  <Route index element={<MyArticles />} />
                  <Route path="new" element={<Editor />} />
                  <Route path="edit/:id" element={<Editor />} />
                  <Route path="bookmarks" element={<Bookmarks />} />
                  <Route path="profile" element={<Profile />} />
                </Route>

                <Route path="admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
                  <Route index element={<Overview />} />
                  <Route path="users" element={<AdminUsers />} />
                  <Route path="articles" element={<AdminArticles />} />
                  <Route path="categories" element={<AdminCategories />} />
                  <Route path="comments" element={<AdminComments />} />
                  <Route path="messages" element={<AdminMessages />} />
                </Route>
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </Suspense>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
