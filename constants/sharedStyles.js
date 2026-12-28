import { StyleSheet } from "react-native";

import Colors from "@/constants/Colors";

const colors = Colors.sage;

// Fælles udseende for alle sider.
export default StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.background
  },
  pageContent: {
    flexGrow: 1,
    alignItems: "center",
    padding: 16
  },
  headerButton: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 16
  },
  headerButtonText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: "600"
  },
  card: {
    width: "100%",
    maxWidth: 520,
    padding: 20,
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "600",
    marginBottom: 16
  },
  input: {
    height: 48,
    paddingHorizontal: 14,
    marginBottom: 12,
    color: colors.text,
    fontSize: 16,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 10
  },
  primaryButton: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
    borderRadius: 10
  },
  primaryButtonText: {
    color: colors.primaryText,
    fontSize: 16,
    fontWeight: "600"
  },
  message: {
    marginTop: 12,
    padding: 12,
    color: colors.text,
    fontSize: 15,
    textAlign: "center",
    backgroundColor: colors.soft,
    borderRadius: 10
  }
});
