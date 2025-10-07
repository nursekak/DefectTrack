import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building2, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Login() {
  const [, setLocation] = useLocation();
  const { login, register, setup, setupRequired } = useAuth();
  const { toast } = useToast();
  
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [regUsername, setRegUsername] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regFullName, setRegFullName] = useState("");
  const [regRole, setRegRole] = useState("engineer");
  const [isRegistering, setIsRegistering] = useState(false);

  const [setupUsername, setSetupUsername] = useState("");
  const [setupPassword, setSetupPassword] = useState("");
  const [setupFullName, setSetupFullName] = useState("");
  const [isSettingUp, setIsSettingUp] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    try {
      await login(loginUsername, loginPassword);
      toast({
        title: "Успешный вход",
        description: "Добро пожаловать в систему",
      });
      setLocation("/");
    } catch (error) {
      toast({
        title: "Ошибка входа",
        description: error instanceof Error ? error.message : "Неверные учетные данные",
        variant: "destructive",
      });
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRegistering(true);
    try {
      await register(regUsername, regPassword, regFullName, regRole);
      toast({
        title: "Регистрация успешна",
        description: "Ваш аккаунт создан",
      });
      setLocation("/");
    } catch (error) {
      toast({
        title: "Ошибка регистрации",
        description: error instanceof Error ? error.message : "Не удалось создать аккаунт",
        variant: "destructive",
      });
    } finally {
      setIsRegistering(false);
    }
  };

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSettingUp(true);
    try {
      await setup(setupUsername, setupPassword, setupFullName);
      toast({
        title: "Настройка завершена",
        description: "Первый администратор создан",
      });
      setLocation("/");
    } catch (error) {
      toast({
        title: "Ошибка настройки",
        description: error instanceof Error ? error.message : "Не удалось создать администратора",
        variant: "destructive",
      });
    } finally {
      setIsSettingUp(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-4 text-center">
          <div className="flex justify-center">
            <div className="p-3 bg-primary/10 rounded-lg">
              <Building2 className="h-10 w-10 text-primary" />
            </div>
          </div>
          <div>
            <CardTitle className="text-2xl">DefectTrack</CardTitle>
            <CardDescription className="mt-2">
              Система управления дефектами
            </CardDescription>
          </div>
        </CardHeader>

        <Tabs defaultValue={setupRequired ? "setup" : "login"} className="w-full">
          <TabsList className={`grid w-full mx-6 ${setupRequired ? "grid-cols-1" : "grid-cols-2"}`}>
            {setupRequired ? (
              <TabsTrigger value="setup" className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Настройка
              </TabsTrigger>
            ) : (
              <>
                <TabsTrigger value="login">Вход</TabsTrigger>
                <TabsTrigger value="register">Регистрация</TabsTrigger>
              </>
            )}
          </TabsList>

          <TabsContent value="login">
            <form onSubmit={handleLogin}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-username">Имя пользователя</Label>
                  <Input
                    id="login-username"
                    type="text"
                    placeholder="Введите имя пользователя"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    required
                    data-testid="input-username"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="login-password">Пароль</Label>
                  <Input
                    id="login-password"
                    type="password"
                    placeholder="Введите пароль"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                    data-testid="input-password"
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button type="submit" className="w-full" disabled={isLoggingIn} data-testid="button-login">
                  {isLoggingIn ? "Вход..." : "Войти"}
                </Button>
              </CardFooter>
            </form>
          </TabsContent>

          <TabsContent value="setup">
            <form onSubmit={handleSetup}>
              <CardContent className="space-y-4">
                <div className="text-center space-y-2">
                  <div className="flex justify-center">
                    <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
                      <Shield className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Создание первого администратора системы
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="setup-fullname">Полное имя</Label>
                  <Input
                    id="setup-fullname"
                    type="text"
                    placeholder="Иванов Иван Иванович"
                    value={setupFullName}
                    onChange={(e) => setSetupFullName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="setup-username">Имя пользователя</Label>
                  <Input
                    id="setup-username"
                    type="text"
                    placeholder="admin"
                    value={setupUsername}
                    onChange={(e) => setSetupUsername(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="setup-password">Пароль</Label>
                  <Input
                    id="setup-password"
                    type="password"
                    placeholder="Введите пароль"
                    value={setupPassword}
                    onChange={(e) => setSetupPassword(e.target.value)}
                    required
                    minLength={8}
                  />
                  <p className="text-xs text-muted-foreground">
                    Минимум 8 символов, включая заглавные буквы и цифры
                  </p>
                </div>
              </CardContent>
              <CardFooter>
                <Button type="submit" className="w-full" disabled={isSettingUp}>
                  {isSettingUp ? "Создание..." : "Создать администратора"}
                </Button>
              </CardFooter>
            </form>
          </TabsContent>

          <TabsContent value="register">
            <form onSubmit={handleRegister}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="reg-fullname">Полное имя</Label>
                  <Input
                    id="reg-fullname"
                    type="text"
                    placeholder="Иванов Иван Иванович"
                    value={regFullName}
                    onChange={(e) => setRegFullName(e.target.value)}
                    required
                    data-testid="input-fullname"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-username">Имя пользователя</Label>
                  <Input
                    id="reg-username"
                    type="text"
                    placeholder="Введите имя пользователя"
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    required
                    data-testid="input-reg-username"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-password">Пароль</Label>
                  <Input
                    id="reg-password"
                    type="password"
                    placeholder="Введите пароль"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    required
                    minLength={8}
                    data-testid="input-reg-password"
                  />
                  <p className="text-xs text-muted-foreground">
                    Минимум 8 символов, включая заглавные буквы и цифры
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-role">Роль</Label>
                  <Select value={regRole} onValueChange={setRegRole}>
                    <SelectTrigger>
                      <SelectValue placeholder="Выберите роль" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="engineer">Инженер</SelectItem>
                      <SelectItem value="observer">Наблюдатель</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Роль "Менеджер" может назначить только администратор
                  </p>
                </div>
              </CardContent>
              <CardFooter>
                <Button type="submit" className="w-full" disabled={isRegistering} data-testid="button-register">
                  {isRegistering ? "Регистрация..." : "Зарегистрироваться"}
                </Button>
              </CardFooter>
            </form>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}
