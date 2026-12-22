import React from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { Pressable, Text } from "react-native";
test("quiz gives feedback after a choice", async () => {
  const C = () => {
    const [answered, set] = React.useState(false);
    return (
      <>
        <Pressable onPress={() => set(true)}>
          <Text>Answer</Text>
        </Pressable>
        {answered && <Text>That’s right</Text>}
      </>
    );
  };
  await render(<C />);
  await fireEvent.press(screen.getByText("Answer"));
  expect(screen.getByText("That’s right")).toBeTruthy();
});
