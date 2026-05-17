import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Recycle, Mail, Lock, User, ArrowRight, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { validateEmail, validatePassword, validateName, getPasswordStrength } from "@/utils/validation";
import { toast } from "sonner";

const Auth = () => {
  const navigate = useNavigate();
  const { login, signup } = useAuth();
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Validation states
  const [loginErrors, setLoginErrors] = useState<{ email?: string; password?: string }>({});
  const [signupErrors, setSignupErrors] = useState<{ name?: string; email?: string; password?: string[] }>({});

  const validateLoginForm = () => {
    const errors: { email?: string; password?: string } = {};
    
    const emailError = validateEmail(loginEmail);
    if (emailError) {
      errors.email = emailError.message;
    }
    
    if (!loginPassword) {
      errors.password = 'Password is required';
    }
    
    setLoginErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateSignupForm = () => {
    const errors: { name?: string; email?: string; password?: string[] } = {};
    
    const nameError = validateName(signupName);
    if (nameError) {
      errors.name = nameError.message;
    }
    
    const emailError = validateEmail(signupEmail);
    if (emailError) {
      errors.email = emailError.message;
    }
    
    const passwordErrors = validatePassword(signupPassword);
    if (passwordErrors.length > 0) {
      errors.password = passwordErrors.map(e => e.message);
    }
    
    setSignupErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateLoginForm()) {
      return;
    }
    
    setIsLoading(true);
    try {
      const result = await login(loginEmail, loginPassword);
      if (result.success) {
        toast.success("Login successful!");
        navigate("/dashboard");
      } else {
        toast.error(result.error || "Login failed");
        if (result.error?.includes("email") || result.error?.includes("password")) {
          setLoginErrors({ 
            email: result.error?.includes("email") ? result.error : undefined,
            password: result.error?.includes("password") ? result.error : undefined
          });
        }
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateSignupForm()) {
      return;
    }
    
    setIsLoading(true);
    try {
      const result = await signup(signupEmail, signupPassword, signupName);
      if (result.success) {
        toast.success("Account created successfully!");
        navigate("/dashboard");
      } else {
        toast.error(result.error || "Signup failed");
        if (result.error?.includes("email")) {
          setSignupErrors({ email: result.error });
        }
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const getPasswordStrengthColor = (strength: string) => {
    switch (strength) {
      case 'weak': return 'text-red-500';
      case 'medium': return 'text-yellow-500';
      case 'strong': return 'text-green-500';
      default: return 'text-gray-500';
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-secondary/5" />
      <div className="relative z-10 w-full max-w-md">
        <div className="flex items-center justify-center gap-2 mb-8">
          <Recycle className="h-8 w-8 text-primary" />
          <span className="font-bold text-2xl text-foreground">
            Harvest<span className="text-primary">Cycle</span>
          </span>
        </div>

        <Card className="border-border/50 shadow-xl">
          <Tabs defaultValue="login">
            <CardHeader className="pb-4">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">Log In</TabsTrigger>
                <TabsTrigger value="signup">Sign Up</TabsTrigger>
              </TabsList>
            </CardHeader>
            <CardContent>
              <TabsContent value="login" className="mt-0">
                <CardTitle className="text-xl mb-1">Welcome back</CardTitle>
                <CardDescription className="mb-6">Enter your credentials to access your dashboard</CardDescription>
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input 
                        id="login-email" 
                        type="email" 
                        placeholder="you@example.com" 
                        className={`pl-9 ${loginErrors.email ? 'border-red-500' : ''}`}
                        value={loginEmail} 
                        onChange={e => {
                          setLoginEmail(e.target.value);
                          if (loginErrors.email) setLoginErrors({...loginErrors, email: undefined});
                        }} 
                        required 
                      />
                    </div>
                    {loginErrors.email && <p className="text-sm text-red-500">{loginErrors.email}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input 
                        id="login-password" 
                        type="password" 
                        placeholder="••••••••" 
                        className={`pl-9 ${loginErrors.password ? 'border-red-500' : ''}`}
                        value={loginPassword} 
                        onChange={e => {
                          setLoginPassword(e.target.value);
                          if (loginErrors.password) setLoginErrors({...loginErrors, password: undefined});
                        }} 
                        required 
                      />
                    </div>
                    {loginErrors.password && <p className="text-sm text-red-500">{loginErrors.password}</p>}
                  </div>
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? "Logging in..." : "Log In"} <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup" className="mt-0">
                <CardTitle className="text-xl mb-1">Create an account</CardTitle>
                <CardDescription className="mb-6">Get started with HarvestCycle today</CardDescription>
                <form onSubmit={handleSignup} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-name">Full Name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input 
                        id="signup-name" 
                        placeholder="John Doe" 
                        className={`pl-9 ${signupErrors.name ? 'border-red-500' : ''}`}
                        value={signupName} 
                        onChange={e => {
                          setSignupName(e.target.value);
                          if (signupErrors.name) setSignupErrors({...signupErrors, name: undefined});
                        }} 
                        required 
                      />
                    </div>
                    {signupErrors.name && <p className="text-sm text-red-500">{signupErrors.name}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input 
                        id="signup-email" 
                        type="email" 
                        placeholder="you@example.com" 
                        className={`pl-9 ${signupErrors.email ? 'border-red-500' : ''}`}
                        value={signupEmail} 
                        onChange={e => {
                          setSignupEmail(e.target.value);
                          if (signupErrors.email) setSignupErrors({...signupErrors, email: undefined});
                        }} 
                        required 
                      />
                    </div>
                    {signupErrors.email && <p className="text-sm text-red-500">{signupErrors.email}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input 
                        id="signup-password" 
                        type={showPassword ? "text" : "password"} 
                        placeholder="••••••••" 
                        className={`pl-9 pr-9 ${signupErrors.password ? 'border-red-500' : ''}`}
                        value={signupPassword} 
                        onChange={e => {
                          setSignupPassword(e.target.value);
                          if (signupErrors.password) setSignupErrors({...signupErrors, password: undefined});
                        }} 
                        required 
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {signupErrors.password && (
                      <div className="text-sm text-red-500">
                        {signupErrors.password.map((error, index) => (
                          <p key={index}>• {error}</p>
                        ))}
                      </div>
                    )}
                    {signupPassword && !signupErrors.password && (
                      <div className="text-sm">
                        Password strength: <span className={getPasswordStrengthColor(getPasswordStrength(signupPassword).strength)}>
                          {getPasswordStrength(signupPassword).strength}
                        </span>
                      </div>
                    )}
                  </div>
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? "Creating account..." : "Create Account"} <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </form>
              </TabsContent>
            </CardContent>
          </Tabs>
        </Card>

        <p className="text-center text-sm text-muted-foreground mt-6">
          <Link to="/" className="hover:text-primary transition-colors">← Back to home</Link>
        </p>
      </div>
    </div>
  );
};

export default Auth;
