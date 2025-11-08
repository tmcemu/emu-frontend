import {useState, type FormEvent} from 'react';
import {Button} from '@/shared/ui/button';
import {Input} from '@/shared/ui/input';
import {Label} from '@/shared/ui/label';
import {Card} from '@/shared/ui/card';
import {useLogin} from '@/features/account/login';

export const LoginForm = () => {
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [loginError, setLoginError] = useState('');
    const [passwordError, setPasswordError] = useState('');

    const {login: submitLogin, isLoading, error} = useLogin();

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        setLoginError('');
        setPasswordError('');

        if (!login) {
            setLoginError('Введите логин');
            return;
        }

        if (!password) {
            setPasswordError('Введите пароль');
            return;
        }

        try {
            await submitLogin({login, password});
        } catch {
            // Error is handled by useLogin hook
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-background">
            <Card className="w-[374px] p-6">
                <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                    <h1 className="text-2xl font-semibold text-card-foreground">
                        Вход в систему
                    </h1>

                    <div className="flex flex-col gap-2">
                        <Label htmlFor="login" className="text-sm font-medium">
                            Введите логин
                        </Label>
                        <div className="flex flex-col gap-2">
                            <Input
                                id="login"
                                type="text"
                                placeholder="user_login"
                                value={login}
                                onChange={(e) => setLogin(e.target.value)}
                                className={loginError ? 'border-destructive' : ''}
                                disabled={isLoading}
                            />
                            {loginError && (
                                <p className="text-sm text-destructive">{loginError}</p>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                        <Label htmlFor="password" className="text-sm font-medium">
                            Пароль
                        </Label>
                        <div className="flex flex-col gap-2">
                            <Input
                                id="password"
                                type="password"
                                placeholder="user_password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className={passwordError ? 'border-destructive' : ''}
                                disabled={isLoading}
                            />
                            {passwordError && (
                                <p className="text-sm text-destructive">{passwordError}</p>
                            )}
                        </div>
                    </div>

                    {error && (
                        <p className="text-sm text-destructive">{error}</p>
                    )}

                    <div className="flex flex-col gap-2.5 items-center">
                        <Button
                            type="submit"
                            className="w-full h-10 bg-[#1e4c8f] hover:bg-[#1e4c8f]/90 rounded-xl"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Вход...' : 'Войти'}
                        </Button>
                        <button
                            type="button"
                            className="text-sm text-[#1e4c8f] hover:underline disabled:opacity-50"
                            disabled={isLoading}
                        >
                            Восстановить доступ
                        </button>
                    </div>
                </form>
            </Card>
        </div>
    );
};
