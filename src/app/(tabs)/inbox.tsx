import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { FlatList, Pressable, Text, View } from "react-native";
import { Avatar, Button, Empty, ErrorText, Heading, Loading, Screen } from "@/components/ui";
import { api } from "@/lib/api";
import { colors, shadow } from "@/theme";

type Interest = {
  id: string;
  status: string;
  message?: string;
  from?: { id: string; name: string; city?: string; avatarHue?: number; photo?: string | null } | null;
  to?: { id: string; name: string; city?: string; avatarHue?: number; photo?: string | null } | null;
};

export default function InboxScreen() {
  const [box, setBox] = useState<"received" | "sent">("received");
  const [items, setItems] = useState<Interest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api<{ items: Interest[] }>(`/api/interests?box=${box}`);
      setItems(data.items ?? []);
    } catch (e: any) {
      setError(e.message || "Could not load interests");
    } finally {
      setLoading(false);
    }
  }, [box, reload]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function respond(id: string, action: "accept" | "decline") {
    try {
      await api(`/api/interests/${id}`, { method: "POST", body: JSON.stringify({ action }) } as any);
      setReload((n) => n + 1);
    } catch (e: any) {
      setError(e.message || "Could not update interest");
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.cream }}>
      <Screen>
        <Heading kicker="Stay connected" title="Inbox" />
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 12 }}>
          {(["received", "sent"] as const).map((b) => (
            <Pressable key={b} onPress={() => setBox(b)} style={{ flex: 1, padding: 10, borderRadius: 999, alignItems: "center", backgroundColor: box === b ? colors.maroon : colors.parchment }}>
              <Text style={{ color: box === b ? "#fff" : colors.inkSoft, fontWeight: "700" }}>{b === "received" ? "Received" : "Sent"}</Text>
            </Pressable>
          ))}
        </View>
        {error ? <ErrorText message={error} /> : null}
      </Screen>
      {loading ? (
        <Loading />
      ) : items.length === 0 ? (
        <Empty title="Nothing here yet" body={box === "received" ? "Interests you receive will appear here." : "Send an interest from Browse or Matches."} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(i) => i.id}
          contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 30 }}
          renderItem={({ item }) => {
            const person = box === "received" ? item.from : item.to;
            return (
              <View style={{ backgroundColor: "#fff", borderRadius: 16, padding: 16, marginBottom: 12, ...shadow.card }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <Avatar name={person?.name ?? "Member"} photo={person?.photo} hue={person?.avatarHue} size={48} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: "700", fontSize: 16, color: colors.ink }}>{person?.name ?? "Member"}</Text>
                    <Text style={{ color: colors.inkSoft, fontSize: 12 }}>{person?.city} · {item.status}</Text>
                  </View>
                </View>
                {item.message && <Text style={{ marginTop: 10, color: colors.inkSoft, fontStyle: "italic" }}>“{item.message}”</Text>}
                {box === "received" && item.status === "pending" && (
                  <View style={{ flexDirection: "row", gap: 8, marginTop: 14 }}>
                    <Button title="Accept" onPress={() => respond(item.id, "accept")} style={{ flex: 1 }} />
                    <Button title="Decline" variant="outline" onPress={() => respond(item.id, "decline")} style={{ flex: 1 }} />
                  </View>
                )}
              </View>
            );
          }}
        />
      )}
    </View>
  );
}
