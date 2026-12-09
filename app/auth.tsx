import React, { useState } from "react";
import { Pressable, ScrollView, TextInput } from "react-native";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Screen, Text } from "@/core/ui";
import { colors, radius } from "@/core/theme/tokens";
const schema = z.object({ email: z.email("Enter a valid email") });
export default function Auth() {
  const r = useRouter();
  const [signup, setSignup] = useState(false),
    [sent, setSent] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<{ email: string }>({ resolver: zodResolver(schema) });
  return (
    <Screen>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          padding: 25,
          paddingTop: 70,
          justifyContent: "center",
        }}
      >
        <Pressable onPress={() => r.back()}>
          <Text>‹ Back</Text>
        </Pressable>
        <Text style={{ fontSize: 32, fontWeight: "700", marginTop: 25 }}>
          {sent
            ? "Check your inbox"
            : signup
              ? "Create your account"
              : "Welcome back"}
        </Text>
        <Text style={{ color: colors.inkSoft, marginVertical: 14 }}>
          Save your reading and pick up where you left off.
        </Text>
        <Controller
          control={control}
          name="email"
          render={({ field }) => (
            <TextInput
              value={field.value}
              onChangeText={field.onChange}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="Email address"
              style={{
                minHeight: 52,
                backgroundColor: "#fff",
                padding: 14,
                borderRadius: radius.md,
              }}
            />
          )}
        />
        {errors.email && (
          <Text style={{ color: colors.clay }}>{errors.email.message}</Text>
        )}
        <Button
          title="Continue with email"
          onPress={handleSubmit(() => setSent(true))}
        />
        <Button
          title="Continue with Google"
          secondary
          onPress={() => setSent(true)}
        />
        <Button
          title="Continue with Apple"
          secondary
          onPress={() => setSent(true)}
        />
        <Pressable onPress={() => setSignup(!signup)}>
          <Text
            style={{ textAlign: "center", color: colors.moss, padding: 14 }}
          >
            {signup ? "Sign in" : "Create an account"}
          </Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}
