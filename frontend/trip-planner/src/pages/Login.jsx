import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authAPI } from "../services/api";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Load Google OAuth script
  useEffect(() => {
    const loadGoogleScript = () => {
      // Check if already loaded
      if (window.google?.accounts?.id) {
        initializeGoogleSignIn();
        return;
      }
      
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      
      script.onload = () => {
        console.log('Google script loaded successfully');
        initializeGoogleSignIn();
      };
      
      script.onerror = () => {
        console.error('Failed to load Google script');
        setError('Failed to load Google Sign-In. Please refresh the page.');
      };
      
      document.head.appendChild(script);
    };

    const initializeGoogleSignIn = () => {
      const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
      console.log('Initializing Google Sign-In with client ID:', clientId);
      
      if (!clientId) {
        console.error('Google Client ID not found');
        return;
      }

      try {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: handleGoogleSignIn,
          auto_select: false,
        });
        
        const buttonDiv = document.getElementById('google-signin-button');
        if (buttonDiv) {
          window.google.accounts.id.renderButton(
            buttonDiv,
            { 
              theme: 'outline', 
              size: 'large',
              width: buttonDiv.offsetWidth || 400,
              text: 'signin_with',
              shape: 'rectangular',
            }
          );
          console.log('Google button rendered successfully');
        } else {
          console.error('Google button div not found');
        }
      } catch (error) {
        console.error('Error initializing Google Sign-In:', error);
      }
    };

    // Small delay to ensure DOM is ready
    setTimeout(loadGoogleScript, 100);
  }, []);

  const handleGoogleSignIn = async (response) => {
    try {
      setIsLoading(true);
      setError("");
      
      console.log("Google sign-in response:", response);
      
      const authResponse = await authAPI.googleAuth(response.credential);
      
      if (authResponse.data.success) {
        // Store token and user data
        localStorage.setItem("token", authResponse.data.token);
        localStorage.setItem("user", JSON.stringify(authResponse.data.user));
        
        console.log("Google login successful, redirecting to /trips");
        navigate("/trips");
      } else {
        setError(authResponse.data.message || "Google login failed");
      }
    } catch (err) {
      console.error("Google Login Error:", err);
      setError(err.response?.data?.message || "Google login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    
    try {
      console.log("Attempting login with:", { email, password });
      const response = await authAPI.login({
        email,
        password
      });

      console.log("Login response:", response);

      if (response.data.success) {
        // Store token and user data
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));
        
        console.log("Login successful, redirecting to /trips");
        // Redirect to My Trips page
        navigate("/trips");
      } else {
        console.log("Login failed:", response.data.message);
        setError(response.data.message || "Login failed");
      }
    } catch (err) {
      console.error("Login Error:", err);
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("Login failed. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-slate-900">
      {/* Video Background */}
      <div className="fixed inset-0 w-full h-full z-0">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute w-full h-full object-cover"
          poster="/videos/login-poster.jpg"
        >
          <source src="/videos/login-bg.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
        <div className="absolute inset-0 bg-black/60"></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex items-center justify-center min-h-screen px-6">
        <div className="w-full max-w-md">
          {/* Header Section */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent mb-3">
              Welcome Back
            </h1>
            <p className="text-slate-300">Sign in to continue your journey</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-center">
              {error}
            </div>
          )}

          {/* Login Form */}
          <div className="bg-slate-800 rounded-2xl p-6 shadow-md transition-all duration-300 border border-slate-600 hover:-translate-y-1">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                    </svg>
                  </div>
        <input 
          type="email" 
                    placeholder="Enter your email" 
          value={email} 
          onChange={(e) => setEmail(e.target.value)} 
                    className="w-full pl-10 pr-4 py-3 bg-slate-700 border border-slate-500 text-white px-4 py-3 rounded-lg text-base transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
        <input 
          type="password" 
                    placeholder="Enter your password" 
          value={password} 
          onChange={(e) => setPassword(e.target.value)} 
                    className="w-full pl-10 pr-4 py-3 bg-slate-700 border border-slate-500 text-white px-4 py-3 rounded-lg text-base transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center">
                  <input type="checkbox" className="h-4 w-4 text-blue-500 focus:ring-blue-500 border-slate-500 rounded bg-slate-700" />
                  <span className="ml-2 text-sm text-slate-300">Remember me</span>
                </label>
                <a href="#" className="text-sm text-blue-500 hover:text-blue-400 transition-colors">
                  Forgot password?
                </a>
              </div>

        <button 
          type="submit" 
                disabled={isLoading}
                className="w-full inline-flex items-center justify-center px-6 py-3 text-sm font-semibold border-none rounded-lg cursor-pointer transition-all duration-300 gap-2 bg-blue-500 text-white shadow-md hover:bg-blue-600 hover:-translate-y-0.5 hover:shadow-lg py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span className="ml-2">Signing in...</span>
                  </div>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                    </svg>
                    Sign In
                  </>
                )}
        </button>
            </form>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-600"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-slate-800 text-slate-400">Or continue with</span>
              </div>
            </div>

            {/* Google Sign In Button */}
            <div id="google-signin-button" className="w-full flex justify-center"></div>

            <div className="mt-6 text-center">
              <p className="text-sm text-slate-300">
                Don't have an account?{" "}
                <Link to="/register" className="font-medium text-blue-500 hover:text-blue-400 transition-colors">
                  Create one here
          </Link>
        </p>
            </div>
          </div>

          {/* Additional Info */}
          <div className="mt-8 text-center">
            <p className="text-sm text-slate-400">
              By signing in, you agree to our{" "}
              <a href="#" className="text-blue-500 hover:underline">Terms of Service</a>{" "}
              and{" "}
              <a href="#" className="text-blue-500 hover:underline">Privacy Policy</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
