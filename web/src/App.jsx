import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { Spinner } from './components/ui';

import Home from './pages/Home';
import About from './pages/About';
import CategoryPage from './pages/CategoryPage';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import Workshops from './pages/Workshops';
import Trips from './pages/Trips';
import Events from './pages/Events';
import EventDetail from './pages/EventDetail';
import Opportunities from './pages/Opportunities';
import JobDetail from './pages/JobDetail';
import Magazine from './pages/Magazine';
import ArticleDetail from './pages/ArticleDetail';
import Membership from './pages/Membership';
import SubmitIdea from './pages/SubmitIdea';
import SubmitWork from './pages/SubmitWork';
import Participation from './pages/Participation';
import Contact from './pages/Contact';
import Faq from './pages/Faq';
import WordPress from './pages/WordPress';
import StaticPage from './pages/StaticPage';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import NotFound from './pages/NotFound';

const Intro = lazy(() => import('./pages/Intro'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminOverview = lazy(() => import('./pages/admin/AdminOverview'));
const AdminResource = lazy(() => import('./pages/admin/AdminResource'));
const AdminRegistrations = lazy(() => import('./pages/admin/AdminRegistrations'));
const AdminSubmissions = lazy(() => import('./pages/admin/AdminSubmissions'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));
const AdminActivity = lazy(() => import('./pages/admin/AdminActivity'));

function Fallback() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-sand-50">
      <Spinner label="در حال بارگذاری…" />
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<Fallback />}>
      <Routes>
        <Route path="/intro" element={<Intro />} />

        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route
            path="arts"
            element={(
              <CategoryPage
                slug="arts"
                eyebrow="حوزه هنر و ادبیات"
                title="هنر و ادبیات"
                description="روایت، شعر و تصویر؛ فضایی برای آفرینش هنری و ادبی و انتشار آثار اعضا."
                secondaryLinks={[
                  { to: '/submit-work', label: 'ارسال اثر' },
                  { to: '/workshops', label: 'کارگاه‌ها' },
                ]}
              />
            )}
          />
          <Route
            path="media-literacy"
            element={(
              <CategoryPage
                slug="media-literacy"
                eyebrow="حوزه سواد رسانه‌ای"
                title="سواد رسانه‌ای"
                description="خواندن انتقادی رسانه‌ها، شناخت زبان تصویر و ساختن محتوای آگاهانه."
                secondaryLinks={[
                  { to: '/courses', label: 'دوره‌های آموزشی' },
                  { to: '/magazine', label: 'مقاله‌ها' },
                ]}
              />
            )}
          />
          <Route path="courses" element={<Courses />} />
          <Route path="courses/:slug" element={<CourseDetail />} />
          <Route path="workshops" element={<Workshops />} />
          <Route path="trips" element={<Trips />} />
          <Route path="events" element={<Events />} />
          <Route path="events/calendar" element={<Events key="calendar" defaultView="calendar" />} />
          <Route path="events/:slug" element={<EventDetail />} />
          <Route path="opportunities" element={<Opportunities />} />
          <Route path="opportunities/:slug" element={<JobDetail />} />
          <Route path="magazine" element={<Magazine />} />
          <Route path="magazine/:slug" element={<ArticleDetail />} />
          <Route path="membership" element={<Membership />} />
          <Route path="submit-idea" element={<SubmitIdea />} />
          <Route path="submit-work" element={<SubmitWork />} />
          <Route path="participation" element={<Participation />} />
          <Route path="contact" element={<Contact />} />
          <Route path="faq" element={<Faq />} />
          <Route path="wordpress" element={<WordPress />} />
          <Route path="terms" element={<StaticPage slug="terms" fallbackTitle="شرایط و قواعد استفاده" />} />
          <Route path="privacy" element={<StaticPage slug="privacy" fallbackTitle="سیاست حفظ حریم خصوصی" />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminOverview />} />
          <Route path="courses" element={<AdminResource resource="courses" title="دوره‌ها" />} />
          <Route path="events" element={<AdminResource resource="events" title="رویدادها" />} />
          <Route path="jobs" element={<AdminResource resource="jobs" title="فرصت‌ها" />} />
          <Route path="articles" element={<AdminResource resource="articles" title="مقاله‌ها" />} />
          <Route path="categories" element={<AdminResource resource="categories" title="دسته‌بندی‌ها" />} />
          <Route path="pages" element={<AdminResource resource="pages" title="صفحه‌های ثابت" />} />
          <Route path="faqs" element={<AdminResource resource="faqs" title="پرسش‌های متداول" />} />
          <Route path="media_assets" element={<AdminResource resource="media_assets" title="رسانه‌ها" />} />
          <Route path="contact_messages" element={<AdminResource resource="contact_messages" title="پیام‌های تماس" />} />
          <Route path="newsletter_subscribers" element={<AdminResource resource="newsletter_subscribers" title="خبرنامه" />} />
          <Route path="registrations" element={<AdminRegistrations />} />
          <Route path="ideas" element={<AdminSubmissions queue="ideas" />} />
          <Route path="works" element={<AdminSubmissions queue="works" />} />
          <Route path="applications" element={<AdminSubmissions queue="applications" />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="activity" element={<AdminActivity />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
