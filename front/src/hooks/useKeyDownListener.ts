import { useEffect, useRef } from "react";

export const useKeyDownListener = (requiredKeySets: string[][], callback: () => void) => {
  const pressedKeysRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      pressedKeysRef.current.add(event.key);
      const allKeysPressed = requiredKeySets.some((keySet) => keySet.every((key) => pressedKeysRef.current.has(key)));
      if (allKeysPressed) {
        callback();
        pressedKeysRef.current.delete(event.key);
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      pressedKeysRef.current.delete(event.key);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [requiredKeySets, callback]);
};
