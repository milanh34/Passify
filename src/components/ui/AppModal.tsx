// src/components/ui/AppModal.tsx

import React from "react";
import { Modal, type ModalProps } from "react-native";
import { useReduceMotion } from "../../utils/useReduceMotion";

/** React Native's Modal, which opens without moving when animations are off. */
export default function AppModal({ animationType, ...props }: ModalProps) {
  const still = useReduceMotion();
  return <Modal {...props} animationType={still ? "none" : animationType} />;
}
