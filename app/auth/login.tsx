import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as WebBrowser from "expo-web-browser";

import { supabase } from "../../lib/superbase";
import { colors } from "../../constants/colors";

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const [connexionEnCours, setConnexionEnCours] = useState(false);

  async function seConnecterAvecGoogle() {
    try {
      setConnexionEnCours(true);

      const redirectTo =
        Platform.OS === "web"
          ? `${window.location.origin}/auth/google-auth`
          : "partagecourses://google-auth";

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          skipBrowserRedirect: true,
          queryParams: {
            prompt: "select_account",
          },
        },
      });

      if (error) {
        throw error;
      }

      if (!data.url) {
        throw new Error("Supabase n’a pas fourni l’URL de connexion Google.");
      }

      if (Platform.OS === "web") {
        window.location.assign(data.url);
        return;
      }

      const resultat = await WebBrowser.openAuthSessionAsync(
        data.url,
        redirectTo,
      );

      if (resultat.type === "success" && resultat.url) {
        const urlRetour = new URL(resultat.url);
        const descriptionErreur =
          urlRetour.searchParams.get("error_description");

        if (descriptionErreur) {
          throw new Error(descriptionErreur);
        }

        const code = urlRetour.searchParams.get("code");

        if (!code) {
          throw new Error(
            "Le retour de Google ne contient pas de code de connexion.",
          );
        }

        const { error: erreurSession } =
          await supabase.auth.exchangeCodeForSession(code);

        if (erreurSession) {
          throw erreurSession;
        }
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Une erreur inconnue est survenue.";

      Alert.alert("Connexion impossible", message);
    } finally {
      setConnexionEnCours(false);
    }
  }

  return (
    <View style={styles.screen}>
      <View style={styles.content}>
        <Text style={styles.title}>ShareDrive</Text>
        <Text style={styles.subtitle}>
          Connecte-toi pour retrouver la liste de courses partagée.
        </Text>

        <Pressable
          accessibilityRole="button"
          disabled={connexionEnCours}
          onPress={() => void seConnecterAvecGoogle()}
          style={({ pressed }) => [
            styles.googleButton,
            pressed && styles.buttonPressed,
            connexionEnCours && styles.buttonDisabled,
          ]}
        >
          {connexionEnCours ? (
            <ActivityIndicator color={colors.primaryText} />
          ) : (
            <Text style={styles.googleButtonText}>Continuer avec Google</Text>
          )}
        </Pressable>

        <Text style={styles.info}>
          Seuls les comptes autorisés peuvent accéder à l’application.
        </Text>
      </View>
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
  content: {
    width: "100%",
    maxWidth: 420,
    alignItems: "center",
  },
  title: {
    color: colors.text,
    fontSize: 36,
    fontWeight: "700",
    letterSpacing: -1,
  },
  subtitle: {
    maxWidth: 320,
    marginTop: 12,
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
  googleButton: {
    width: "100%",
    minHeight: 54,
    marginTop: 34,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: colors.primary,
  },
  buttonPressed: {
    opacity: 0.82,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  googleButtonText: {
    color: colors.primaryText,
    fontSize: 15,
    fontWeight: "600",
  },
  info: {
    marginTop: 18,
    color: colors.muted,
    fontSize: 12,
    textAlign: "center",
  },
});
