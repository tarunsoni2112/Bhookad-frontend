import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const ProfileCompletionGuard = ({ children }) => {
  const { user, userProfile, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect to profile setup if the user is loaded and the profile is not complete.
    if (!loading && user && !userProfile?.profile_completed) {
      navigate('/profile-setup', { replace: true });
    }
  }, [user, loading, userProfile, navigate]);

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #FCA5A5, #FDE68A)',
        color: '#333'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '4px solid rgba(255, 107, 53, 0.3)',
            borderTop: '4px solid #FF6B35',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 20px'
          }}></div>
          <p style={{ fontSize: '1.1rem', fontWeight: '600' }}>
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  return children;
};

export default ProfileCompletionGuard;
