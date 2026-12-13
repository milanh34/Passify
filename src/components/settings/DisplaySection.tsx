// src/components/settings/DisplaySection.tsx
//
// How dates and phone numbers are written. Each row opens a picker with an example of
// every format.

import React, { useState, useEffect } from "react";
import {
  getDateFormat,
  setDateFormat,
  DateFormatOption,
  DATE_FORMAT_OPTIONS,
} from "../../utils/dateFormat";
import {
  getPhoneFormat,
  setPhoneFormat,
  PhoneFormatOption,
  PHONE_FORMAT_OPTIONS,
} from "../../utils/phoneFormat";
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
  const [dateFormat, setDateFormatState] = useState<DateFormatOption>("DD/MM/YYYY");
  const [phoneFormat, setPhoneFormatState] = useState<PhoneFormatOption>("PLAIN");
  const [picker, setPicker] = useState<"date" | "phone" | null>(null);

  useEffect(() => {
    getDateFormat().then(setDateFormatState);
    getPhoneFormat().then(setPhoneFormatState);
  }, []);

  const handleDateFormatChange = async (format: DateFormatOption) => {
    await setDateFormat(format);
    setDateFormatState(format);
    showToast("Date format updated", "success");
  };

  const handlePhoneFormatChange = async (format: PhoneFormatOption) => {
    await setPhoneFormat(format);
    setPhoneFormatState(format);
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
