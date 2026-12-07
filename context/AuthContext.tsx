import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useState,
} from "react";
import { Session } from "@supabase/supabase-js";
import { supabase } from "../lib/superbase";

type AuthContextValue = {
  session: Session | null;
  chargementSession: boolean;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [chargementSession, setChargementSession] = useState(true);

  useEffect(() => {
    let estActif = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!estActif) return;

        if (error) {
          console.error("Erreur de récupération de session :", error.message);
        }

        setSession(data.session);
        setChargementSession(false);
      })
      .catch((error: unknown) => {
        if (!estActif) return;

        console.error("Erreur de récupération de session :", error);
        setChargementSession(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nouvelleSession) => {
      setSession(nouvelleSession);
      setChargementSession(false);
    });

    return () => {
      estActif = false;
      subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ session, chargementSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth doit être utilisé dans AuthProvider.");
  }

  return context;
}
