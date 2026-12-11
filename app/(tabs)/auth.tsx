import React, { useState } from "react";
import { Alert, Linking, Platform, Pressable, ScrollView, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useStore } from "@/core/storage/store";
import { SUPPORT_EMAIL } from "@/core/brand";
import { mobile, mockMode } from "@/data/mobile-api";
import { startSession } from "@/core/storage/session";
import { HOME_ROUTE } from "@/core/navigation/routes";
import { Button, Logo, Text } from "@/core/ui";
import { colors, radius } from "@/core/theme/tokens";

const schema = z.object({ name: z.string().optional(), email: z.email("Enter a valid email"), password: z.string().min(8, "Use at least 8 characters"), confirm: z.string().optional() }).superRefine((data, context) => {
  if (data.confirm !== undefined && data.password !== data.confirm) context.addIssue({ code: "custom", path: ["confirm"], message: "Passwords do not match" });
});
type Form = z.infer<typeof schema>;

export default function Login() {
  const router = useRouter();
  const signIn = useStore((s) => s.signIn);
  const [signup, setSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [terms, setTerms] = useState(false);
  const [message, setMessage] = useState("");
  const { control, handleSubmit, unregister, formState: { errors, isSubmitting } } = useForm<Form>({ resolver: zodResolver(schema), defaultValues: { email: "", password: "" } });

  const field = (name: keyof Form, placeholder: string, secure = false) => (
    <>
      <Controller control={control} name={name} render={({ field: f }) => (
        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 12, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, backgroundColor: colors.white }}>
          <TextInput value={f.value ?? ""} onChangeText={f.onChange} onBlur={f.onBlur} placeholder={placeholder} placeholderTextColor={colors.inkSoft} accessibilityLabel={placeholder} secureTextEntry={secure && !showPassword} autoCapitalize={name === "email" ? "none" : name === "name" ? "words" : "none"} keyboardType={name === "email" ? "email-address" : "default"} style={{ flex: 1, minHeight: 50, paddingHorizontal: 14, color: colors.ink }} />
          {name === "password" ? <Pressable accessibilityRole="button" accessibilityLabel={showPassword ? "Hide password" : "Show password"} onPress={() => setShowPassword((v) => !v)} style={{ width: 46, alignItems: "center" }}><MaterialCommunityIcons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color={colors.inkSoft} /></Pressable> : null}
        </View>
      )} />
      {errors[name] ? <Text style={{ color: colors.error, marginTop: 4, fontSize: 12 }}>{errors[name]?.message}</Text> : null}
    </>
  );

  const submit = handleSubmit(async (values) => {
    if (signup && !terms) { setMessage("Please accept the terms to continue."); return; }
    const email = values.email.trim();
    const name = values.name?.trim();
    if (signup && !name) { setMessage("Enter your full name."); return; }
    if (signup && values.password !== values.confirm) { setMessage("Passwords do not match."); return; }
    setMessage("");
    try {
      if (mockMode) signIn({ name: name || email.split("@")[0], email });
      else {
        const { token, user } = signup && name
          ? await mobile.register(name, email, values.password)
          : await mobile.login(email, values.password);
        await startSession(token, user, remember);
        void useStore.getState().refreshAccount(true).catch((error: Error) => Alert.alert("Could not load account data", error.message));
      }
      router.replace(HOME_ROUTE);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Authentication failed.");
    }
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.navy }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={{ position: "absolute", top: 50, left: 14, zIndex: 2, width: 44, height: 44, justifyContent: "center" }}>
          <MaterialCommunityIcons name="chevron-left" size={28} color="#FFFFFF" />
        </Pressable>
        <View style={{ alignItems: "center", paddingTop: 80, paddingBottom: 26 }}>
          <Logo size={70} />
          <Text style={{ color: "#FFFFFF", fontSize: 26, fontWeight: "700", marginTop: 10 }}>{signup ? "Create Account" : "Welcome Back"}</Text>
          <Text style={{ color: "#D9E3EF", marginTop: 4 }}>{signup ? "Sign up to continue" : "Sign in to continue"}</Text>
        </View>
        <View style={{ flex: 1, padding: 22, paddingBottom: 40, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: colors.paper }}>
          {signup ? field("name", "Full name") : null}
          {field("email", "Email Address")}
          {field("password", "Password", true)}
          {signup ? field("confirm", "Confirm password", true) : null}
          {signup ? (
            <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: terms }} onPress={() => setTerms((v) => !v)} style={{ flexDirection: "row", alignItems: "center", minHeight: 48, marginTop: 6 }}>
              <MaterialCommunityIcons name={terms ? "checkbox-marked" : "checkbox-blank-outline"} size={22} color={terms ? colors.orange : colors.inkSoft} />
              <Text style={{ marginLeft: 8, fontSize: 13 }}>I agree to the terms and conditions</Text>
            </Pressable>
          ) : Platform.OS !== "web" && !mockMode ? (
            <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: remember }} onPress={() => setRemember((v) => !v)} style={{ flexDirection: "row", alignItems: "center", minHeight: 44 }}>
              <MaterialCommunityIcons name={remember ? "checkbox-marked" : "checkbox-blank-outline"} size={22} color={remember ? colors.orange : colors.inkSoft} />
              <Text style={{ marginLeft: 8, fontSize: 13 }}>Remember me</Text>
            </Pressable>
          ) : null}
          {!signup && <Pressable accessibilityRole="button" style={{ alignSelf: "flex-end", justifyContent: "center", minHeight: 44 }}
            onPress={() => {
              if (!SUPPORT_EMAIL) { setMessage("Password reset is unavailable. Contact your Knowledge Hub administrator."); return; }
              void Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=Knowledge%20Hub%20account%20help`).catch(() => setMessage("Could not open your email app."));
            }}><Text style={{ color: colors.orange, fontWeight: "700", fontSize: 13 }}>Forgot Password?</Text></Pressable>}
          {message ? <Text style={{ color: colors.inkSoft, marginTop: 6, fontSize: 13 }}>{message}</Text> : null}
          <Button title={isSubmitting ? "Please wait…" : signup ? "Sign Up" : "Login"} disabled={isSubmitting} onPress={() => void submit()} />
          <Pressable accessibilityRole="button" disabled={isSubmitting} onPress={() => { if (signup) unregister(["name", "confirm"]); setSignup((v) => !v); setMessage(""); }} style={{ minHeight: 48, justifyContent: "center", alignItems: "center", marginTop: 6 }}>
            <Text style={{ fontSize: 13 }}>{signup ? "Already have an account? " : "Don't have an account? "}<Text style={{ color: colors.orange, fontWeight: "700", fontSize: 13 }}>{signup ? "Login" : "Sign Up"}</Text></Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}
