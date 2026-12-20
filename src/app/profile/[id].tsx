import { useEffect, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import ProfileCard, { type Profile } from "@/components/ProfileCard";
import { Avatar, Chip, ErrorText, Heading, Loading, Screen } from "@/components/ui";
import { api } from "@/lib/api";
import { colors, shadow } from "@/theme";

export default function ProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [person, setPerson] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const data = await api<{ items: Profile[] }>(`/api/profiles?limit=60`, { anonymous: true } as any);
        setPerson((data.items ?? []).find((p) => p.id === id) ?? null);
      } catch (e: any) {
        setError(e.message || "Could not load profile");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) return <Loading />;
  if (error) return <Screen><ErrorText message={error} /></Screen>;
  if (!person) return <Screen><Text style={{ color: colors.ink }}>Profile not found.</Text></Screen>;

  return (
    <ScrollView style={{ backgroundColor: colors.cream }}>
      <Screen>
        <View style={{ backgroundColor: colors.maroonDark, borderRadius: 18, padding: 20, alignItems: "center" }}>
          <Avatar name={person.name} photo={person.photo} hue={person.avatarHue} size={90} />
          <Text style={{ color: "#fff", fontFamily: "Georgia", fontSize: 24, fontWeight: "700", marginTop: 10 }}>{person.name}</Text>
          <Text style={{ color: colors.goldLight, fontSize: 13 }}>{person.city} · {person.community}</Text>
        </View>
        <Heading kicker="About" title="Profile details" />
        <View style={{ backgroundColor: "#fff", borderRadius: 16, padding: 16, ...shadow.card }}>
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            <Chip>{person.religion}</Chip>
            <Chip>{person.education}</Chip>
            <Chip>{person.occupation}</Chip>
            <Chip>{person.maritalStatus}</Chip>
          </View>
          <Text style={{ color: colors.ink, lineHeight: 22, marginTop: 12 }}>{person.about}</Text>
        </View>
        <View style={{ marginTop: 18 }}>
          <ProfileCard profile={person} />
        </View>
      </Screen>
    </ScrollView>
  );
}
