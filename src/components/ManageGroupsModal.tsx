// src/components/ManageGroupsModal.tsx

import React, { useState, useMemo } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../themes/hooks/useAppTheme";
import { useDb } from "../context/DbContext";
import DeleteModal from "./DeleteModal";
import { DEFAULT_GROUP_LABELS } from "../utils/platformGroups";

interface ManageGroupsModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function ManageGroupsModal({ visible, onClose }: ManageGroupsModalProps) {
  const theme = useAppTheme();
  const { customGroups, addCustomGroup, updateCustomGroup, deleteCustomGroup } = useDb();

  const [newGroupName, setNewGroupName] = useState("");
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

  const allGroups = useMemo(() => {
    const defaults = Object.entries(DEFAULT_GROUP_LABELS).map(([key, name]) => ({
      id: `default:${key}`,
      name,
      isDefault: true,
      count: null,
    }));

    const customs = customGroups.map((g) => ({
      id: g.id,
      name: g.name,
      isDefault: false,
      count: g.assignedPlatforms.length,
    }));

    return [...defaults, ...customs];
  }, [customGroups]);

  const handleAddGroup = () => {
    if (newGroupName.trim().length > 0) {
      addCustomGroup(newGroupName);
      setNewGroupName("");
    }
  };

  const saveEdit = () => {
    if (editingGroupId && editingName.trim().length > 0) {
      updateCustomGroup(editingGroupId, editingName);
    }
    setEditingGroupId(null);
    setEditingName("");
  };

  const confirmDelete = () => {
    if (deleteTarget) {
      deleteCustomGroup(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.overlay}
      >
        <View
          style={[
            styles.modalContent,
            {
              backgroundColor: theme.colors.surface,
              borderRadius: theme.shapes.radiusLg,
              ...(theme.shadows?.lg || {}),
            },
          ]}
        >
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Manage Groups</Text>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={theme.colors.textMuted} />
            </Pressable>
          </View>

          <View style={styles.createSection}>
            <TextInput
              value={newGroupName}
              onChangeText={setNewGroupName}
              placeholder="New Custom Group"
              placeholderTextColor={theme.colors.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: theme.colors.background,
                  borderColor: theme.colors.surfaceBorder,
                  color: theme.colors.textPrimary,
                  borderRadius: theme.components.input.radius,
                },
              ]}
              onSubmitEditing={handleAddGroup}
            />
            <Pressable
              onPress={handleAddGroup}
              style={[
                styles.addButton,
                {
                  backgroundColor: theme.colors.buttonPrimary,
                  borderRadius: theme.shapes.radiusMd,
                },
              ]}
            >
              <Ionicons name="add" size={20} color={theme.colors.textInverse} />
            </Pressable>
          </View>

          <FlatList
            keyboardShouldPersistTaps="handled"
            data={allGroups}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <View style={[styles.groupItem, { borderBottomColor: theme.colors.surfaceBorder }]}>
                {editingGroupId === item.id ? (
                  <View style={styles.editingRow}>
                    <TextInput
                      value={editingName}
                      onChangeText={setEditingName}
                      autoFocus
                      style={[
                        styles.editInput,
                        {
                          backgroundColor: theme.colors.background,
                          color: theme.colors.textPrimary,
                          borderColor: theme.colors.accent,
                          borderRadius: theme.shapes.radiusSm,
                        },
                      ]}
                      onSubmitEditing={saveEdit}
                    />
                    <Pressable onPress={saveEdit} style={styles.actionBtn}>
                      <Ionicons name="checkmark-circle" size={24} color={theme.colors.accent} />
                    </Pressable>
                  </View>
                ) : (
                  <>
                    <View style={styles.groupInfo}>
                      <View style={styles.groupNameRow}>
                        <Text style={[styles.groupName, { color: theme.colors.textPrimary }]}>
                          {item.name}
                        </Text>
                        {item.isDefault && (
                          <Ionicons
                            name="shield-checkmark"
                            size={14}
                            color={theme.colors.textMuted}
                          />
                        )}
                      </View>
                      <Text style={[styles.platformCount, { color: theme.colors.textMuted }]}>
                        {item.isDefault
                          ? "Built-in Category"
                          : `${item.count} platform${item.count !== 1 ? "s" : ""}`}
                      </Text>
                    </View>

                    <View style={styles.actions}>
                      {!item.isDefault && (
                        <>
                          <Pressable
                            onPress={() => {
                              setEditingGroupId(item.id);
                              setEditingName(item.name);
                            }}
                            style={styles.actionBtn}
                          >
                            <Ionicons name="pencil" size={20} color={theme.colors.textSecondary} />
                          </Pressable>
                          <Pressable
                            onPress={() => setDeleteTarget({ id: item.id, name: item.name })}
                            style={styles.actionBtn}
                          >
                            <Ionicons name="trash" size={20} color={theme.colors.error} />
                          </Pressable>
                        </>
                      )}
                    </View>
                  </>
                )}
              </View>
            )}
          />
        </View>
      </KeyboardAvoidingView>

      <DeleteModal
        visible={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Group?"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? Platforms inside it will safely fall back to their default groups.`}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: {
    padding: 24,
    maxHeight: "80%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
  },
  closeButton: { padding: 4 },
  createSection: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    paddingHorizontal: 16,
    height: 48,
  },
  addButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  listContent: {
    paddingBottom: 20,
  },
  groupItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  groupInfo: { flex: 1 },
  groupNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  groupName: {
    fontSize: 16,
    fontWeight: "600",
  },
  platformCount: {
    fontSize: 12,
    marginTop: 2,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: { padding: 6 },
  editingRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  editInput: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    paddingHorizontal: 10,
  },
});
