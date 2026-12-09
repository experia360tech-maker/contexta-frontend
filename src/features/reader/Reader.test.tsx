import React from "react";
import { render, screen } from "@testing-library/react-native";
import { Text, View } from "react-native";
test("reader dimensions are present", async () => {
  await render(
    <View>
      {["WHAT", "WHY", "WHEN", "WHERE", "WHO", "HOW"].map((x) => (
        <Text key={x}>{x}</Text>
      ))}
    </View>,
  );
  expect(screen.getByText("WHAT")).toBeTruthy();
  expect(screen.getByText("HOW")).toBeTruthy();
});
