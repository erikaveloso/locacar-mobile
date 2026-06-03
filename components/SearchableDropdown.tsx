import React from "react";
import { StyleSheet } from "react-native";
import { Dropdown } from "react-native-element-dropdown";

interface Item {
  label: string;
  value: string;
}

interface Props {
  data: Item[];
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}

export default function SearchableDropdown({
  data,
  value,
  placeholder,
  onChange,
}: Props) {
  return (
    <Dropdown
      style={styles.dropdown}
      placeholderStyle={styles.placeholder}
      selectedTextStyle={styles.selectedText}
      inputSearchStyle={styles.search}
      data={data}
      search
      maxHeight={300}
      labelField="label"
      valueField="value"
      placeholder={placeholder}
      searchPlaceholder="Digite para pesquisar..."
      value={value}
      onChange={(item) => onChange(item.value)}
    />
  );
}

const styles = StyleSheet.create({
  dropdown: {
    backgroundColor: "rgba(95,95,95,0.10)",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(180,180,180,0.30)",
  },

  placeholder: {
    color: "#9CA3AF",
  },

  selectedText: {
    color: "#2A2A2A",
  },

  search: {
    borderRadius: 10,
  },
});