// src/components/settings/DisplaySection.tsx
//
// How dates and phone numbers are written. Each row opens a picker with an example of
// every format.

import React, { useState } from "react";
import { DATE_FORMAT_OPTIONS, type DateFormatOption } from "../../utils/dateFormat";
import { PHONE_FORMAT_OPTIONS, type PhoneFormatOption } from "../../utils/phoneFormat";
import * as preferences from "../../utils/preferences";
import OptionSheet from "../ui/OptionSheet";
import { SettingsGroup, SettingRow } from "./SettingRows";

interface DisplaySectionProps {
  showToast: (message: string, type: "success" | "error" | "info" | "warning") => void;
}

const DATE_CHOICES = DATE_FORMAT_OPTIONS.map((option) => ({
  id: option.id,
  label: option.example,
  detail: option.label,
  icon: "calendar-outline",
}));

const PHONE_CHOICES = PHONE_FORMAT_OPTIONS.map((option) => ({
  id: option.id,
  label: option.example,
  detail: option.label,
  icon: "call-outline",
}));

export default function DisplaySection({ showToast }: DisplaySectionProps) {
  const dateFormat = preferences.usePreference(preferences.dateFormat);
  const phoneFormat = preferences.usePreference(preferences.phoneFormat);
  const [picker, setPicker] = useState<"date" | "phone" | null>(null);

  const handleDateFormatChange = (format: DateFormatOption) => {
    preferences.dateFormat.set(format);
    showToast("Date format updated", "success");
  };

  const handlePhoneFormatChange = (format: PhoneFormatOption) => {
    preferences.phoneFormat.set(format);
    showToast("Phone format updated", "success");
  };

  const dateExample = DATE_FORMAT_OPTIONS.find((o) => o.id === dateFormat)?.example;
  const phoneExample = PHONE_FORMAT_OPTIONS.find((o) => o.id === phoneFormat)?.example;

  return (
    <SettingsGroup title="Formats">
      <SettingRow
        icon="calendar-outline"
        title="Dates"
        value={dateExample}
        onPress={() => setPicker("date")}
      />
      <SettingRow
        icon="call-outline"
        title="Phone numbers"
        value={phoneExample}
        onPress={() => setPicker("phone")}
      />

      <OptionSheet
        visible={picker === "date"}
        title="Date format"
        options={DATE_CHOICES}
        selected={dateFormat}
        onSelect={handleDateFormatChange}
        onClose={() => setPicker(null)}
      />
      <OptionSheet
        visible={picker === "phone"}
        title="Phone format"
        options={PHONE_CHOICES}
        selected={phoneFormat}
        onSelect={handlePhoneFormatChange}
        onClose={() => setPicker(null)}
      />
    </SettingsGroup>
  );
}
