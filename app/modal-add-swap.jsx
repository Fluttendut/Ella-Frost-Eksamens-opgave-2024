import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput
} from "react-native";
import { useEffect, useState } from "react";
import { getDatabase, onValue, ref, update } from "firebase/database";
import { Stack, router, useLocalSearchParams } from "expo-router";

import Colors from "@/constants/Colors";
import sharedStyles from "@/constants/sharedStyles";

const colors = Colors.sage;

export default function ModalScreen() {
  const { selectedDate } = useLocalSearchParams();
  const [initials, setInitials] = useState("");
  const [bookings, setBookings] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const db = getDatabase();
    const bookingsRef = ref(db, "slots");
    onValue(bookingsRef, snapshot => {
      const data = snapshot.val();
      setBookings(Object.keys(data || {}));
    });
  }, [selectedDate]);

  useEffect(() => {
    if (selectedDate) {
      fetchTimeSlots(selectedDate);
    }
  }, [selectedDate, bookings]);

  const fetchTimeSlots = date => {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const slots = [];

    for (let hour = 9; hour < 18; hour += 1) {
      const slotTime = new Date(startOfDay);
      slotTime.setHours(startOfDay.getHours() + hour);
      if (slotTime > new Date()) {
        const isBooked = bookings.includes(String(slotTime.getTime()));
        slots.push({
          dateTime: slotTime.getTime(),
          booked: isBooked
        });
      }
    }
    setTimeSlots(slots);
  };

  const createEvent = async () => {
    if (!selectedSlot) {
      setMessage("Please choose a time first.");
      return;
    }

    if (!initials.match(/^[a-zA-Z]+$/)) {
      setMessage("Please enter valid initials (letters only)");
      return;
    }

    const event = {
      title: `Hardware Swap Booking - ${initials}`,
      startDate: selectedSlot.dateTime,
      endDate: selectedSlot.dateTime + 60 * 60 * 1000,
      location: "IT Department",
      initials: initials
    };

    const db = getDatabase();
    const bookingId = selectedSlot.dateTime;

    try {
      // Gemmer begge dele eller ingen. Initialerne ligger kun i "bookings".
      await update(ref(db), {
        [`bookings/${bookingId}`]: event,
        [`slots/${bookingId}`]: true
      });
      const bookedTime = new Date(bookingId).toLocaleString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
        hour12: true
      });
      setMessage(
        `Booking confirmed: ${bookedTime}\n\nPlease write down your time. You won't receive a confirmation anywhere else.`
      );
      setInitials("");
      setSelectedSlot("");
    } catch {
      setMessage("Booking failed. The time may be taken.");
    }
  };

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.pageContent}
      keyboardShouldPersistTaps="handled">
      <Stack.Screen
        options={{
          title: "Book a swap",
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          headerShadowVisible: false,
          headerRight: () => (
            <TouchableOpacity
              accessibilityRole="button"
              style={styles.headerButton}
              onPress={() => router.back()}>
              <Text style={styles.headerButtonText}>Close</Text>
            </TouchableOpacity>
          )
        }}
      />
      <View style={styles.card}>
        <Text style={styles.selectedDate}>
          {new Date(selectedDate).toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
          })}
        </Text>

        <View style={styles.slotGrid}>
          {timeSlots.map(slot => {
            const isSelected = selectedSlot?.dateTime === slot.dateTime;
            return (
              <View key={slot.dateTime} style={styles.slotCell}>
                <TouchableOpacity
                  accessibilityRole="button"
                  style={[
                    styles.slot,
                    slot.booked && styles.bookedSlot,
                    isSelected && styles.selectedSlot
                  ]}
                  disabled={slot.booked}
                  onPress={() => {
                    setSelectedSlot(slot);
                    setMessage("");
                  }}>
                  <Text
                    style={[
                      styles.slotTime,
                      slot.booked && styles.bookedText,
                      isSelected && styles.selectedText
                    ]}>
                    {new Date(slot.dateTime).toLocaleString("en-US", {
                      hour: "numeric",
                      minute: "numeric",
                      hour12: true
                    })}
                  </Text>
                  <Text
                    style={[
                      styles.slotStatus,
                      slot.booked && styles.bookedText,
                      isSelected && styles.selectedText
                    ]}>
                    {slot.booked ? "Booked" : "Available"}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>

        {selectedSlot ? (
          <Text style={styles.selectedInfo}>
            Selected Slot:{" "}
            {new Date(selectedSlot.dateTime).toLocaleString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "numeric",
              minute: "numeric",
              hour12: true
            })}
          </Text>
        ) : null}
        <TextInput
          style={styles.input}
          placeholder="Enter initials"
          placeholderTextColor={colors.mutedText}
          value={initials}
          onChangeText={setInitials}
          maxLength={10}
        />
        <TouchableOpacity
          accessibilityRole="button"
          style={styles.primaryButton}
          onPress={createEvent}>
          <Text style={styles.primaryButtonText}>Book</Text>
        </TouchableOpacity>
        {message ? (
          <Text aria-live="polite" style={styles.message}>
            {message}
          </Text>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  ...sharedStyles,
  selectedDate: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 16
  },
  slotGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -4,
    marginBottom: 16
  },
  slotCell: {
    width: "33.333%",
    padding: 4
  },
  slot: {
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    backgroundColor: colors.soft,
    borderColor: colors.soft,
    borderWidth: 1,
    borderRadius: 10
  },
  bookedSlot: {
    backgroundColor: colors.booked,
    borderColor: colors.booked
  },
  selectedSlot: {
    backgroundColor: colors.primary,
    borderColor: colors.primary
  },
  slotTime: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600"
  },
  slotStatus: {
    color: colors.mutedText,
    fontSize: 13,
    marginTop: 2
  },
  bookedText: {
    color: colors.bookedText
  },
  selectedText: {
    color: colors.primaryText
  },
  selectedInfo: {
    color: colors.text,
    fontSize: 15,
    marginBottom: 12
  }
});
