
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from 'react-router-dom';

import Home from './pages/Home';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import ChatAssistant from './components/ChatAssistant';

import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyOTP from './pages/VerifyOTP';
import VerifyLoginOTP from './pages/VerifyLoginOTP';
import ForgotPassword from './pages/ForgotPassword';

import { AuthProvider, useAuth } from './context/AuthContext';

import Profile from './pages/Profile';
import Exams from './pages/Exams';
import Subjects from './pages/Subjects';
import Topics from './pages/Topics';
import Preferences from './pages/Preferences';
import Timetable from './pages/Timetable';
import AILearning from './pages/AILearning';
import Progress from './pages/Progress';
import Recommendations from './pages/Recommendations';
import Notifications from './pages/Notifications';

function AIAssistant() {
    return <AILearning />;
}

function RootRedirect() {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return <h2>Loading...</h2>;
    }

    return (
        <Navigate
            to={isAuthenticated ? "/dashboard" : "/home"}
            replace
        />
    );
}

// Main layout with Navbar and floating chatbot
function MainLayout() {
    return (
        <>
            <Navbar />
            <ChatAssistant />
        </>
    );
}

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>

                    {/* Public Routes */}
                    <Route path="/home" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />

                    <Route
                        path="/verify-otp"
                        element={<VerifyOTP />}
                    />

                    <Route
                        path="/verify-login-otp"
                        element={<VerifyLoginOTP />}
                    />

                    {/* Protected Routes */}
                    <Route element={<ProtectedRoute />}>

                        <Route element={<MainLayout />}>

                            <Route
                                path="/dashboard"
                                element={<Dashboard />}
                            />

                            <Route
                                path="/exams"
                                element={<Exams />}
                            />

                            <Route
                                path="/subjects"
                                element={<Subjects />}
                            />

                            <Route
                                path="/topics"
                                element={<Topics />}
                            />

                            <Route
                                path="/preferences"
                                element={<Preferences />}
                            />

                            <Route
                                path="/timetable"
                                element={<Timetable />}
                            />

                            <Route
                                path="/ai-assistant"
                                element={<AIAssistant />}
                            />

                            <Route
                                path="/progress"
                                element={<Progress />}
                            />

                            <Route
                                path="/recommendations"
                                element={<Recommendations />}
                            />

                            <Route
                                path="/notifications"
                                element={<Notifications />}
                            />

                            <Route
                                path="/profile"
                                element={<Profile />}
                            />

                        </Route>
                    </Route>

                    <Route
                        path="/"
                        element={<RootRedirect />}
                    />

                    <Route
                        path="*"
                        element={<RootRedirect />}
                    />

                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
