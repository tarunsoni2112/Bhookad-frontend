import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const AuthCallback = () => {
  const { user, userProfile, loading, fetchUserProfile, createUserProfile } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading) {
      if (user) {
        if (userProfile?.profile_completed) {
          navigate('/bite', { replace: true });
        } else {
          navigate('/profile-setup', { replace: true });
        }
      } else {
        // If there's no user session, redirect to sign-in
        navigate('/signin', { replace: true });
      }
    }
  }, [user, userProfile, loading, navigate]);

  return (
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1>Completing Sign In... 🍛</h1>
            <p>Please wait while we set up your account</p>
          </div>
          <div className="loading-spinner">
            <div className="spinner"></div>
          </div>
        </div>
      </div>
    );
  }

export default AuthCallback;
