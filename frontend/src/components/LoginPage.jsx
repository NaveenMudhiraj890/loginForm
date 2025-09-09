import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import './LoginPage.css'
import './LoginPage.responsive.css'
import { initBlackBgAnimation, destroyBlackBgAnimation } from '../utils/blackBgAnimation'

const LoginPage = () => {
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [isLoading, setIsLoading] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const navigate = useNavigate()
  const emailRef = useRef(null)
  const passwordRef = useRef(null)

  useEffect(() => { 
    emailRef.current?.focus()
    const cleanup = initBlackBgAnimation({ container: document.body })
    return () => { cleanup && cleanup(); destroyBlackBgAnimation() }
  }, [])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }))
    if (loginError) setLoginError('')
  }

  const validateForm = () => {
    const next = {}
    if (!formData.email) next.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(formData.email)) next.email = 'Enter a valid email'
    if (!formData.password) next.password = 'Password is required'
    else if (formData.password.length < 6) next.password = 'At least 6 characters'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return
    setIsLoading(true)
    setLoginError('')
    try {
      const email = formData.email.trim()
      const password = formData.password
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data?.message || 'Invalid credentials')
      }
      localStorage.setItem('auth_token', data.token)
      localStorage.setItem('auth_user', JSON.stringify(data.user))
      setFormData({ email: '', password: '' })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setLoginError(err.message || 'Unable to sign in. Try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSocialLogin = async (provider) => {
    try {
      await new Promise(r => setTimeout(r, 1000))
      alert(`Signed in successfully with ${provider}`)
    } catch {
      setLoginError(`Unable to sign in with ${provider}. Try again.`)
    }
  }

  return (
    <>
      {/* Add missing CSS styles */}
      <style>{`
        .login-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #000000;
          position: relative;
          overflow: hidden;
        }
        
        .sky-arcs {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: radial-gradient(circle at 30% 20%, rgba(255,255,255,0.1) 0%, transparent 50%),
                      radial-gradient(circle at 70% 80%, rgba(255,255,255,0.05) 0%, transparent 50%);
        }
        
        .login-container {
          max-width: 400px;
          width: 100%;
          padding: 0 20px;
          position: relative;
          z-index: 1;
        }
        
        .glass-card {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          border-radius: 16px;
          padding: 40px;
          box-shadow: 0 8px 32px rgba(0,0,0,0.1);
          border: 1px solid rgba(255,255,255,0.2);
        }
        
        .card-top-icon {
          text-align: center;
          margin-bottom: 20px;
        }
        
        .card-top-icon i {
          font-size: 32px;
          color: #667eea;
        }
        
        .login-header {
          text-align: center;
          margin-bottom: 30px;
        }
        
        .login-title {
          font-size: 24px;
          font-weight: 600;
          color: #333;
          margin-bottom: 8px;
        }
        
        .login-subtitle {
          color: #666;
          font-size: 14px;
          line-height: 1.4;
        }
        
        .error-alert {
          background: #fee;
          border: 1px solid #fcc;
          color: #c33;
          padding: 12px;
          border-radius: 8px;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        
        .form-group {
          margin-bottom: 20px;
        }
        
        .input-with-icon {
          position: relative;
          display: flex;
          align-items: center;
        }
        
        .input-with-icon i {
          position: absolute;
          left: 12px;
          color: #999;
          z-index: 2;
          font-size: 16px;
        }
        
        .form-input {
          padding: 12px 16px 12px 40px;
          border: 1px solid #ddd;
          border-radius: 8px;
          font-size: 14px;
          width: 100%;
          transition: border-color 0.2s;
          background: white;
        }
        
        .form-input:focus {
          outline: none;
          border-color: #667eea;
          box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.1);
        }
        
        .form-input.is-invalid {
          border-color: #dc3545;
          background-color: #fff5f5;
        }
        
        .invalid-feedback {
          color: #dc3545;
          font-size: 12px;
          margin-top: 4px;
          display: block;
        }
        
        .password-visibility {
          position: absolute;
          right: 12px;
          background: none;
          border: none;
          color: #999;
          cursor: pointer;
          padding: 4px;
          z-index: 2;
        }
        
        .right-link {
          text-align: right;
          margin-top: 8px;
        }
        
        .link-like {
          background: none;
          border: none;
          color: #667eea;
          font-size: 14px;
          cursor: pointer;
          text-decoration: underline;
        }
        
        .primary-cta {
          width: 100%;
          padding: 12px;
          background: #ffb74d;
          border: none;
          border-radius: 8px;
          color: white;
          font-size: 16px;
          font-weight: 500;
          cursor: pointer;
          transition: background-color 0.2s;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        
        .primary-cta:hover:not(:disabled) {
          background: #ffad33;
        }
        
        .primary-cta:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
        
        .spinner-border {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top: 2px solid white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        .divider {
          display: flex;
          align-items: center;
          margin: 20px 0;
          color: #999;
          font-size: 14px;
        }
        
        .dots {
          flex: 1;
          height: 1px;
          background: #ddd;
        }
        
        .divider-text {
          padding: 0 16px;
        }
        
        .social-row {
          display: flex;
          gap: 12px;
          justify-content: center;
        }
        
        .social-btn {
          padding: 12px;
          border: 1px solid #ddd;
          border-radius: 8px;
          background: white;
          cursor: pointer;
          font-size: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          min-width: 50px;
          transition: all 0.2s ease;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        
        .social-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(0,0,0,0.15);
        }
        
        .social-btn.google:hover {
          background: #f8f9ff;
        }
        
        .social-btn.facebook:hover {
          background: #f0f4ff;
        }
        
        .social-btn.apple:hover {
          background: #f5f5f5;
        }
      `}</style>

      <div className="login-page sky-bg">
        <div className="sky-arcs"></div>

        <div className="login-container">
          <div className="glass-card">
            <div className="card-top-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="#667eea">
                <path d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"/>
              </svg>
            </div>

            <div className="login-header">
              <h1 className="login-title">Sign in with email</h1>
              <p className="login-subtitle">CMR</p>
            </div>

            {loginError && (
              <div className="error-alert">
                <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                </svg>
                {loginError}
              </div>
            )}

            <div className="login-form">
              <div className="form-group">
                <div className="input-with-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{position: 'absolute', left: '12px', color: '#999'}}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                  </svg>
                  <input
                    ref={emailRef}
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Email"
                    className={`form-input ${errors.email ? 'is-invalid' : ''}`}
                    autoComplete="email"
                  />
                </div>
                {errors.email && (
                  <div className="invalid-feedback">
                    {errors.email}
                  </div>
                )}
              </div>

              <div className="form-group">
                <div className="input-with-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{position: 'absolute', left: '12px', color: '#999'}}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                  </svg>
                  <input
                    ref={passwordRef}
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="Password"
                    className={`form-input ${errors.password ? 'is-invalid' : ''}`}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="password-visibility"
                    onClick={() => setShowPassword(v => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L5.11 5.11m4.768 4.768l4.243 4.243m-4.243-4.243L19.89 19.89"/>
                      </svg>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                      </svg>
                    )}
                  </button>
                </div>
                <div className="right-link">
                  <button type="button" className="link-like">Forgot password?</button>
                </div>
                {errors.password && (
                  <div className="invalid-feedback">
                    {errors.password}
                  </div>
                )}
              </div>

              <button 
                type="submit" 
                className="primary-cta" 
                disabled={isLoading}
                onClick={handleSubmit}
              >
                {isLoading ? (
                  <>
                    <div className="spinner-border"></div>
                    Signing in...
                  </>
                ) : (
                  'Get Started'
                )}
              </button>
            </div>

            <div className="divider">
              <span className="dots"></span>
              <span className="divider-text">Or sign in with</span>
              <span className="dots"></span>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default LoginPage