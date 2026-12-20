import { useState } from "react";
import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { api } from "@/lib/api";
import { colors, shadow } from "@/theme";
import { Avatar, Chip } from "./ui";

export type Profile = {
  id: string;
  name: string;
  gender: string;
  dob: string;
  height?: number | null;
  city?: string;
  community?: string;
  occupation?: string;
  company?: string;
  education?: string;
  religion?: string;
  maritalStatus?: string;
  about?: string;
  avatarHue?: number;
  photo?: string | null;
  premium?: boolean;
};

function ageFromDob(dob?: string) {
  if (!dob) return null;
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  let a = now.getFullYear() - d.getFullYear();
  if (now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate())) a--;
  return a;
}

function cmToFeet(cm?: number | null) {
  if (!cm) return "—";
  const inches = Math.round(cm / 2.54);
  return `${Math.floor(inches / 12)}' ${inches % 12}"`;
}

export default function ProfileCard({ profile, onChanged }: { profile: Profile; onChanged?: () => void }) {
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function shortlist() {
    if (busy) return;
    setBusy(true);
    try {
      await api("/api/shortlist", {
        method: saved ? "DELETE" : "POST",
        body: JSON.stringify({ targetId: profile.id }),
      } as any);
      setSaved(!saved);
      onChanged?.();
    } catch {} finally {
      setBusy(false);
    }
  }

  async function interest() {
    if (busy) return;
    setBusy(true);
    try {
      await api("/api/interests", {
        method: "POST",
        body: JSON.stringify({ targetId: profile.id, message: "I'd love to know you better." }),
      } as any);
      setMessage("Interest sent ✓");
      onChanged?.();
    } catch (e: any) {
      setMessage(e.message || "Could not send interest");
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.card}>
      <View style={styles.cover}>
        {profile.premium && <View style={styles.premium}><Text style={styles.premiumText}>★ PREMIUM</Text></View>}
      </View>
      <View style={styles.body}>
        <View style={styles.avatarWrap}>
          <Avatar name={profile.name} photo={profile.photo} hue={profile.avatarHue} size={64} />
        </View>
        <Link href={`/profile/${profile.id}` as any} style={styles.nameLink}>
          <Text style={styles.name}>{profile.name}</Text>
        </Link>
        <Text style={styles.meta}>
          {profile.gender === "female" ? "♀" : "♂"} {ageFromDob(profile.dob) ?? "—"} yrs · {cmToFeet(profile.height)} · {profile.community}
        </Text>
        <Text style={styles.job}>{profile.occupation}{profile.company ? ` · ${profile.company}` : ""}</Text>
        <View style={styles.chips}>
          <Chip>{profile.city}</Chip>
          <Chip>{profile.religion}</Chip>
          <Chip>{profile.maritalStatus}</Chip>
          <Chip>{profile.education}</Chip>
        </View>
        <Text style={styles.about} numberOfLines={2}>
          {profile.about || "This member hasn't written an introduction yet."}
        </Text>
        {message && <Text style={styles.message}>{message}</Text>}
        <View style={styles.actions}>
          <Link href={`/profile/${profile.id}` as any} style={[styles.action, styles.outline]}>
            <Text style={styles.outlineText}>View</Text>
          </Link>
          <Pressable onPress={shortlist} disabled={busy} style={[styles.action, styles.icon, saved && styles.saved]}>
            <Text style={{ color: saved ? "#fff" : colors.maroon }}>{saved ? "♥" : "♡"}</Text>
          </Pressable>
          <Pressable onPress={interest} disabled={busy} style={[styles.action, styles.primary]}>
            <Text style={styles.primaryText}>Send Interest</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: "#fff", borderRadius: 18, overflow: "hidden", marginBottom: 16, ...shadow.card },
  cover: { height: 44, backgroundColor: colors.maroonDark },
  premium: { position: "absolute", top: 10, right: 12, backgroundColor: colors.gold, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  premiumText: { fontSize: 9, fontWeight: "800", color: colors.ink },
  body: { padding: 16, paddingTop: 0 },
  avatarWrap: { marginTop: -32, marginBottom: 8, alignSelf: "flex-start" },
  nameLink: {},
  name: { fontSize: 20, fontWeight: "700", color: colors.ink },
  meta: { fontSize: 13, color: colors.inkSoft, marginTop: 3 },
  job: { fontSize: 13, fontWeight: "600", color: colors.maroon, marginTop: 4 },
  chips: { flexDirection: "row", flexWrap: "wrap", marginTop: 10 },
  about: { fontSize: 13, color: colors.inkSoft, marginTop: 10, lineHeight: 19 },
  message: { color: colors.sage, fontWeight: "700", fontSize: 12, marginTop: 8 },
  actions: { flexDirection: "row", gap: 8, marginTop: 14, borderTopWidth: 1, borderTopColor: "rgba(43,23,32,0.08)", paddingTop: 12 },
  action: { borderRadius: 999, alignItems: "center", justifyContent: "center", minHeight: 38 },
  outline: { flex: 1, borderWidth: 1.5, borderColor: colors.maroon },
  outlineText: { color: colors.maroon, fontWeight: "700", fontSize: 13 },
  icon: { width: 44, borderWidth: 1.5, borderColor: "rgba(43,23,32,0.12)" },
  saved: { backgroundColor: colors.maroon },
  primary: { flex: 1.4, backgroundColor: colors.sage },
  primaryText: { color: "#fff", fontWeight: "700", fontSize: 13 },
});
