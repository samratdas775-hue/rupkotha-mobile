import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { Button, ErrorText, Heading, Screen } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { colors, shadow } from "@/theme";

const PLANS = [
  { id: "silver", name: "SILVER", price: "₹299", period: "3 Months", tag: "Flat 70% off" },
  { id: "silver6", name: "SILVER PLUS", price: "₹499", period: "6 Months", tag: "Best value" },
  { id: "gold", name: "GOLD", price: "₹599", period: "3 Months", tag: "Popular" },
  { id: "gold6", name: "GOLD PLUS", price: "₹999", period: "6 Months", tag: "Most popular" },
  { id: "diamond", name: "VIP", price: "₹1,999", period: "1 Year", tag: "Premium" },
  { id: "vip_lifetime", name: "VIP LIFETIME", price: "₹4,999", period: "Forever", tag: "Pay once" },
];

export default function MembershipScreen() {
  const { profile, refresh } = useAuth();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function upgrade(id: string) {
    if (!profile) {
      setError("Create your profile first (Home → Edit your profile).");
      return;
    }
    setBusy(id);
    setError("");
    try {
      await api("/api/premium", { method: "POST", body: JSON.stringify({ action: "upgrade", plan: id }) } as any);
      setDone(true);
      await refresh();
    } catch (e: any) {
      setError(e.message || "Upgrade failed");
    } finally {
      setBusy(null);
    }
  }

  return (
    <ScrollView style={{ backgroundColor: colors.cream }}>
      <Screen>
        <Heading kicker="Stand out" title="Membership" />
        {profile?.premium && (
          <View style={{ backgroundColor: colors.parchment, borderRadius: 14, padding: 14, marginBottom: 14 }}>
            <Text style={{ fontWeight: "700", color: colors.gold }}>★ Your premium plan is active</Text>
          </View>
        )}
        {done && <Text style={{ color: colors.sage, fontWeight: "700", marginBottom: 10 }}>Upgrade successful ✓</Text>}
        {error ? <ErrorText message={error} /> : null}
        <View style={{ backgroundColor: "#DFF5ED", borderRadius: 16, padding: 16, marginBottom: 18 }}>
          <Text style={{ fontWeight: "700", color: "#0B7169", fontSize: 16 }}>Renew now to get a special price!</Text>
          <Text style={{ color: colors.inkSoft, fontSize: 12 }}>Hurry, limited period offer.</Text>
        </View>
        {PLANS.map((plan) => (
          <View key={plan.id} style={{ backgroundColor: "#fff", borderRadius: 16, padding: 18, marginBottom: 14, ...shadow.card }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text style={{ fontFamily: "Georgia", fontSize: 20, fontWeight: "700", color: colors.ink }}>{plan.name}</Text>
              <View style={{ backgroundColor: colors.sageLight, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
                <Text style={{ color: colors.sage, fontSize: 10, fontWeight: "700" }}>{plan.tag}</Text>
              </View>
            </View>
            <Text style={{ fontSize: 13, color: colors.inkSoft, marginTop: 4 }}>{plan.period}</Text>
            <Text style={{ fontFamily: "Georgia", fontSize: 30, fontWeight: "700", color: colors.maroon, marginTop: 8 }}>{plan.price}</Text>
            <Button
              title={busy === plan.id ? "Processing…" : `Continue with ${plan.name}`}
              onPress={() => upgrade(plan.id)}
              disabled={!!busy}
              style={{ marginTop: 12 }}
            />
          </View>
        ))}
        <Text style={{ textAlign: "center", color: colors.inkSoft, fontSize: 12, marginTop: 8 }}>
          Demo checkout — no real payment is processed.
        </Text>
      </Screen>
    </ScrollView>
  );
}
