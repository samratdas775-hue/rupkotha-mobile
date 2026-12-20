import { Link, router } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { Avatar, Button, Heading, Screen, Chip } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { colors, shadow } from "@/theme";

export default function HomeScreen() {
  const { user, profile, signOut } = useAuth();

  return (
    <ScrollView style={{ backgroundColor: colors.cream }}>
      <View style={{ backgroundColor: colors.maroonDark, padding: 22, paddingTop: 46 }}>
        <Text style={{ color: colors.goldLight, fontSize: 11, fontWeight: "700", letterSpacing: 2 }}>
          TRUSTED BENGALI MATRIMONY
        </Text>
        <Text style={{ color: "#fff", fontFamily: "Georgia", fontSize: 28, fontWeight: "700", marginTop: 8 }}>
          Where every love story begins as a রূপকথা
        </Text>
        <Text style={{ color: "rgba(255,255,255,0.75)", fontSize: 14, marginTop: 10, lineHeight: 21 }}>
          Verified Bengali & South Asian profiles, real compatibility, and privacy you control.
        </Text>
      </View>

      <Screen>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginTop: 18 }}>
          <Avatar name={profile?.name || user?.name || "Member"} photo={profile?.photo} size={54} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 18, fontWeight: "700", color: colors.ink }}>
              {profile?.name || user?.name || user?.email?.split("@")[0]}
            </Text>
            <Text style={{ color: colors.inkSoft, fontSize: 13 }}>
              {profile?.status === "approved" ? "Verified member" : profile?.status === "pending" ? "Awaiting approval" : "Complete your profile"}
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: "row", gap: 10, marginTop: 18 }}>
          {[
            ["12,500+", "Profiles"],
            ["8,400+", "Matches"],
            ["96%", "Approved"],
          ].map(([value, label]) => (
            <View key={label} style={{ flex: 1, backgroundColor: "#fff", borderRadius: 14, padding: 12, alignItems: "center", ...shadow.card }}>
              <Text style={{ fontFamily: "Georgia", fontSize: 18, fontWeight: "700", color: colors.gold }}>{value}</Text>
              <Text style={{ fontSize: 10, color: colors.inkSoft }}>{label}</Text>
            </View>
          ))}
        </View>

        <Heading kicker="Explore" title="Find your someone" />
        <Link href="/(tabs)/matches" style={{ backgroundColor: colors.maroon, borderRadius: 16, padding: 18, marginBottom: 10 }}>
          <Text style={{ color: "#fff", fontSize: 16, fontWeight: "700" }}>✨ See your matches →</Text>
        </Link>
        <Link href="/(tabs)/browse" style={{ backgroundColor: colors.parchment, borderRadius: 16, padding: 18, marginBottom: 10 }}>
          <Text style={{ color: colors.ink, fontSize: 16, fontWeight: "700" }}>🔍 Browse all profiles →</Text>
        </Link>
        <Link href="/wizard" style={{ backgroundColor: colors.parchment, borderRadius: 16, padding: 18 }}>
          <Text style={{ color: colors.ink, fontSize: 16, fontWeight: "700" }}>📝 Edit your profile →</Text>
        </Link>

        <View style={{ marginTop: 24, flexDirection: "row", flexWrap: "wrap" }}>
          <Chip>Human-verified</Chip>
          <Chip>Privacy first</Chip>
          <Chip>Family friendly</Chip>
        </View>

        <Button title="Sign out" variant="outline" onPress={async () => { await signOut(); router.replace("/login"); }} style={{ marginTop: 28 }} />
      </Screen>
    </ScrollView>
  );
}
