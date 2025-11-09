import {BrowserRouter, Routes, Route, Navigate} from 'react-router-dom';
import {Toaster} from '@/shared/ui/sonner';
import {LoginPage} from '@/pages/login';
import {NurseAnalysisTablePage} from '@/pages/nurse-analysis-table-page';
import {PrivateRoute} from '@/shared/components/PrivateRoute';
import {useAuthStore} from '@/shared/store/authStore';
import {AuthProvider} from '@/shared/providers/AuthProvider';

// Component to redirect to correct page based on user role
function HomePage() {
    const user = useAuthStore((state) => state.user);

    if (user?.account_type === 'nurse') {
        return <Navigate to="/nurse/analysis" replace />;
    } else if (user?.account_type === 'doctor') {
        return <Navigate to="/doctor/analysis" replace />;
    }

    return <Navigate to="/login" replace />;
}

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<LoginPage/>}/>
                    <Route
                        path="/nurse/analysis"
                        element={
                            <PrivateRoute allowedRole="nurse">
                                <NurseAnalysisTablePage/>
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/doctor/analysis"
                        element={
                            <PrivateRoute allowedRole="doctor">
                                <div className="min-h-screen flex items-center justify-center">
                                    <h1 className="text-2xl">Страница врача (в разработке)</h1>
                                </div>
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/"
                        element={
                            <PrivateRoute>
                                <HomePage />
                            </PrivateRoute>
                        }
                    />
                    <Route path="*" element={<Navigate to="/" replace/>}/>
                </Routes>
                <Toaster />
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
