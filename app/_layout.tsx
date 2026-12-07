import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { AuthProvider, useAuth } from "../context/AuthContext";
import { CoursesProvider } from "../context/CoursesContext";
import { colors } from "../constants/colors";

function Navigation() {
  const { session, chargementSession } = useAuth();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (chargementSession) return;

    const routeAuth = segments[0] === "auth";

    if (!session && !routeAuth) {
      router.replace("/auth/login");
    } else if (session && routeAuth) {
      router.replace("/");
    }

    if (!session && !routeAuth) {
      router.replace("/auth/login");
    } else if (session && routeAuth) {
      router.replace("/");
    }
  }, [session, chargementSession, segments, router]);

  if (chargementSession) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const navigation = (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="auth/login" />
        <Stack.Screen name="auth/google-auth" />
        <Stack.Screen name="index" />
        <Stack.Screen name="course/add" options={{ presentation: "modal" }} />
      </Stack>
    </>
  );

  return session ? <CoursesProvider>{navigation}</CoursesProvider> : navigation;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <CoursesProvider>
        <Navigation />
      </CoursesProvider>
    </AuthProvider>
  );
}
