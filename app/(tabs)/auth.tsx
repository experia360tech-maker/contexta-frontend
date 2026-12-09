import React, { useState } from "react";
import { Pressable, ScrollView, Switch, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Card, Screen, Text } from "@/core/ui";
import { colors, radius } from "@/core/theme/tokens";
const schema = z.object({ name: z.string().optional(), email: z.email("Enter a valid email"), password: z.string().min(8, "Use at least 8 characters"), confirm: z.string().optional() }).superRefine((data, context) => { if (data.name !== undefined && data.password !== data.confirm) context.addIssue({ code: "custom", path: ["confirm"], message: "Passwords do not match" }); });
type Form = z.infer<typeof schema>;
export default function AuthDemo() {
  const router = useRouter(); const [signup, setSignup] = useState(false); const [showPassword, setShowPassword] = useState(false); const [remember, setRemember] = useState(true); const [terms, setTerms] = useState(false); const [message, setMessage] = useState("");
  const { control, handleSubmit, formState: { errors } } = useForm<Form>({ resolver: zodResolver(schema), defaultValues: { email: "", password: "", name: "", confirm: "" } });
  const field = (name: keyof Form, placeholder: string, secure = false) => <><Controller control={control} name={name} render={({ field: f }) => <TextInput value={f.value ?? ""} onChangeText={f.onChange} onBlur={f.onBlur} placeholder={placeholder} secureTextEntry={secure && !showPassword} autoCapitalize={name === "email" ? "none" : "words"} keyboardType={name === "email" ? "email-address" : "default"} style={{ minHeight: 52, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white, padding: 14, borderRadius: radius.md, marginTop: 10, color: colors.ink }} />}/>{errors[name] && <Text style={{ color: colors.error, marginTop: 4 }}>{errors[name]?.message}</Text>}</>;
  return <Screen><ScrollView contentContainerStyle={{ flexGrow: 1, padding: 23, paddingTop: 55, paddingBottom: 35 }}><Pressable onPress={() => router.back()} style={{ minHeight: 48, justifyContent: "center" }}><Text style={{ color: colors.orange }}>‹ Back</Text></Pressable><Text style={{ fontSize: 31, fontWeight: "700", color: colors.navy, marginTop: 15 }}>{signup ? "Create your account" : "Welcome back"}</Text><Text style={{ color: colors.inkSoft, marginTop: 6 }}>Demo only. Your details are not sent or stored.</Text>{signup && field("name", "Full name")}{field("email", "Email address")}{field("password", "Password", true)}{signup && field("confirm", "Confirm password", true)}
    <Pressable onPress={() => setShowPassword((value) => !value)} style={{ minHeight: 48, justifyContent: "center" }}><Text style={{ color: colors.orange }}>{showPassword ? "Hide password" : "Show password"}</Text></Pressable>
    {!signup && <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 48 }}><Text>Remember me</Text><Switch value={remember} onValueChange={setRemember} trackColor={{ true: colors.orange }} /></View>}
    {signup && <Pressable onPress={() => setTerms((value) => !value)} style={{ minHeight: 50, flexDirection: "row", alignItems: "center" }}><Text style={{ color: terms ? colors.success : colors.inkSoft }}>{terms ? "☑" : "□"}  I agree to the terms and conditions</Text></Pressable>}
    {message ? <Card><Text style={{ color: colors.success }}>{message}</Text></Card> : null}
    <Button title={signup ? "Create account (demo)" : "Sign in (demo)"} onPress={handleSubmit(() => { if (signup && !terms) { setMessage("Please accept the terms to continue."); return; } setMessage("Demo complete. No authentication request was made."); })} />
    {!signup && <Pressable onPress={() => setMessage("Password recovery is not connected in this demo.")} style={{ minHeight: 48, justifyContent: "center", alignItems: "center" }}><Text style={{ color: colors.orange }}>Forgot password?</Text></Pressable>}
    <Pressable onPress={() => { setSignup((value) => !value); setMessage(""); }} style={{ minHeight: 48, justifyContent: "center", alignItems: "center" }}><Text style={{ color: colors.navy }}>{signup ? "Already registered? Sign in" : "New here? Create an account"}</Text></Pressable>
  </ScrollView></Screen>;
}
