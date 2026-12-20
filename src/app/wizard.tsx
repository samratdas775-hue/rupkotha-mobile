import { useState } from "react";
import { router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Button, ErrorText, Field, Heading, Screen } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { colors } from "@/theme";

export default function WizardScreen() {
  const { profile, refresh } = useAuth();
  const [form, setForm] = useState<Record<string, string>>({
    name: profile?.name ?? "",
    gender: "female",
    dob: "1997-04-18",
    height: "160",
    city: "Kolkata",
    community: "Brahmin (Bengali)",
    religion: "Hindu",
    education: "Graduate",
    occupation: "Software Engineer",
    about: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const set = (key: string) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  async function save() {
    setBusy(true);
    setError("");
    try {
      const data = await api<{ profile: { id: string; status: string } }>("/api/profiles", {
        method: "POST",
        body: JSON.stringify({ ...form, height: Number(form.height) || null }),
      } as any);
      setSaved(`Profile ${data.profile.id} saved · status: ${data.profile.status}`);
      await refresh();
    } catch (e: any) {
      setError(e.message || "Could not save profile");
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView style={{ backgroundColor: colors.cream }}>
      <Screen>
        <Heading kicker={profile ? "Edit your profile" : "Step 1 of 1"} title="Build your রূপকথা" />
        {error ? <ErrorText message={error} /> : null}
        {saved ? <Text style={{ color: colors.sage, fontWeight: "700", marginBottom: 12 }}>{saved}</Text> : null}
        <Text style={{ color: colors.inkSoft, fontSize: 13, marginBottom: 8 }}>I am a</Text>
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 16 }}>
          {[["female", "Bride"], ["male", "Groom"]].map(([v, label]) => (
            <Pressable key={v} onPress={() => set("gender")(v)} style={{ flex: 1, padding: 12, borderRadius: 999, alignItems: "center", backgroundColor: form.gender === v ? (v === "male" ? colors.blue : colors.maroon) : colors.parchment }}>
              <Text style={{ color: form.gender === v ? "#fff" : colors.inkSoft, fontWeight: "700" }}>{label}</Text>
            </Pressable>
          ))}
        </View>
        <Field label="Full name *" value={form.name} onChange={set("name")} />
        <Field label="Date of birth (YYYY-MM-DD) *" value={form.dob} onChange={set("dob")} />
        <Field label="Height (cm)" value={form.height} onChange={set("height")} />
        <Field label="City" value={form.city} onChange={set("city")} />
        <Field label="Community" value={form.community} onChange={set("community")} />
        <Field label="Religion" value={form.religion} onChange={set("religion")} />
        <Field label="Education" value={form.education} onChange={set("education")} />
        <Field label="Occupation" value={form.occupation} onChange={set("occupation")} />
        <Field label="About you" value={form.about} onChange={set("about")} multiline placeholder="Tell us about yourself…" />
        <Button title={busy ? "Saving…" : "Save profile"} onPress={save} disabled={busy} />
        <Button title="Back to home" variant="outline" onPress={() => router.replace("/(tabs)/home")} style={{ marginTop: 12 }} />
        <Text style={{ color: colors.inkSoft, fontSize: 12, textAlign: "center", marginTop: 16 }}>
          New profiles are reviewed by our team before going live.
        </Text>
      </Screen>
    </ScrollView>
  );
}
