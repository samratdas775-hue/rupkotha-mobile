import { useState } from "react";
import { Link, router } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { Button, Field, Heading, Screen, ErrorText } from "@/components/ui";
import { useAuth } from "@/lib/auth";

export default function RegisterScreen() {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    setBusy(true);
    setError("");
    try {
      await register(name.trim(), email.trim(), password);
      router.replace("/wizard");
    } catch (e: any) {
      setError(e.message || "Could not register");
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView style={{ backgroundColor: "#FDF9F3" }}>
      <Screen>
        <View style={{ height: 40 }} />
        <Heading kicker="Free forever" title="Start your রূপকথা" />
        {error ? <ErrorText message={error} /> : null}
        <Field label="Full name" value={name} onChange={setName} placeholder="Your name" />
        <Field label="Email address" value={email} onChange={setEmail} placeholder="you@example.com" />
        <Field label="Password" value={password} onChange={setPassword} secure />
        <Button title={busy ? "Creating account…" : "Register & build my profile"} onPress={submit} disabled={busy} />
        <Link href="/login" style={{ marginTop: 18, alignItems: "center" }}>
          <Text style={{ color: "#7B1E3C", fontWeight: "700" }}>Already a member? Log in</Text>
        </Link>
      </Screen>
    </ScrollView>
  );
}
