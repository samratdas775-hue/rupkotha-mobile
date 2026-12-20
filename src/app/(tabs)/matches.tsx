import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { FlatList, Pressable, Text, View } from "react-native";
import ProfileCard, { type Profile } from "@/components/ProfileCard";
import { Empty, ErrorText, Heading, Loading, Screen } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { colors } from "@/theme";

const TABS = ["new", "daily", "my", "near"] as const;
type Tab = (typeof TABS)[number];
const LABELS: Record<Tab, string> = { new: "New", daily: "Daily", my: "My Matches", near: "Near Me" };

export default function MatchesScreen() {
  const { profile } = useAuth();
  const [tab, setTab] = useState<Tab>("daily");
  const [items, setItems] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (tab === "my") {
        const data = await api<{ items: any[] }>("/api/interests?box=sent");
        setItems((data.items ?? []).filter((i) => i.status === "accepted").map((i) => i.to).filter(Boolean));
      } else {
        const opposite = profile?.gender === "female" ? "male" : "female";
        const params = new URLSearchParams({ limit: "40", gender: opposite });
        const data = await api<{ items: Profile[] }>(`/api/profiles?${params.toString()}`, { anonymous: true } as any);
        let list = data.items ?? [];
        if (tab === "near" && profile?.city) list = list.filter((p) => p.city === profile.city);
        setItems(list);
      }
    } catch (e: any) {
      setError(e.message || "Could not load matches");
    } finally {
      setLoading(false);
    }
  }, [tab, profile, reload]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <View style={{ flex: 1, backgroundColor: colors.cream }}>
      <Screen>
        <Heading kicker="Compatibility engine" title="Matches" />
        <View style={{ flexDirection: "row", gap: 18, borderBottomWidth: 1, borderBottomColor: "rgba(43,23,32,0.1)", paddingBottom: 10, marginBottom: 12 }}>
          {TABS.map((t) => (
            <Pressable key={t} onPress={() => setTab(t)}>
              <Text style={{ fontWeight: "700", color: tab === t ? colors.maroon : colors.inkSoft, borderBottomWidth: tab === t ? 2 : 0, borderBottomColor: colors.maroon, paddingBottom: 4 }}>
                {LABELS[t]}
              </Text>
            </Pressable>
          ))}
        </View>
        {error ? <ErrorText message={error} /> : null}
        <Text style={{ color: colors.inkSoft, fontSize: 13, marginBottom: 10 }}>{items.length} profiles</Text>
      </Screen>
      {loading ? (
        <Loading />
      ) : items.length === 0 ? (
        <Empty title="No matches yet" body="Try another tab or complete your preferences in the wizard." />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(p, i) => p.id ?? String(i)}
          contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 30 }}
          renderItem={({ item }) => <ProfileCard profile={item} onChanged={() => setReload((n) => n + 1)} />}
        />
      )}
    </View>
  );
}
