import {BrowserRouter, Routes, Route, Navigate} from 'react-router-dom';
import {LoginPage} from '@/pages/login';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<LoginPage/>}/>
                <Route path="/" element={<div className="min-h-screen flex items-center justify-center"><h1
                    className="text-2xl">Главная страница</h1></div>}/>
                <Route path="*" element={<Navigate to="/" replace/>}/>
            </Routes>
        </BrowserRouter>
    );
}

export default App;
