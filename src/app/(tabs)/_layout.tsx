import { NativeTabs } from "expo-router/native-tabs";
import { colors } from "@/theme";

export default function TabsLayout() {
  return (
    <NativeTabs
      iconColor={{ default: "#8A7580", selected: colors.maroon }}
      backgroundColor="#FDF9F3"
      labelVisibilityMode="labeled"
      indicatorColor={colors.maroon}
    >
      <NativeTabs.Trigger name="home">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="home" sf="house.fill" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="browse">
        <NativeTabs.Trigger.Label>Browse</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="search" sf="magnifyingglass" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="matches">
        <NativeTabs.Trigger.Label>Matches</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="favorite" sf="heart.fill" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="inbox">
        <NativeTabs.Trigger.Label>Inbox</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="email" sf="envelope.fill" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="membership">
        <NativeTabs.Trigger.Label>Membership</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="workspace_premium" sf="star.fill" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
