'use client';

import { useEffect, useRef, useState } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { MotionConfig } from 'motion/react';
import { Toaster } from 'sonner';
import { makeStore } from '../../store/store.js';
import { setCredentials, setAuthInitialized } from '../../store/slices/authSlice.js';
import { setTheme, setLanguage } from '../../store/slices/uiSlice.js';

function SessionAndThemeBootstrap({ children }) {
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.ui.theme);
  const language = useSelector((state) => state.ui.language);
  const didBoot = useRef(false);

  useEffect(() => {
    if (didBoot.current) return;
    didBoot.current = true;

    const savedTheme = window.localStorage.getItem('meridian_theme');
    if (savedTheme === 'dark' || savedTheme === 'light') {
      dispatch(setTheme(savedTheme));
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    } else if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      dispatch(setTheme('dark'));
      document.documentElement.classList.add('dark');
    }

    const savedLang = window.localStorage.getItem('jahid_blog_lang');
    if (savedLang === 'en' || savedLang === 'bn') {
      dispatch(setLanguage(savedLang));
      document.documentElement.lang = savedLang;
    } else {
      document.documentElement.lang = 'bn';
    }

    fetch('/api/auth/refresh', {
      method: 'POST',
      credentials: 'include',
      headers: { 'x-requested-with': 'MeridianClient' },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (payload?.data?.accessToken) {
          dispatch(setCredentials(payload.data));
        } else {
          dispatch(setAuthInitialized());
        }
      })
      .catch(() => {
        dispatch(setAuthInitialized());
      });
  }, [dispatch]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem('meridian_theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language === 'en' ? 'en' : 'bn';
    window.localStorage.setItem('jahid_blog_lang', language === 'en' ? 'en' : 'bn');
  }, [language]);

  return children;
}

export default function AppProviders({ children }) {
  const [store] = useState(() => makeStore());

  return (
    <Provider store={store}>
      <MotionConfig reducedMotion="user">
        <SessionAndThemeBootstrap>
          {children}
          <Toaster position="bottom-right" richColors closeButton />
        </SessionAndThemeBootstrap>
      </MotionConfig>
    </Provider>
  );
}
