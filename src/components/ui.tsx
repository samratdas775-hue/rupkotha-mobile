import { Link } from "expo-router";
import React from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { colors, shadow } from "@/theme";
import { API_URL } from "@/lib/api";

export function Screen({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.screen}>
      {children}
    </View>
  );
}

export function Heading({ title, kicker }: { title: string; kicker?: string }) {
  return (
    <View style={styles.heading}>
      {kicker && <Text style={styles.kicker}>{kicker}</Text>}
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

export function Button({
  title,
  onPress,
  variant = "primary",
  disabled,
  style,
}: {
  title: string;
  onPress?: () => void;
  variant?: "primary" | "gold" | "outline" | "light" | "blue";
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.button,
        variant === "primary" && { backgroundColor: colors.maroon },
        variant === "gold" && { backgroundColor: colors.gold },
        variant === "blue" && { backgroundColor: colors.blue },
        variant === "outline" && {
          backgroundColor: "transparent",
          borderWidth: 1.5,
          borderColor: colors.maroon,
        },
        variant === "light" && {
          backgroundColor: "rgba(255,255,255,0.12)",
          borderWidth: 1.5,
          borderColor: "rgba(255,255,255,0.65)",
        },
        disabled && { opacity: 0.5 },
        style,
      ]}
    >
      <Text
        style={[
          styles.buttonText,
          variant === "gold" && { color: colors.ink },
          variant === "outline" && { color: colors.maroon },
          variant === "light" && { color: "#fff" },
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

export function Field({
  label,
  value,
  onChange,
  placeholder,
  secure,
  multiline,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  secure?: boolean;
  multiline?: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && { minHeight: 90, textAlignVertical: "top" }]}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor="#9B8790"
        secureTextEntry={secure}
        multiline={multiline}
      />
    </View>
  );
}

export function Avatar({ name, photo, size = 56, hue = 0 }: { name: string; photo?: string | null; size?: number; hue?: number }) {
  const palettes = [
    ["#7B1E3C", "#A13A5C"],
    ["#56122A", "#7B1E3C"],
    ["#8A5A1F", "#C9A227"],
    ["#3D6B52", "#5C9070"],
    ["#4A3B6B", "#6F5B96"],
  ];
  const pair = palettes[Math.abs(hue) % palettes.length];
  const initials = name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  if (photo) {
    return (
      <Image
        source={{ uri: `${API_URL}/api/media/${photo}` }}
        style={{ width: size, height: size, borderRadius: size / 2 }}
      />
    );
  }
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: pair[1],
      }}
    >
      <Text style={{ color: "#fff", fontWeight: "700", fontSize: size * 0.36 }}>{initials}</Text>
    </View>
  );
}

export function Chip({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.chip}>
      <Text style={styles.chipText}>{children}</Text>
    </View>
  );
}

export function Empty({ title, body }: { title: string; body?: string }) {
  return (
    <View style={styles.empty}>
      <Text style={{ fontSize: 36 }}>🪷</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      {body && <Text style={styles.emptyBody}>{body}</Text>}
    </View>
  );
}

export function ErrorText({ message }: { message: string }) {
  return <Text style={styles.error}>{message}</Text>;
}

export function Loading() {
  return <Text style={styles.loading}>Loading…</Text>;
}

export function HomeLink({ href, title }: { href: string; title: string }) {
  return (
    <Link href={href as any} style={styles.link}>
      <Text style={styles.linkText}>{title} →</Text>
    </Link>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream, padding: 18 },
  heading: { marginBottom: 16 },
  kicker: { fontSize: 11, fontWeight: "700", letterSpacing: 2, color: colors.maroon, textTransform: "uppercase" },
  title: { fontSize: 28, fontWeight: "700", color: colors.ink, marginTop: 4 },
  button: { borderRadius: 999, paddingVertical: 13, paddingHorizontal: 22, alignItems: "center", justifyContent: "center", ...shadow.card },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  field: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: "600", color: colors.inkSoft, marginBottom: 6 },
  input: { borderWidth: 1.5, borderColor: "rgba(43,23,32,0.16)", borderRadius: 12, backgroundColor: "#fff", paddingVertical: 11, paddingHorizontal: 14, color: colors.ink, fontSize: 15 },
  chip: { backgroundColor: colors.parchment, borderWidth: 1, borderColor: "rgba(43,23,32,0.08)", borderRadius: 999, paddingVertical: 5, paddingHorizontal: 11, marginRight: 6, marginBottom: 6 },
  chipText: { fontSize: 12, color: colors.inkSoft },
  empty: { alignItems: "center", paddingVertical: 60 },
  emptyTitle: { fontFamily: "Georgia", fontSize: 20, fontWeight: "700", marginTop: 12, color: colors.ink },
  emptyBody: { textAlign: "center", color: colors.inkSoft, marginTop: 6, fontSize: 14 },
  error: { color: "#B42318", fontSize: 13, marginBottom: 10 },
  loading: { textAlign: "center", color: colors.inkSoft, padding: 24 },
  link: { paddingVertical: 10 },
  linkText: { color: colors.maroon, fontWeight: "700" },
});
