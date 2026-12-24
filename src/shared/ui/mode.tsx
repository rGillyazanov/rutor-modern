import { AnimateUIProvider } from "@animate-ui/react/provider";
import { createContext, createElement, useContext } from "react";
import type { ComponentType, ReactNode } from "react";

const AnimatedUI = createContext(false);
const UITheme = createContext("light");

export function UIEngineProvider({
  animated,
  theme = "light",
  children,
}: {
  animated: boolean;
  theme?: string;
  children: ReactNode;
}) {
  return (
    <AnimatedUI.Provider value={animated}>
      <UITheme.Provider value={theme}>
        <AnimateUIProvider reducedMotion="user">{children}</AnimateUIProvider>
      </UITheme.Provider>
    </AnimatedUI.Provider>
  );
}

export function useUITheme(): string {
  return useContext(UITheme);
}

export function useAnimatedUI(): boolean {
  return useContext(AnimatedUI);
}

// Animate UI preserves the Base UI component API, including generic props and refs.
// Keep the original public component type when choosing its implementation.
export function modeComponent<T>(classic: T, animated: unknown): T {
  function ModeComponent(props: object) {
    const component = useAnimatedUI() ? animated : classic;
    return createElement(component as ComponentType<object>, props);
  }
  return ModeComponent as unknown as T;
}
