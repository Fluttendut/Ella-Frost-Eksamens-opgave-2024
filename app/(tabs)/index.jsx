import { router } from "expo-router";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { CalendarList } from "react-native-calendars";

import Colors from "@/constants/Colors";
import sharedStyles from "@/constants/sharedStyles";

const colors = Colors.sage;

export default function CalendarScreen() {
  const { width } = useWindowDimensions();
  // Kortets indre bredde: højst 520, minus sidens margen og kortets kant.
  const calendarWidth = Math.min(width - 32, 520) - 2;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hardware Swap Calendar</Text>
      <View style={styles.calendarCard}>
        <CalendarList
          key={calendarWidth}
          calendarWidth={calendarWidth}
          onDayPress={day => {
            router.push({
              pathname: "/modal-add-swap",
              params: { selectedDate: day.dateString }
            });
          }}
          theme={{
            calendarBackground: colors.card,
            monthTextColor: colors.text,
            textMonthFontWeight: "600",
            textSectionTitleColor: colors.mutedText,
            dayTextColor: colors.text,
            todayTextColor: colors.primaryText,
            todayBackgroundColor: colors.primary
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ...sharedStyles,
  container: {
    flex: 1,
    alignItems: "center",
    padding: 16,
    backgroundColor: colors.background
  },
  calendarCard: {
    flex: 1,
    width: "100%",
    maxWidth: 520,
    overflow: "hidden",
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16
  }
});
