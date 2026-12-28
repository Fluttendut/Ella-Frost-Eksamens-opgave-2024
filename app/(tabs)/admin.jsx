import { auth } from "@/firebase-config";
import { Stack, router } from "expo-router";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { getDatabase, onValue, ref, update } from "firebase/database";
import React, { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

import Colors from "@/constants/Colors";
import sharedStyles from "@/constants/sharedStyles";

const colors = Colors.sage;

export default function AdminScreen() {
  const [bookings, setBookings] = useState([]);
  const [confirmId, setConfirmId] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let stopBookings = () => {};
    const unsubscribe = onAuthStateChanged(auth, user => {
      stopBookings();
      if (!user) {
        // No user is signed in.
        setBookings([]);
        setConfirmId(null);
        setMessage("");
        router.replace("/sign-in");
        return;
      }
      const bookingsRef = ref(getDatabase(), "bookings");
      stopBookings = onValue(bookingsRef, snapshot => {
        const data = snapshot.val();
        setBookings(data ? Object.entries(data) : []);
      });
    });

    return () => {
      stopBookings();
      unsubscribe();
    };
  }, []);

  const deleteBooking = async eventId => {
    const db = getDatabase();
    try {
      await update(ref(db), {
        [`bookings/${eventId}`]: null,
        [`slots/${eventId}`]: null
      });
      setMessage("Booking deleted");
    } catch {
      setMessage("Could not delete the booking.");
    }
    setConfirmId(null);
  };

  async function handleSignOut() {
    await signOut(auth);
    router.replace("/");
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <TouchableOpacity
              accessibilityRole="button"
              style={styles.headerButton}
              onPress={handleSignOut}>
              <Text style={styles.headerButtonText}>Sign Out</Text>
            </TouchableOpacity>
          )
        }}
      />
      <View style={styles.card}>
        <Text style={styles.title}>Admin Panel</Text>
        {bookings.map(([eventId, booking]) => (
          <View key={eventId} style={styles.booking}>
            <View style={styles.bookingInfo}>
              <Text style={styles.initials}>{booking.initials}</Text>
              <Text style={styles.bookingDate}>
                {new Date(booking.startDate).toLocaleString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "numeric",
                  minute: "numeric",
                  hour12: true
                })}
              </Text>
            </View>
            {confirmId === eventId ? (
              <View style={styles.confirm}>
                <Text style={styles.confirmText}>Are you sure?</Text>
                <TouchableOpacity
                  accessibilityRole="button"
                  style={styles.cancelButton}
                  onPress={() => setConfirmId(null)}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  accessibilityRole="button"
                  style={[styles.deleteButton, styles.confirmDelete]}
                  onPress={() => deleteBooking(eventId)}>
                  <Text style={styles.confirmDeleteText}>Yes, delete</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                accessibilityRole="button"
                style={styles.deleteButton}
                onPress={() => {
                  setMessage("");
                  setConfirmId(eventId);
                }}>
                <Text style={styles.deleteText}>Delete</Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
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
  booking: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 12,
    borderTopColor: colors.border,
    borderTopWidth: 1
  },
  bookingInfo: {
    flexShrink: 1
  },
  initials: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600"
  },
  bookingDate: {
    color: colors.mutedText,
    fontSize: 14,
    marginTop: 2
  },
  confirm: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8
  },
  confirmText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "600"
  },
  cancelButton: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 12
  },
  cancelText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: "600"
  },
  deleteButton: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderColor: colors.danger,
    borderWidth: 1,
    borderRadius: 10
  },
  deleteText: {
    color: colors.danger,
    fontSize: 15,
    fontWeight: "600"
  },
  confirmDelete: {
    backgroundColor: colors.danger
  },
  confirmDeleteText: {
    color: colors.primaryText,
    fontSize: 15,
    fontWeight: "600"
  }
});
