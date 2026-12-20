import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { router } from "expo-router";
import { useAuth } from "@/lib/auth";
import { colors } from "@/theme";

export default function Index() {
  const { ready, user } = useAuth();
  useEffect(() => {
    if (!ready) return;
    router.replace(user ? "/(tabs)/matches" : "/login");
  }, [ready, user]);

  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.maroon }}>
      <ActivityIndicator color={colors.goldLight} size="large" />
    </View>
  );
}
