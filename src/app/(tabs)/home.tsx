import { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Avatar, Button, Screen } from "@/components/ui";
import { API_URL, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { colors, shadow } from "@/theme";

type Stats = { received: number; sent: number; matches: number };
type ShortItem = { id: string; name: string; photo?: string | null; avatarHue?: number };

function ageFromDob(dob?: string): number | null {
  if (!dob) return null;
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  let a = now.getFullYear() - d.getFullYear();
  if (now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate())) a--;
  return a;
}

function cmToFeet(cm?: number | null): string {
  if (!cm) return "—";
  const inches = Math.round(cm / 2.54);
  return `${Math.floor(inches / 12)}' ${inches % 12}"`;
}

function completeness(p: any) {
  const checks = [
    !!p?.photo || (Array.isArray(p?.photos) && p.photos.length > 0),
    !!p?.about,
    !!p?.expectations,
    !!p?.height,
    !!p?.religion,
    !!p?.community,
    !!p?.motherTongue,
    !!p?.city,
    !!p?.state,
    !!p?.education || !!p?.educationDetail,
    !!p?.occupation,
    !!p?.diet,
    !!p?.familyType,
    !!p?.maritalStatus,
  ];
  const filled = checks.filter(Boolean).length;
  return { filled, total: checks.length, percent: Math.round((filled / checks.length) * 100) };
}

function detailRows(p: any): [string, string][] {
  const age = ageFromDob(p?.dob);
  const rows: [string, string][] = [
    ["Age", age ? `${age} yrs` : ""],
    ["Height", p?.height ? cmToFeet(p.height) : ""],
    ["Religion", p?.religion],
    ["Community", p?.community],
    ["Mother tongue", p?.motherTongue],
    ["City", p?.city],
    ["State", p?.state],
    ["Education", p?.educationDetail || p?.education],
    ["Occupation", p?.occupation],
    ["Company", p?.company],
    ["Income", p?.income],
    ["Diet", p?.diet],
    ["Marital status", p?.maritalStatus],
    ["Family type", p?.familyType],
    ["Family values", p?.familyValues],
    ["Family status", p?.familyStatus],
    ["Rashi", p?.rashi],
    ["Nakshatra", p?.nakshatra],
  ];
  return rows.filter(([, v]) => !!v);
}

function Stat({ value, label, onPress }: { value: number | string; label: string; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={[s.stat, shadow.card]}>
      <Text style={s.statValue}>{value}</Text>
      <Text style={s.statLabel}>{label}</Text>
    </Pressable>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={[s.card, shadow.card]}>
      <Text style={s.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

export default function HomeScreen() {
  const { user, profile, signOut } = useAuth();
  const [stats, setStats] = useState<Stats>({ received: 0, sent: 0, matches: 0 });
  const [shortlist, setShortlist] = useState<ShortItem[]>([]);

  const load = useCallback(async () => {
    try {
      const [rec, sent, sl] = await Promise.all([
        api<{ items: any[] }>("/api/interests?box=received"),
        api<{ items: any[] }>("/api/interests?box=sent"),
        api<{ items: any[] }>("/api/shortlist"),
      ]);
      const sentItems = sent.items ?? [];
      setStats({
        received: rec.items?.length ?? 0,
        sent: sentItems.length,
        matches: sentItems.filter((i) => i.status === "accepted").length,
      });
      setShortlist((sl.items ?? []).slice(0, 12));
    } catch {
      // Signed out or offline — the profile card below still renders.
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  if (!profile) {
    return (
      <ScrollView style={{ backgroundColor: colors.cream }}>
        <Screen>
          <View style={[s.card, shadow.card, { alignItems: "center", paddingVertical: 40 }]}>
            <Text style={{ fontSize: 40 }}>🪷</Text>
            <Text style={s.emptyTitle}>Welcome{user?.name ? `, ${user.name}` : ""}</Text>
            <Text style={s.emptyBody}>
              Your account is ready. Build the profile that will introduce you to your matches.
            </Text>
            <Button title="Create your profile" onPress={() => router.push("/wizard")} style={{ marginTop: 18, alignSelf: "stretch" }} />
          </View>
          <Button title="Sign out" variant="outline" onPress={async () => { await signOut(); router.replace("/login"); }} style={{ marginTop: 16 }} />
        </Screen>
      </ScrollView>
    );
  }

  const age = ageFromDob(profile.dob);
  const { percent, filled, total } = completeness(profile);
  const status = profile.status;
  const statusLabel =
    status === "approved" ? (profile.verified ? "✓ Verified member" : "Approved") :
    status === "pending" ? "Pending approval" : "Draft profile";
  const statusStyle =
    status === "approved" ? { bg: colors.sageLight, fg: colors.sage } :
    status === "pending" ? { bg: colors.goldLight, fg: colors.ink } :
    { bg: "rgba(255,255,255,0.22)", fg: "#fff" };

  const photos: string[] = Array.isArray(profile.photos) && profile.photos.length
    ? profile.photos
    : profile.photo
      ? [profile.photo]
      : [];
  const rows = detailRows(profile);

  return (
    <ScrollView style={{ backgroundColor: colors.cream }} contentContainerStyle={{ paddingBottom: 34 }}>
      {/* ── Identity header ─────────────────────────────────────────── */}
      <View style={s.header}>
        <View style={s.identity}>
          <Avatar name={profile.name || user?.name || "Member"} photo={profile.photo} hue={profile.avatarHue} size={72} />
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
              <Text style={s.name}>{profile.name || user?.name || user?.email?.split("@")[0]}</Text>
              {profile.premium ? (
                <View style={[s.pill, { backgroundColor: colors.gold }]}>
                  <Text style={[s.pillText, { color: colors.ink }]}>★ PREMIUM</Text>
                </View>
              ) : null}
            </View>
            <Text style={s.meta}>
              {profile.gender === "female" ? "♀" : "♂"} {age ? `${age} yrs` : "—"} · {cmToFeet(profile.height)} · {profile.city || "—"}
            </Text>
            <View style={[s.pill, { backgroundColor: statusStyle.bg, alignSelf: "flex-start", marginTop: 8 }]}>
              <Text style={[s.pillText, { color: statusStyle.fg }]}>{statusLabel}</Text>
            </View>
          </View>
        </View>

        <View style={{ flexDirection: "row", gap: 10, marginTop: 18 }}>
          <Button title="Edit profile" variant="gold" onPress={() => router.push("/wizard")} style={{ flex: 1 }} />
          <Button title="Membership" variant="light" onPress={() => router.push("/(tabs)/membership")} style={{ flex: 1 }} />
        </View>
      </View>

      <Screen>
        {/* ── Completeness ──────────────────────────────────────────── */}
        <View style={[s.card, shadow.card]}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}>
            <Text style={s.sectionTitle}>Profile completeness</Text>
            <Text style={s.percent}>{percent}%</Text>
          </View>
          <View style={s.track}>
            <View style={[s.fill, { width: `${percent}%` }]} />
          </View>
          <Text style={s.hint}>
            {filled} of {total} sections complete.
            {percent < 100 ? " Profiles with photos and a written introduction get far more responses." : " Your profile is fully complete — great job!"}
          </Text>
        </View>

        {/* ── Activity ──────────────────────────────────────────────── */}
        <Text style={s.blockTitle}>Your activity</Text>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Stat value={stats.received} label="Interests in" onPress={() => router.push("/(tabs)/inbox")} />
          <Stat value={stats.sent} label="Interests sent" onPress={() => router.push("/(tabs)/inbox")} />
          <Stat value={stats.matches} label="Matches" onPress={() => router.push("/(tabs)/matches")} />
        </View>

        {/* ── Photos ────────────────────────────────────────────────── */}
        {photos.length > 0 && (
          <View style={[s.card, shadow.card, { marginTop: 16 }]}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}>
              <Text style={s.sectionTitle}>My photos</Text>
              <Text style={s.hint}>{photos.length} of 5</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingTop: 4 }}>
              {photos.map((file, i) => (
                <Image key={`${file}-${i}`} source={{ uri: `${API_URL}/api/media/${file}` }} style={s.photo} />
              ))}
            </ScrollView>
          </View>
        )}

        {/* ── Details ───────────────────────────────────────────────── */}
        <View style={[s.card, shadow.card, { marginTop: 16 }]}>
          <Text style={s.sectionTitle}>My details</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {rows.map(([label, value]) => (
              <View key={label} style={s.cell}>
                <Text style={s.cellLabel}>{label}</Text>
                <Text style={s.cellValue} numberOfLines={2}>{value}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── Introduction ──────────────────────────────────────────── */}
        {profile.about ? (
          <Section title="About me">
            <Text style={s.body}>{profile.about}</Text>
          </Section>
        ) : null}

        {profile.expectations ? (
          <View style={[s.card, shadow.card, { marginTop: 16 }]}>
            <Text style={s.sectionTitle}>{"What I'm looking for"}</Text>
            <Text style={s.body}>{profile.expectations}</Text>
          </View>
        ) : null}

        {/* ── Shortlist ─────────────────────────────────────────────── */}
        <View style={[s.card, shadow.card, { marginTop: 16 }]}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}>
            <Text style={s.sectionTitle}>Shortlisted</Text>
            <Text style={s.hint}>{shortlist.length}</Text>
          </View>
          {shortlist.length === 0 ? (
            <Text style={s.hint}>Tap ♡ on any profile to save it here.</Text>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingTop: 6 }}>
              {shortlist.map((p) => (
                <Pressable key={p.id} onPress={() => router.push(`/profile/${p.id}` as any)} style={{ alignItems: "center", width: 66 }}>
                  <Avatar name={p.name} photo={p.photo} hue={p.avatarHue} size={56} />
                  <Text style={s.shortName} numberOfLines={1}>{p.name.split(" ")[0]}</Text>
                </Pressable>
              ))}
            </ScrollView>
          )}
        </View>

        <Button
          title="Sign out"
          variant="outline"
          onPress={async () => { await signOut(); router.replace("/login"); }}
          style={{ marginTop: 22 }}
        />
      </Screen>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  header: {
    backgroundColor: colors.maroonDark,
    paddingHorizontal: 18,
    paddingTop: 72,
    paddingBottom: 20,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  identity: { flexDirection: "row", alignItems: "center", gap: 14 },
  name: { color: "#fff", fontFamily: "Georgia", fontSize: 24, fontWeight: "700" },
  meta: { color: "rgba(255,255,255,0.78)", fontSize: 13, marginTop: 5 },
  pill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  pillText: { fontSize: 10, fontWeight: "800", letterSpacing: 0.6 },
  card: { backgroundColor: "#fff", borderRadius: 18, padding: 16, marginTop: 16 },
  sectionTitle: { fontFamily: "Georgia", fontSize: 16, fontWeight: "700", color: colors.ink, marginBottom: 10 },
  blockTitle: { fontSize: 12, fontWeight: "800", letterSpacing: 1.4, textTransform: "uppercase", color: colors.maroon, marginTop: 20, marginBottom: 10 },
  percent: { fontFamily: "Georgia", fontSize: 18, fontWeight: "700", color: colors.gold },
  track: { height: 8, borderRadius: 999, backgroundColor: colors.parchment, overflow: "hidden" },
  fill: { height: 8, borderRadius: 999, backgroundColor: colors.sage },
  hint: { fontSize: 12, color: colors.inkSoft, marginTop: 8, lineHeight: 17 },
  stat: { flex: 1, backgroundColor: "#fff", borderRadius: 16, paddingVertical: 14, alignItems: "center" },
  statValue: { fontFamily: "Georgia", fontSize: 20, fontWeight: "700", color: colors.maroon },
  statLabel: { fontSize: 10, color: colors.inkSoft, marginTop: 3, textAlign: "center" },
  photo: { width: 96, height: 120, borderRadius: 12, backgroundColor: colors.parchment },
  cell: { width: "50%", paddingVertical: 7, paddingRight: 10 },
  cellLabel: { fontSize: 11, color: colors.inkSoft, letterSpacing: 0.4 },
  cellValue: { fontSize: 14, fontWeight: "600", color: colors.ink, marginTop: 2 },
  body: { fontSize: 14, lineHeight: 22, color: colors.inkSoft },
  shortName: { fontSize: 11, color: colors.inkSoft, marginTop: 5 },
  emptyTitle: { fontFamily: "Georgia", fontSize: 20, fontWeight: "700", color: colors.ink, marginTop: 10 },
  emptyBody: { fontSize: 14, color: colors.inkSoft, textAlign: "center", marginTop: 8, lineHeight: 20, paddingHorizontal: 10 },
});
