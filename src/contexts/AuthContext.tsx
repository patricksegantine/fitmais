import React, { createContext, useContext, useEffect, useState } from 'react';
import { getDemoDb } from '../lib/demoStore';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { Perfil } from '../types/database';

interface AuthContextValue {
  perfil: Perfil | null;
  loading: boolean;
  isDemo: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signInDemo: (perfilId: string) => void;
  signOut: () => Promise<void>;
  refreshPerfil: () => Promise<void>;
}

const DEMO_USER_KEY = 'fitmais_demo_user';
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(!isSupabaseConfigured);

  useEffect(() => {
    // Segurança: quando o Supabase está configurado, nunca permite bypass via localStorage
    if (!isSupabaseConfigured) {
      const demoId = localStorage.getItem(DEMO_USER_KEY);
      if (demoId) {
        const db = getDemoDb();
        const found = db.perfis.find((p) => p.id === demoId) ?? null;
        setPerfil(found);
      }
      setIsDemo(true);
      setLoading(false);
      return;
    }

    localStorage.removeItem(DEMO_USER_KEY);
    setIsDemo(false);

    let mounted = true;
    async function loadSession() {
      if (!supabase) return;
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        const { data } = await supabase
          .from('perfis')
          .select('*')
          .eq('id', session.user.id)
          .maybeSingle();
        if (mounted) setPerfil(data ?? null);
      }
      if (mounted) setLoading(false);
    }

    loadSession();

    const { data: listener } = supabase!.auth.onAuthStateChange(async (_event, session) => {
      if (!session?.user) {
        if (!localStorage.getItem(DEMO_USER_KEY)) setPerfil(null);
        return;
      }
      const { data } = await supabase!
        .from('perfis')
        .select('*')
        .eq('id', session.user.id)
        .maybeSingle();
      setPerfil(data ?? null);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function signIn(email: string, password: string) {
    if (!supabase) {
      throw new Error('Supabase não configurado neste ambiente. Utilize o Modo Demo abaixo.');
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    if (data.user) {
      const { data: p, error: pErr } = await supabase
        .from('perfis')
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle();
      if (pErr) throw pErr;
      if (!p) throw new Error('Perfil não encontrado para este usuário.');
      localStorage.removeItem(DEMO_USER_KEY);
      setIsDemo(false);
      setPerfil(p);
    }
  }

  function signInDemo(perfilId: string) {
    if (isSupabaseConfigured) return;
    const db = getDemoDb();
    const found = db.perfis.find((p) => p.id === perfilId);
    if (!found) return;
    localStorage.setItem(DEMO_USER_KEY, found.id);
    setIsDemo(true);
    setPerfil(found);
  }

  async function signOut() {
    localStorage.removeItem(DEMO_USER_KEY);
    if (supabase && !isDemo) {
      await supabase.auth.signOut();
    }
    setPerfil(null);
  }

  async function refreshPerfil() {
    if (!isSupabaseConfigured) {
      const demoId = localStorage.getItem(DEMO_USER_KEY);
      if (demoId) {
        const db = getDemoDb();
        setPerfil(db.perfis.find((p) => p.id === demoId) ?? null);
      }
      return;
    }
    if (!supabase) return;
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session?.user) {
      const { data } = await supabase
        .from('perfis')
        .select('*')
        .eq('id', session.user.id)
        .maybeSingle();
      setPerfil(data ?? null);
    }
  }

  return (
    <AuthContext.Provider
      value={{ perfil, loading, isDemo, signIn, signInDemo, signOut, refreshPerfil }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}
