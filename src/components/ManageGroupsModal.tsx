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
import { DEFAULT_GROUP_LABELS, getPlatformName } from "../utils/platformGroups";
import { haptics } from "../utils/haptics";

interface ManageGroupsModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function ManageGroupsModal({ visible, onClose }: ManageGroupsModalProps) {
  const theme = useAppTheme();
  const {
    database,
    customGroups,
    addCustomGroup,
    updateCustomGroup,
    deleteCustomGroup,
    setGroupPlatforms,
  } = useDb();

  const [newGroupName, setNewGroupName] = useState("");
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  // The group whose platforms are being chosen, and the choice so far.
  const [membersGroupId, setMembersGroupId] = useState<string | null>(null);
  const [draftMembers, setDraftMembers] = useState<string[]>([]);

  const allPlatforms = useMemo(
    () =>
      Object.keys(database)
        .map((key) => ({ key, name: getPlatformName(key, database[key]) }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [database]
  );
  const membersGroup = customGroups.find((g) => g.id === membersGroupId) ?? null;

  const openMembers = (groupId: string) => {
    const group = customGroups.find((g) => g.id === groupId);
    setDraftMembers(group ? group.assignedPlatforms : []);
    setMembersGroupId(groupId);
  };

  const toggleMember = (key: string) => {
    haptics.selection();
    setDraftMembers((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const saveMembers = () => {
    if (membersGroupId) {
      // Keep members whose platform no longer exists out of the saved list.
      setGroupPlatforms(
        membersGroupId,
        draftMembers.filter((k) => database[k])
      );
      haptics.success();
    }
    setMembersGroupId(null);
  };

  const handleClose = () => {
    setMembersGroupId(null);
    onClose();
  };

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
      const id = addCustomGroup(newGroupName);
      setNewGroupName("");
      // Go straight to choosing what goes in it.
      setDraftMembers([]);
      setMembersGroupId(id);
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
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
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
            {membersGroup && (
              <Pressable
                onPress={() => setMembersGroupId(null)}
                style={styles.closeButton}
                accessibilityLabel="Back to groups"
              >
                <Ionicons name="chevron-back" size={24} color={theme.colors.textPrimary} />
              </Pressable>
            )}
            <Text
              numberOfLines={1}
              style={[
                styles.title,
                { color: theme.colors.textPrimary, fontFamily: theme.typography.fontDisplay },
              ]}
            >
              {membersGroup ? membersGroup.name : "Groups"}
            </Text>
            <Pressable onPress={handleClose} style={styles.closeButton} accessibilityLabel="Close">
              <Ionicons name="close" size={24} color={theme.colors.textMuted} />
            </Pressable>
          </View>

          {membersGroup ? (
            <>
              <View style={styles.membersBar}>
                <Text
                  style={[
                    styles.membersHint,
                    { color: theme.colors.textMuted, fontFamily: theme.typography.fontRegular },
                  ]}
                >
                  {draftMembers.length} of {allPlatforms.length} selected. A platform can be in
                  several groups.
                </Text>
                <Pressable
                  onPress={() =>
                    setDraftMembers(
                      draftMembers.length === allPlatforms.length
                        ? []
                        : allPlatforms.map((p) => p.key)
                    )
                  }
                  hitSlop={8}
                >
                  <Text
                    style={{
                      color: theme.colors.accent,
                      fontFamily: theme.typography.fontBold,
                      fontSize: 13,
                    }}
                  >
                    {draftMembers.length === allPlatforms.length ? "Clear" : "Select all"}
                  </Text>
                </Pressable>
              </View>
              <FlatList
                data={allPlatforms}
                keyExtractor={(item) => item.key}
                showsVerticalScrollIndicator={false}
                style={styles.membersList}
                ListEmptyComponent={
                  <Text
                    style={[
                      styles.membersHint,
                      { color: theme.colors.textMuted, fontFamily: theme.typography.fontRegular },
                    ]}
                  >
                    Add a platform first, then put it in this group.
                  </Text>
                }
                renderItem={({ item }) => {
                  const checked = draftMembers.includes(item.key);
                  return (
                    <Pressable
                      onPress={() => toggleMember(item.key)}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked }}
                      style={[styles.memberRow, { borderBottomColor: theme.colors.surfaceBorder }]}
                    >
                      <Ionicons
                        name={checked ? "checkbox" : "square-outline"}
                        size={22}
                        color={checked ? theme.colors.accent : theme.colors.textMuted}
                      />
                      <Text
                        style={[
                          styles.memberName,
                          {
                            color: theme.colors.textPrimary,
                            fontFamily: checked
                              ? theme.typography.fontBold
                              : theme.typography.fontRegular,
                          },
                        ]}
                      >
                        {item.name}
                      </Text>
                    </Pressable>
                  );
                }}
              />
              <Pressable
                onPress={saveMembers}
                style={[
                  styles.saveButton,
                  {
                    backgroundColor: theme.colors.buttonPrimary,
                    borderRadius: theme.components.button.radius,
                  },
                ]}
              >
                <Text
                  style={{
                    color: theme.colors.onAccent,
                    fontFamily: theme.typography.fontBold,
                    fontSize: 15,
                  }}
                >
                  Save group
                </Text>
              </Pressable>
            </>
          ) : (
            <>
              <View style={styles.createSection}>
                <TextInput
                  value={newGroupName}
                  onChangeText={setNewGroupName}
                  placeholder="New group name"
                  placeholderTextColor={theme.colors.textMuted}
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.colors.background,
                      borderColor: theme.colors.surfaceBorder,
                      color: theme.colors.textPrimary,
                      fontFamily: theme.typography.fontRegular,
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
                  <Ionicons name="add" size={20} color={theme.colors.onAccent} />
                </Pressable>
              </View>

              <FlatList
                keyboardShouldPersistTaps="handled"
                data={allGroups}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => (
                  <View
                    style={[styles.groupItem, { borderBottomColor: theme.colors.surfaceBorder }]}
                  >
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
                        <Pressable
                          style={styles.groupInfo}
                          disabled={item.isDefault}
                          onPress={() => openMembers(item.id)}
                          accessibilityHint={item.isDefault ? undefined : "Choose its platforms"}
                        >
                          <View style={styles.groupNameRow}>
                            <Text
                              style={[
                                styles.groupName,
                                {
                                  color: theme.colors.textPrimary,
                                  fontFamily: theme.typography.fontBold,
                                },
                              ]}
                            >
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
                          <Text
                            style={[
                              styles.platformCount,
                              {
                                color: theme.colors.textMuted,
                                fontFamily: theme.typography.fontRegular,
                              },
                            ]}
                          >
                            {item.isDefault
                              ? "Built-in category"
                              : `${item.count} platform${item.count !== 1 ? "s" : ""} · Tap to choose`}
                          </Text>
                        </Pressable>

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
                                <Ionicons
                                  name="pencil"
                                  size={20}
                                  color={theme.colors.textSecondary}
                                />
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
            </>
          )}
        </View>
      </KeyboardAvoidingView>

      <DeleteModal
        visible={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Group?"
        description={`Delete the group "${deleteTarget?.name}"? Its platforms and accounts stay; they just leave this group.`}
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
    flex: 1,
    fontSize: 20,
  },
  membersBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 8,
  },
  membersHint: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
  },
  membersList: {
    flexGrow: 0,
  },
  memberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  memberName: {
    flex: 1,
    fontSize: 15,
  },
  saveButton: {
    marginTop: 16,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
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
