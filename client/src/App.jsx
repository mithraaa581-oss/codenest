// App: decides which page to show for each URL.
// Every page is wrapped in <Layout>, which adds the navbar and footer once.
import { Route, Routes } from 'react-router-dom';

import Layout from './components/layout/Layout.jsx';
import Home from './pages/Home.jsx';
import Roadmap from './pages/Roadmap.jsx';
import Practice from './pages/Practice.jsx';
import Projects from './pages/Projects.jsx';
import Tutorials from './pages/Tutorials.jsx';
import Lesson from './pages/Lesson.jsx';
import Profile from './pages/Profile.jsx';
import Login from './pages/Login.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import VerifyEmail from './pages/VerifyEmail.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* `index` means "the page at the parent's path", i.e. "/" */}
        <Route index element={<Home />} />
        <Route path="roadmap" element={<Roadmap />} />
        <Route path="practice" element={<Practice />} />
        <Route path="projects" element={<Projects />} />
        <Route path="tutorials" element={<Tutorials />} />
        {/* :topicId is a URL parameter: /learn/git gives topicId = "git" */}
        <Route path="learn/:topicId" element={<Lesson />} />
        <Route path="profile" element={<Profile />} />
        {/* Accounts: log in, sign up, forgot password (/login?mode=…) and the links in our emails. */}
        <Route path="login" element={<Login />} />
        <Route path="reset-password" element={<ResetPassword />} />
        <Route path="verify-email" element={<VerifyEmail />} />
        {/* `*` matches any URL we have not listed: show a friendly 404 page. */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
