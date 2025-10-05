"use client";

import { useState } from 'react';
import { AuthForm } from '~/components/auth/AuthForm';
import { useAuth } from '~/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { APP_NAME } from '~/lib/constants';

export default function AuthPage() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const { user } = useAuth();
  const router = useRouter();

  // Redirect to home if already authenticated
  if (user) {
    router.push('/');
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gray-50">
      <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-center mb-8">{APP_NAME}</h1>
        
        <div className="mb-8">
          <div className="flex rounded-md">
            <button
              onClick={() => setMode('signin')}
              className={`flex-1 py-2 text-center ${
                mode === 'signin'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              } rounded-l-md transition-colors`}
            >
              Sign In
            </button>
            <button
              onClick={() => setMode('signup')}
              className={`flex-1 py-2 text-center ${
                mode === 'signup'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              } rounded-r-md transition-colors`}
            >
              Sign Up
            </button>
          </div>
        </div>

        <AuthForm mode={mode} />
      </div>
    </div>
  );
}