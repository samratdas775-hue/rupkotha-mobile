import { useState } from "react";
import { Link, router } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { Button, Field, Heading, Screen, ErrorText } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { colors } from "@/theme";

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("priyanka@example.com");
  const [password, setPassword] = useState("demo123");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    setBusy(true);
    setError("");
    try {
      await signIn(email.trim(), password);
      router.replace("/(tabs)/home");
    } catch (e: any) {
      setError(e.message || "Could not sign in");
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView style={{ backgroundColor: colors.cream }}>
      <Screen>
        <View style={{ height: 40 }} />
        <Heading kicker="Welcome back" title="Log in to Rupkotha" />
        {error ? <ErrorText message={error} /> : null}
        <Field label="Email address" value={email} onChange={setEmail} placeholder="you@example.com" />
        <Field label="Password" value={password} onChange={setPassword} secure />
        <Button title={busy ? "Logging in…" : "Log in"} onPress={submit} disabled={busy} />
        <Link href="/register" style={{ marginTop: 18, alignItems: "center" }}>
          <Text style={{ color: colors.maroon, fontWeight: "700" }}>New here? Create your free profile</Text>
        </Link>
        <View style={{ marginTop: 28, padding: 16, borderRadius: 16, backgroundColor: colors.parchment }}>
          <Text style={{ fontWeight: "700", color: colors.gold, fontSize: 12, letterSpacing: 1 }}>DEMO ACCOUNTS</Text>
          <Text style={{ marginTop: 8, fontSize: 13, color: colors.inkSoft }}>Bride: priyanka@example.com / demo123</Text>
          <Text style={{ fontSize: 13, color: colors.inkSoft }}>Groom: arjun@example.com / demo123</Text>
          <Text style={{ fontSize: 13, color: colors.inkSoft }}>Admin: admin@rupkotha.com / admin123</Text>
        </View>
      </Screen>
    </ScrollView>
  );
}
