import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { FlatList, Pressable, Text, TextInput, View } from "react-native";
import ProfileCard, { type Profile } from "@/components/ProfileCard";
import { Empty, ErrorText, Heading, Loading, Screen } from "@/components/ui";
import { api } from "@/lib/api";
import { colors } from "@/theme";

export default function BrowseScreen() {
  const [gender, setGender] = useState("");
  const [city, setCity] = useState("");
  const [items, setItems] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ limit: "30" });
      if (gender) params.set("gender", gender);
      if (city.trim()) params.set("city", city.trim());
      const data = await api<{ items: Profile[] }>(`/api/profiles?${params.toString()}`, { anonymous: true } as any);
      setItems(data.items ?? []);
    } catch (e: any) {
      setError(e.message || "Could not load profiles");
    } finally {
      setLoading(false);
    }
  }, [gender, city, reload]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <View style={{ flex: 1, backgroundColor: colors.cream }}>
      <Screen>
        <Heading kicker="Find your someone" title="Browse profiles" />
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 10 }}>
          {[
            ["", "All"],
            ["female", "Brides"],
            ["male", "Grooms"],
          ].map(([value, label]) => (
            <Pressable
              key={label}
              onPress={() => setGender(value)}
              style={{
                flex: 1,
                borderRadius: 999,
                paddingVertical: 9,
                alignItems: "center",
                backgroundColor: gender === value ? colors.maroon : colors.parchment,
              }}
            >
              <Text style={{ color: gender === value ? "#fff" : colors.inkSoft, fontWeight: "700", fontSize: 13 }}>{label}</Text>
            </Pressable>
          ))}
        </View>
        <TextInput
          value={city}
          onChangeText={setCity}
          placeholder="Filter by city (e.g. Kolkata)"
          placeholderTextColor="#9B8790"
          style={{ borderWidth: 1.5, borderColor: "rgba(43,23,32,0.16)", borderRadius: 12, backgroundColor: "#fff", padding: 12, marginBottom: 8, color: colors.ink }}
        />
        {error ? <ErrorText message={error} /> : null}
        <Text style={{ color: colors.inkSoft, fontSize: 13, marginBottom: 12 }}>{items.length} profiles found</Text>
      </Screen>
      {loading ? (
        <Loading />
      ) : items.length === 0 ? (
        <Empty title="No profiles found" body="Try removing a filter." />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(p) => p.id}
          contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 30 }}
          renderItem={({ item }) => <ProfileCard profile={item} onChanged={() => setReload((n) => n + 1)} />}
        />
      )}
    </View>
  );
}
