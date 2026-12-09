import React from "react";
import { Redirect } from "expo-router";
import { HOME_ROUTE } from "@/core/navigation/routes";

export default function Index() {
  return <Redirect href={HOME_ROUTE} />;
}
