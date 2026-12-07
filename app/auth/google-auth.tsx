import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";

import { supabase } from "../../lib/superbase";
import { colors } from "../../constants/colors";

export default function GoogleAuthCallbackScreen() {
  const params = useLocalSearchParams<{
    code?: string;
    error?: string;
    error_description?: string;
  }>();

  const [messageErreur, setMessageErreur] = useState<string | null>(null);

  useEffect(() => {
    let estActif = true;

    async function terminerConnexion() {
      const url = new URL(window.location.href);
      const fragment = new URLSearchParams(url.hash.replace(/^#/, ""));

      const erreur =
        url.searchParams.get("error_description") ??
        fragment.get("error_description");

      if (erreur) {
        setMessageErreur(erreur);
        return;
      }

      const code = url.searchParams.get("code");

      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);

        if (!estActif) return;

        if (error) {
          setMessageErreur(error.message);
          return;
        }

        router.replace("/");
        return;
      }

      const accessToken = fragment.get("access_token");
      const refreshToken = fragment.get("refresh_token");

      if (accessToken && refreshToken) {
        const { error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });

        if (!estActif) return;

        if (error) {
          setMessageErreur(error.message);
          return;
        }

        router.replace("/");
        return;
      }

      console.error("[OAuth:callback] Aucun code ni paire de jetons", {
        chemin: url.pathname,
        parametres: [...url.searchParams.keys()],
        fragment: [...fragment.keys()],
      });

      setMessageErreur(
        "Le retour Google ne contient ni code de connexion ni jetons.",
      );
    }

    void terminerConnexion();

    return () => {
      estActif = false;
    };
  }, []);

  return (
    <View style={styles.screen}>
      {messageErreur ? (
        <Text style={styles.error}>{messageErreur}</Text>
      ) : (
        <>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.message}>Connexion en cours…</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  message: {
    marginTop: 14,
    color: colors.muted,
  },
  error: {
    color: "#B42318",
    textAlign: "center",
  },
});
