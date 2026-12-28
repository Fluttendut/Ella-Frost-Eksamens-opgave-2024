import React, { useState } from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { signIn } from "../firebase-config";
import { Stack, router } from "expo-router";

import Colors from "@/constants/Colors";
import styles from "@/constants/sharedStyles";

const colors = Colors.sage;

export default function SignInScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleSignIn = async () => {
    setMessage("");
    try {
      const user = await signIn(email, password);
      if (user) {
        // User is signed in.
        console.log(user);
        router.replace("/admin");
      }
    } catch (error) {
      setMessage(`Error signing in. ${error.message}`);
    }
  };

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={[styles.pageContent, { justifyContent: "center" }]}
      keyboardShouldPersistTaps="handled">
      <Stack.Screen
        options={{
          title: "Sign In"
        }}
      />
      <View style={styles.card}>
        <Text style={styles.title}>Sign In</Text>
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor={colors.mutedText}
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor={colors.mutedText}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
        <TouchableOpacity
          accessibilityRole="button"
          style={styles.primaryButton}
          onPress={handleSignIn}>
          <Text style={styles.primaryButtonText}>Sign In</Text>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          style={[styles.headerButton, { alignItems: "center", marginTop: 8 }]}
          onPress={() => router.replace("/")}>
          <Text style={styles.headerButtonText}>Back to calendar</Text>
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
