import { auth } from "@/firebase-config";
import { Stack, router } from "expo-router";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { getDatabase, onValue, ref, update } from "firebase/database";
import React, { useEffect, useState } from "react";
import { Alert, Button, StyleSheet, Text, View } from "react-native";

export default function AdminScreen() {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    let stopBookings = () => {};
    const unsubscribe = onAuthStateChanged(auth, user => {
      stopBookings();
      if (!user) {
        // No user is signed in.
        setBookings([]);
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
    await update(ref(db), {
      [`bookings/${eventId}`]: null,
      [`slots/${eventId}`]: null
    });
    Alert.alert("Booking deleted");
  };

  async function handleSignOut() {
    await signOut(auth);
    router.replace("/");
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerRight: () => <Button title="Sign Out" onPress={handleSignOut} />
        }}
      />
      <Text style={styles.title}>Admin Panel</Text>
      {bookings.map(([eventId, booking]) => (
        <View key={eventId} style={styles.booking}>
          <Text>{`${new Date(booking.startDate).toLocaleString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "numeric",
            minute: "numeric",
            hour12: true
          })}: ${booking.initials}`}</Text>
          <Button title="Delete" onPress={() => deleteBooking(eventId)} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16
  },
  booking: {
    marginVertical: 8
  }
});
