// app/(tabs)/index.tsx

import React, { useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Platform,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { MotiView } from "../../src/lib/moti";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../src/context/ThemeContext";
import { useDb } from "../../src/context/DbContext";
import { useAuth } from "../../src/context/AuthContext";
import { useInactivityTracker } from "../../src/utils/inactivityTracker";
import { useAppTheme, type AppThemeValues } from "../../src/themes/hooks/useAppTheme";
import { getListLayout, headingText, headingShadow } from "../../src/themes/layouts";
import FAB from "../../src/components/FAB";
import IconButton from "../../src/components/IconButton";
import { useTabBarSpace } from "../../src/components/tabBarLayout";
import DeleteModal from "../../src/components/DeleteModal";
import Toast from "../../src/components/Toast";
import SearchBar from "../../src/components/SearchBar";
import GroupBar from "../../src/components/GroupBar";
import { ScrambleText, TickRule } from "../../src/components/art/duel/DuelKit";
import { Nixie } from "../../src/components/art/natsu/SeasideKit";
import { requestGroup } from "../../src/utils/pendingGroup";
import SortModal from "../../src/components/SortModal";
import PlatformIcon from "../../src/components/PlatformIcon";
import PlatformTile from "../../src/components/PlatformTile";
import ThemedPlatform, { hasThemedPlatform } from "../../src/components/platforms/ThemedPlatform";
import { popColor } from "../../src/themes/pop";
import PlatformFormModal, { PlatformFormResult } from "../../src/components/PlatformFormModal";
import ManageGroupsModal from "../../src/components/ManageGroupsModal";
import { TourTarget } from "../../src/tour/TourContext";
import { toTitleCase } from "@/src/utils/transferParser";
import { searchPlatforms, debounce } from "../../src/utils/searchFilter";
import {
  sortPlatforms,
  SortOption,
  type Platform as SortablePlatform,
} from "../../src/utils/sortPlatforms";
import {
  getPrivacyModeSettings,
  PrivacyModeSettings,
  updatePrivacyModeSettings,
} from "../../src/utils/privacyMode";
import {
  getGroupSortOrder,
  getPlatformGroupLabel,
  getPlatformGroupLabels,
  PLATFORM_VIEW_MODE_KEY,
  PlatformViewMode,
} from "../../src/utils/platformGroups";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { log } from "@/src/utils/logger";

const SORT_PREFERENCE_KEY = "@PM:sort_preference";

type PlatformRow =
  | { type: "group"; group: string; count: number }
  | { type: "platform"; platform: SortablePlatform; group?: string }
  // Pop only: one or two platforms side by side, and how many came before them.
  | { type: "tiles"; platforms: SortablePlatform[]; group?: string; start: number };

/** Lays platforms out as tiles: one across the full width, then two rows of two, and so on. */
function toTileRows(rows: PlatformRow[]): PlatformRow[] {
  const result: PlatformRow[] = [];
  let run: SortablePlatform[] = [];
  let group: string | undefined;
  let start = 0;

  const flush = () => {
    let taken = 0;
    for (let row = 0; taken < run.length; row++) {
      const platforms = run.slice(taken, taken + (row % 3 === 0 ? 1 : 2));
      result.push({ type: "tiles", platforms, group, start: start + taken });
      taken += platforms.length;
    }
    start += run.length;
    run = [];
  };

  for (const row of rows) {
    if (row.type === "platform") {
      group = row.group;
      run.push(row.platform);
    } else {
      flush();
      result.push(row);
    }
  }
  flush();
  return result;
}

export default function ManageScreen() {
  const { fontsLoaded } = useTheme();
  const theme = useAppTheme();
  const tabBarSpace = useTabBarSpace();
  const list = getListLayout(theme);
  const router = useRouter();
  const {
    database,
    platformsMetadata,
    customGroups,
    setPlatformGroups,
    updatePlatformCategory,
    isDbLoading,
    addPlatform,
    updatePlatformName,
    updatePlatformIcon,
    deletePlatform,
  } = useDb();
  const insets = useSafeAreaInsets();

  const { isAuthEnabled } = useAuth();
  const { updateActivity } = useInactivityTracker(isAuthEnabled);

  const [animationKey, setAnimationKey] = useState(0);

  const [platformModal, setPlatformModal] = useState<{
    visible: boolean;
    editing?: { key: string; name: string; icon?: string | null; iconColor?: string | null };
  }>({ visible: false });
  const [deleteModal, setDeleteModal] = useState<{
    visible: boolean;
    item?: any;
  }>({ visible: false });

  const [manageGroupsModalVisible, setManageGroupsModalVisible] = useState(false);
  // The group chosen in the group bar; null shows every platform.
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);

  const [selectedPlatforms, setSelectedPlatforms] = useState<Set<string>>(new Set());
  const [isSelectionMode, setIsSelectionMode] = useState(false);

  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error" | "info" | "warning">("success");

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  const [sortOption, setSortOption] = useState<SortOption>("recent");
  const [sortModalVisible, setSortModalVisible] = useState(false);
  const [privacySettings, setPrivacySettings] = useState<PrivacyModeSettings | null>(null);
  const [viewMode, setViewMode] = useState<PlatformViewMode>("ungrouped");
  const [refreshing, setRefreshing] = useState(false);

  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());

  useFocusEffect(
    useCallback(() => {
      setAnimationKey((prev) => prev + 1);

      const loadSortPreference = async () => {
        try {
          const saved = await AsyncStorage.getItem(SORT_PREFERENCE_KEY);
          if (saved) {
            setSortOption(saved as SortOption);
          }
        } catch (error) {
          log.error("Failed to load sort preference:", error);
        }
      };
      loadSortPreference();

      getPrivacyModeSettings().then(setPrivacySettings);
      AsyncStorage.getItem(PLATFORM_VIEW_MODE_KEY).then((saved) => {
        if (saved === "grouped" || saved === "ungrouped") {
          setViewMode(saved);
        }
      });

      setIsSelectionMode(false);
      setSelectedPlatforms(new Set());

      if (isAuthEnabled) {
        updateActivity();
      }
    }, [isAuthEnabled, updateActivity])
  );

  const debouncedSetQuery = useMemo(
    () =>
      debounce((query: string) => {
        setDebouncedQuery(query);
      }, 300),
    []
  );

  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    debouncedSetQuery(text);
    if (isAuthEnabled) {
      updateActivity();
    }
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setDebouncedQuery("");
    if (isAuthEnabled) {
      updateActivity();
    }
  };

  const handleSortSelect = async (option: SortOption) => {
    setSortOption(option);
    try {
      await AsyncStorage.setItem(SORT_PREFERENCE_KEY, option);
    } catch (error) {
      log.error("Failed to save sort preference:", error);
    }
    if (isAuthEnabled) {
      updateActivity();
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    handleClearSearch();
    setIsSelectionMode(false);
    setSelectedPlatforms(new Set());
    await new Promise((resolve) => setTimeout(resolve, 500));
    setRefreshing(false);
    if (isAuthEnabled) {
      updateActivity();
    }
  };

  const showToastMessage = (
    message: string,
    type: "success" | "error" | "info" | "warning" = "success"
  ) => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const platforms = useMemo(() => {
    return Object.keys(database).map((key) => {
      const accounts = database[key];
      const platformName =
        accounts.length > 0 && accounts[0].platform
          ? accounts[0].platform
          : toTitleCase(key.replace(/_/g, " "));
      return {
        key,
        name: platformName,
        count: accounts.length,
        createdAt: platformsMetadata?.[key]?.createdAt || 0,
        icon: platformsMetadata?.[key]?.icon || null,
        iconColor: platformsMetadata?.[key]?.iconColor || null,
      };
    });
  }, [database, platformsMetadata]);

  const searchResults = useMemo(() => {
    return searchPlatforms(platforms, database, debouncedQuery);
  }, [platforms, database, debouncedQuery]);

  // A group that was deleted while chosen simply stops filtering.
  const activeGroup = customGroups.find((group) => group.id === activeGroupId) ?? null;

  const sortedPlatforms = useMemo(() => {
    const members = activeGroup ? new Set(activeGroup.assignedPlatforms) : null;
    const platformsToSort = searchResults
      .map((result) => result.platform)
      .filter((platform) => !members || members.has(platform.key));
    return sortPlatforms(platformsToSort, sortOption, platformsMetadata);
  }, [searchResults, sortOption, platformsMetadata, activeGroup]);

  const openGroupIn = (action: "encode" | "export", groupId: string) => {
    requestGroup(action, groupId);
    router.navigate(action === "encode" ? "/encoder" : "/transfer");
  };

  const platformRows = useMemo((): PlatformRow[] => {
    if (viewMode === "ungrouped") {
      return sortedPlatforms.map((platform) => ({ type: "platform" as const, platform }));
    }

    const groups = new Map<string, typeof sortedPlatforms>();
    sortedPlatforms.forEach((platform) => {
      const override = platformsMetadata[platform.key]?.categoryOverride;
      // A platform in several groups is listed under each of them.
      getPlatformGroupLabels(
        platform.key,
        platform.name,
        platform.icon,
        customGroups,
        override
      ).forEach((group) => groups.set(group, [...(groups.get(group) || []), platform]));
    });

    return Array.from(groups.entries())
      .sort(
        ([a], [b]) =>
          getGroupSortOrder(a, customGroups) - getGroupSortOrder(b, customGroups) ||
          a.localeCompare(b)
      )
      .flatMap(([group, platforms]) => {
        const isCollapsed = collapsedGroups.has(group);
        const groupHeader = { type: "group" as const, group, count: platforms.length };

        if (isCollapsed) {
          return [groupHeader];
        }

        return [
          groupHeader,
          ...platforms.map((platform) => ({ type: "platform" as const, platform, group })),
        ];
      });
  }, [sortedPlatforms, viewMode, customGroups, platformsMetadata, collapsedGroups]);

  const searchMatchMap = useMemo(() => {
    const map = new Map<string, { matchType: "platform" | "account"; matchedAccounts?: any[] }>();
    searchResults.forEach((result) => {
      map.set(result.platform.key, {
        matchType: result.matchType,
        matchedAccounts: result.matchedAccounts,
      });
    });
    return map;
  }, [searchResults]);

  const toggleGroup = (groupName: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupName)) {
        next.delete(groupName);
      } else {
        next.add(groupName);
      }
      return next;
    });
  };

  const toggleAllGroups = () => {
    if (collapsedGroups.size > 0) {
      setCollapsedGroups(new Set());
    } else {
      const allGroups = new Set<string>();
      sortedPlatforms.forEach((platform) => {
        const override = platformsMetadata[platform.key]?.categoryOverride;
        getPlatformGroupLabels(
          platform.key,
          platform.name,
          platform.icon,
          customGroups,
          override
        ).forEach((group) => allGroups.add(group));
      });
      setCollapsedGroups(allGroups);
    }
  };

  const togglePrivacyMode = async () => {
    const next = await updatePrivacyModeSettings({
      publicModeEnabled: !(privacySettings?.publicModeEnabled ?? false),
    });
    setPrivacySettings(next);
  };

  const toggleViewMode = async () => {
    const nextMode: PlatformViewMode = viewMode === "grouped" ? "ungrouped" : "grouped";
    setViewMode(nextMode);
    await AsyncStorage.setItem(PLATFORM_VIEW_MODE_KEY, nextMode);
  };

  const savePlatform = (data: PlatformFormResult) => {
    const name = data.name?.trim();
    if (!name) return;

    let targetKey = "";

    if (platformModal.editing) {
      targetKey = name.toLowerCase().replace(/\s+/g, "_");
      if (!updatePlatformName(platformModal.editing.key, name)) {
        // Another platform has this name: stop, so its icon and group are not changed.
        showToastMessage(`A platform named "${name}" already exists`, "error");
        return;
      }

      if (data.icon !== undefined || data.iconColor !== undefined) {
        setTimeout(() => {
          updatePlatformIcon(targetKey, data.icon || null, data.iconColor || null);
        }, 0);
      }
      showToastMessage("Platform updated successfully");
    } else {
      targetKey = name.toLowerCase().replace(/\s+/g, "_");
      addPlatform(name, name, { icon: data.icon, iconColor: data.iconColor });
      showToastMessage("Platform added successfully");
    }

    setTimeout(() => {
      setPlatformGroups(targetKey, data.groupIds);
      updatePlatformCategory(targetKey, data.category);
    }, 50);

    setPlatformModal({ visible: false });
    if (isAuthEnabled) {
      updateActivity();
    }
  };

  const handleLongPress = (platformKey: string) => {
    setIsSelectionMode(true);
    setSelectedPlatforms(new Set([platformKey]));
    if (isAuthEnabled) {
      updateActivity();
    }
  };

  const handlePlatformPress = (platformKey: string, platformName: string) => {
    if (isAuthEnabled) {
      updateActivity();
    }

    if (!isSelectionMode) {
      const matchInfo = searchMatchMap.get(platformKey);
      const hasMatchedAccounts =
        debouncedQuery.trim() &&
        matchInfo?.matchType === "account" &&
        matchInfo.matchedAccounts &&
        matchInfo.matchedAccounts.length > 0;

      if (hasMatchedAccounts) {
        const matchedIds = matchInfo.matchedAccounts!.map((acc) => acc.id);
        router.push({
          pathname: "/accounts",
          params: {
            platform: platformName,
            key: platformKey,
            matchedAccountIds: JSON.stringify(matchedIds),
            searchQuery: debouncedQuery,
          },
        });
      } else {
        router.push({
          pathname: "/accounts",
          params: { platform: platformName, key: platformKey },
        });
      }
    } else {
      setSelectedPlatforms((prev) => {
        const newSet = new Set(prev);
        if (newSet.has(platformKey)) {
          newSet.delete(platformKey);
        } else {
          newSet.add(platformKey);
        }
        if (newSet.size === 0) {
          setIsSelectionMode(false);
        }
        return newSet;
      });
    }
  };

  const selectAllPlatforms = () => {
    const allKeys = sortedPlatforms.map((p) => p.key);
    setSelectedPlatforms(new Set(allKeys));
    if (isAuthEnabled) {
      updateActivity();
    }
  };

  const deselectAllPlatforms = () => {
    setSelectedPlatforms(new Set());
    setIsSelectionMode(false);
    if (isAuthEnabled) {
      updateActivity();
    }
  };

  const handleDeleteSelected = () => {
    setDeleteModal({
      visible: true,
      item: {
        type: "multiple",
        keys: Array.from(selectedPlatforms),
        count: selectedPlatforms.size,
      },
    });
    if (isAuthEnabled) {
      updateActivity();
    }
  };

  const exitSelectionMode = () => {
    setIsSelectionMode(false);
    setSelectedPlatforms(new Set());
    if (isAuthEnabled) {
      updateActivity();
    }
  };

  const openPlatformEditor = (platform: SortablePlatform) => {
    setPlatformModal({ visible: true, editing: platform });
    if (isAuthEnabled) updateActivity();
  };

  const confirmPlatformDelete = (platform: SortablePlatform) => {
    setDeleteModal({ visible: true, item: platform });
    if (isAuthEnabled) updateActivity();
  };

  const executeDelete = () => {
    if (deleteModal.item?.type === "multiple") {
      const count = deleteModal.item.count;
      deleteModal.item.keys.forEach((key: string) => {
        deletePlatform(key);
      });
      exitSelectionMode();
      showToastMessage(`Successfully deleted ${count} platform(s)`, "success");
    } else if (deleteModal.item?.key) {
      deletePlatform(deleteModal.item.key);
      showToastMessage("Platform deleted successfully", "success");
    }
    setDeleteModal({ visible: false });
    if (isAuthEnabled) {
      updateActivity();
    }
  };

  if (isDbLoading || !fontsLoaded) {
    return (
      <View
        style={[
          styles.root,
          {
            paddingTop: insets.top,
            justifyContent: "center",
            alignItems: "center",
          },
        ]}
      >
        <ActivityIndicator size="large" color={theme.colors.accent} />
      </View>
    );
  }

  const listRows = theme.look.list === "tiles" ? toTileRows(platformRows) : platformRows;
  const platformOrder = new Map(
    platformRows
      .filter((row) => row.type === "platform")
      .map((row, position) => [row.platform.key, position])
  );
  const firstPlatformKey = platformRows.find((row) => row.type === "platform")?.platform.key;
  const editingPlatformKey = platformModal.editing?.key;
  const initialGroupIds = editingPlatformKey
    ? customGroups.filter((g) => g.assignedPlatforms.includes(editingPlatformKey)).map((g) => g.id)
    : [];
  const initialCategory = editingPlatformKey
    ? (platformsMetadata[editingPlatformKey]?.categoryOverride ?? null)
    : null;

  return (
    <View
      style={[
        styles.root,
        {
          paddingTop: insets.top,
          paddingHorizontal: theme.spacing.screenPadding,
        },
      ]}
    >
      <MotiView
        key={animationKey}
        from={{ opacity: 0, translateY: 20 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{
          type: "timing",
          duration: theme.animations.durationNormal,
        }}
        style={{ flex: 1 }}
      >
        <View
          style={[
            styles.headerRow,
            { marginTop: theme.spacing.lg, marginBottom: theme.spacing.lg },
          ]}
        >
          {theme.look.surface === "cut" ? (
            <ScrambleText
              text={headingText(
                theme,
                isSelectionMode ? `${selectedPlatforms.size} Selected` : "Manage"
              )}
              style={[
                styles.title,
                {
                  color: theme.colors.textPrimary,
                  fontFamily: theme.typography.fontDisplay,
                  fontSize: theme.typography.sizeXxl,
                },
              ]}
            />
          ) : (
            <Text
              style={[
                styles.title,
                {
                  color: theme.colors.textPrimary,
                  fontFamily: theme.typography.fontDisplay,
                  fontSize: theme.typography.sizeXxl,
                },
                headingShadow(theme),
              ]}
            >
              {headingText(
                theme,
                isSelectionMode ? `${selectedPlatforms.size} Selected` : "Manage"
              )}
            </Text>
          )}
          {isSelectionMode ? (
            selectedPlatforms.size === sortedPlatforms.length ? (
              <Pressable
                onPress={deselectAllPlatforms}
                style={[
                  styles.selectAllBtn,
                  {
                    borderColor: theme.colors.surfaceBorder,
                    ...theme.surfaces.control,
                    borderRadius: theme.shapes.radiusMd,
                  },
                ]}
                android_ripple={{ color: theme.colors.accentMuted }}
              >
                <Ionicons name="close-circle-outline" size={18} color={theme.colors.accent} />
                <Text
                  style={{
                    color: theme.colors.accent,
                    fontFamily: theme.typography.fontBold,
                    fontSize: theme.typography.sizeMd,
                  }}
                >
                  Deselect All
                </Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={selectAllPlatforms}
                style={[
                  styles.selectAllBtn,
                  {
                    borderColor: theme.colors.surfaceBorder,
                    ...theme.surfaces.control,
                    borderRadius: theme.shapes.radiusMd,
                  },
                ]}
                android_ripple={{ color: theme.colors.accentMuted }}
              >
                <Ionicons name="checkmark-done-outline" size={18} color={theme.colors.accent} />
                <Text
                  style={{
                    color: theme.colors.accent,
                    fontFamily: theme.typography.fontBold,
                    fontSize: theme.typography.sizeMd,
                  }}
                >
                  Select All
                </Text>
              </Pressable>
            )
          ) : (
            <View style={styles.headerActions}>
              <TourTarget id="manage-add">
                <IconButton
                  icon="add"
                  label="Add platform"
                  filled
                  onPress={() => {
                    setPlatformModal({ visible: true });
                    if (isAuthEnabled) {
                      updateActivity();
                    }
                  }}
                />
              </TourTarget>
              <TourTarget id="manage-privacy">
                <IconButton
                  icon={privacySettings?.publicModeEnabled ? "shield-checkmark" : "shield-outline"}
                  label="Privacy mode"
                  active={privacySettings?.publicModeEnabled}
                  onPress={togglePrivacyMode}
                />
              </TourTarget>
              <TourTarget id="manage-settings" onActivate={() => router.push("/settings")}>
                <IconButton
                  icon="settings-outline"
                  label="Settings"
                  onPress={() => router.push("/settings")}
                />
              </TourTarget>
            </View>
          )}
        </View>

        {theme.look.surface === "cut" && (
          <View style={{ marginTop: -8, marginBottom: theme.spacing.md }}>
            <TickRule color={theme.colors.textPrimary} />
          </View>
        )}
        {theme.look.surface === "drawn" && !isSelectionMode && (
          // Natsu: the count glows in nixie tubes, like an old meter on a desk.
          <View style={[styles.nixie, { marginTop: -8, marginBottom: theme.spacing.md }]}>
            <Nixie value={sortedPlatforms.length} digits={3} size={20} />
            <Text
              style={{
                color: theme.colors.textSecondary,
                fontFamily: theme.typography.fontRegular,
                fontSize: theme.typography.sizeSm,
              }}
            >
              {sortedPlatforms.length === 1 ? "platform" : "platforms"}
              {activeGroup ? ` in ${activeGroup.name}` : " in your vault"}
            </Text>
          </View>
        )}

        {!isSelectionMode && (
          <View style={[styles.searchSortRow, { marginBottom: theme.spacing.md }]}>
            <View style={styles.searchContainer}>
              <TourTarget id="manage-search">
                <SearchBar
                  value={searchQuery}
                  onChangeText={handleSearchChange}
                  onClear={handleClearSearch}
                  suggestions={platforms.map((p) => p.name)}
                />
              </TourTarget>
            </View>

            {viewMode === "grouped" && (
              <IconButton
                icon={collapsedGroups.size > 0 ? "expand" : "contract"}
                label={collapsedGroups.size > 0 ? "Expand all groups" : "Collapse all groups"}
                size={theme.components.input.height}
                onPress={toggleAllGroups}
              />
            )}

            <TourTarget id="manage-view">
              <IconButton
                icon={viewMode === "grouped" ? "albums" : "albums-outline"}
                label="Show in groups"
                size={theme.components.input.height}
                active={viewMode === "grouped"}
                onPress={toggleViewMode}
              />
            </TourTarget>

            <TourTarget id="manage-sort">
              <IconButton
                icon="funnel-outline"
                label="Sort"
                size={theme.components.input.height}
                onPress={() => setSortModalVisible(true)}
              />
            </TourTarget>
          </View>
        )}

        {!isSelectionMode && (
          <TourTarget id="manage-groups">
            <GroupBar
              groups={customGroups}
              availableKeys={platforms.map((platform) => platform.key)}
              activeGroupId={activeGroup?.id ?? null}
              onSelect={setActiveGroupId}
              onManage={() => setManageGroupsModalVisible(true)}
              onEncode={(groupId) => openGroupIn("encode", groupId)}
              onExport={(groupId) => openGroupIn("export", groupId)}
            />
          </TourTarget>
        )}

        {!isSelectionMode && debouncedQuery.trim() && (
          <Text
            style={[
              styles.resultCount,
              {
                color: theme.colors.textMuted,
                fontFamily: theme.typography.fontRegular,
                fontSize: theme.typography.sizeSm,
                marginBottom: theme.spacing.md,
              },
            ]}
          >
            Showing {sortedPlatforms.length} of {platforms.length} platforms
          </Text>
        )}

        <FlatList
          data={listRows}
          keyExtractor={(i) =>
            i.type === "group"
              ? `group-${i.group}`
              : i.type === "tiles"
                ? `tiles-${i.group ?? ""}-${i.platforms[0].key}`
                : i.group
                  ? `${i.group}-${i.platform.key}`
                  : i.platform.key
          }
          contentContainerStyle={{
            // Room for the stacked buttons shown while selecting.
            paddingBottom: tabBarSpace + (isSelectionMode ? 160 : theme.spacing.xl),
          }}
          ListHeaderComponent={
            isSelectionMode ? undefined : (
              <>{list.countColumn && platformRows.length > 0 && <LedgerColumns theme={theme} />}</>
            )
          }
          showsVerticalScrollIndicator={false}
          /* CRITICAL FLATLIST PERFORMANCE OPTIMIZATIONS */
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={5}
          removeClippedSubviews={Platform.OS === "android"}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={theme.colors.accent}
              colors={[theme.colors.accent]}
            />
          }
          renderItem={({ item, index }) => {
            if (item.type === "group") {
              const isCollapsed = collapsedGroups.has(item.group);
              return (
                <Pressable onPress={() => toggleGroup(item.group)} style={styles.groupHeader}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <Text
                      style={[
                        styles.groupTitle,
                        {
                          color: theme.colors.textSecondary,
                          fontFamily: theme.typography.fontBold,
                        },
                      ]}
                    >
                      {headingText(theme, item.group)}
                    </Text>
                    <Text
                      style={[
                        styles.groupCount,
                        {
                          color: theme.colors.textMuted,
                          fontFamily: theme.typography.fontRegular,
                        },
                      ]}
                    >
                      ({item.count})
                    </Text>
                  </View>
                  <Ionicons
                    name={isCollapsed ? "chevron-down" : "chevron-up"}
                    size={18}
                    color={theme.colors.textMuted}
                  />
                </Pressable>
              );
            }

            const privacyOn = privacySettings?.publicModeEnabled ?? false;
            const showCount = !(privacyOn && privacySettings?.hidePlatformAccountCounts);

            if (item.type === "tiles") {
              return (
                <MotiView
                  from={{ opacity: 0, scale: 0.7, rotate: item.start % 2 === 0 ? "-5deg" : "5deg" }}
                  animate={{ opacity: 1, scale: 1, rotate: "0deg" }}
                  transition={{
                    type: "spring",
                    damping: 11,
                    stiffness: 190,
                    delay: Math.min(index, 8) * theme.animations.listItemStagger,
                  }}
                  style={styles.tileRow}
                >
                  {item.platforms.map((platform, i) => (
                    <TourTarget
                      key={platform.key}
                      id={
                        platform.key === firstPlatformKey
                          ? "manage-platform"
                          : `platform-${platform.key}`
                      }
                      style={styles.tileSlot}
                      onActivate={() => handlePlatformPress(platform.key, platform.name)}
                    >
                      <PlatformTile
                        name={
                          privacyOn && privacySettings?.hidePlatformNames
                            ? "Hidden Platform"
                            : platform.name
                        }
                        platformName={platform.name}
                        iconKey={platform.icon}
                        iconColor={platform.iconColor}
                        color={popColor(item.start + i)}
                        detail={
                          showCount
                            ? `${platform.count} account${platform.count !== 1 ? "s" : ""}`
                            : undefined
                        }
                        wide={item.platforms.length === 1}
                        selecting={isSelectionMode}
                        selected={selectedPlatforms.has(platform.key)}
                        onPress={() => handlePlatformPress(platform.key, platform.name)}
                        onLongPress={() => handleLongPress(platform.key)}
                        onEdit={() => openPlatformEditor(platform)}
                        onDelete={() => confirmPlatformDelete(platform)}
                      />
                    </TourTarget>
                  ))}
                </MotiView>
              );
            }

            const platformItem = item.platform;
            const matchInfo = searchMatchMap.get(platformItem.key);
            const showAccountMatchIndicator =
              debouncedQuery.trim() &&
              matchInfo?.matchType === "account" &&
              matchInfo.matchedAccounts &&
              matchInfo.matchedAccounts.length > 0;

            if (hasThemedPlatform(theme.look.list)) {
              const matches = showAccountMatchIndicator ? matchInfo.matchedAccounts!.length : 0;
              const plural = (count: number) => (count !== 1 ? "s" : "");
              const open = () => handlePlatformPress(platformItem.key, platformItem.name);
              return (
                <MotiView
                  from={{ opacity: 0, translateY: 26 }}
                  animate={{ opacity: 1, translateY: 0 }}
                  transition={{
                    type: "timing",
                    duration: theme.animations.durationSlow,
                    delay: Math.min(index, 8) * theme.animations.listItemStagger,
                  }}
                >
                  <TourTarget
                    id={
                      platformItem.key === firstPlatformKey
                        ? "manage-platform"
                        : `platform-${platformItem.key}`
                    }
                    onActivate={open}
                  >
                    <ThemedPlatform
                      list={theme.look.list}
                      index={platformOrder.get(platformItem.key) ?? 0}
                      name={
                        privacyOn && privacySettings?.hidePlatformNames
                          ? "Hidden Platform"
                          : platformItem.name
                      }
                      platformName={platformItem.name}
                      iconKey={platformItem.icon}
                      iconColor={platformItem.iconColor}
                      category={getPlatformGroupLabel(
                        platformItem.key,
                        platformItem.name,
                        platformItem.icon,
                        customGroups,
                        platformsMetadata[platformItem.key]?.categoryOverride
                      )}
                      detail={
                        matches
                          ? `${matches} matching account${plural(matches)}`
                          : showCount
                            ? `${platformItem.count} account${plural(platformItem.count)}`
                            : undefined
                      }
                      selecting={isSelectionMode}
                      selected={selectedPlatforms.has(platformItem.key)}
                      onPress={open}
                      onLongPress={() => handleLongPress(platformItem.key)}
                      onEdit={() => openPlatformEditor(platformItem)}
                      onDelete={() => confirmPlatformDelete(platformItem)}
                    />
                  </TourTarget>
                </MotiView>
              );
            }

            return (
              <MotiView
                from={{ opacity: 0, translateY: 30 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{
                  type: "timing",
                  duration: theme.animations.durationNormal,
                  // CAP THE DELAY AT 10 ITEMS SO IT DOESN'T FREEZE LONG LISTS
                  delay: Math.min(index, 10) * 30,
                }}
              >
                <TourTarget
                  id={
                    platformItem.key === firstPlatformKey
                      ? "manage-platform"
                      : `platform-${platformItem.key}`
                  }
                  onActivate={() => handlePlatformPress(platformItem.key, platformItem.name)}
                >
                  <Pressable
                    onPress={() => handlePlatformPress(platformItem.key, platformItem.name)}
                    onLongPress={() => handleLongPress(platformItem.key)}
                    delayLongPress={500}
                    android_ripple={{ color: theme.colors.accentMuted }}
                    style={[
                      styles.card,
                      list.item,
                      selectedPlatforms.has(platformItem.key) && list.selectedItem,
                    ]}
                  >
                    {isSelectionMode && (
                      <View style={styles.selectionIndicator}>
                        <Ionicons
                          name={
                            selectedPlatforms.has(platformItem.key)
                              ? "checkmark-circle"
                              : "ellipse-outline"
                          }
                          size={24}
                          color={
                            selectedPlatforms.has(platformItem.key)
                              ? theme.colors.accent
                              : theme.colors.textMuted
                          }
                        />
                      </View>
                    )}

                    <View style={styles.cardContent}>
                      <View style={styles.cardLeft}>
                        <PlatformIcon
                          platformName={platformItem.name}
                          iconKey={platformItem.icon}
                          iconColor={platformItem.iconColor}
                          size={list.iconSize}
                        />
                        <View style={styles.cardInfo}>
                          <Text
                            style={{
                              color: theme.colors.textPrimary,
                              fontFamily: theme.typography.fontBold,
                              fontSize: list.nameSize,
                            }}
                            numberOfLines={1}
                          >
                            {privacyOn && privacySettings?.hidePlatformNames
                              ? "Hidden Platform"
                              : platformItem.name}
                          </Text>
                          {!list.countColumn && showCount && (
                            <Text
                              style={{
                                color: theme.colors.textSecondary,
                                fontFamily: theme.typography.fontRegular,
                                fontSize: theme.typography.sizeSm + 1,
                                marginTop: 1,
                              }}
                            >
                              {platformItem.count} account{platformItem.count !== 1 ? "s" : ""}
                            </Text>
                          )}
                          {showAccountMatchIndicator && (
                            <Text
                              style={{
                                color: theme.colors.accent,
                                fontFamily: theme.typography.fontRegular,
                                fontSize: theme.typography.sizeSm,
                                marginTop: 4,
                                fontStyle: "italic",
                              }}
                            >
                              <Ionicons name="search" size={12} color={theme.colors.accent} />{" "}
                              {matchInfo.matchedAccounts!.length} matching account
                              {matchInfo.matchedAccounts!.length !== 1 ? "s" : ""}
                            </Text>
                          )}
                        </View>
                      </View>

                      {list.countColumn && showCount && (
                        <Text
                          accessibilityLabel={`${platformItem.count} accounts`}
                          style={{
                            color: theme.colors.textSecondary,
                            fontFamily: theme.typography.fontRegular,
                            fontSize: theme.typography.sizeMd,
                            marginRight: isSelectionMode ? 40 : theme.spacing.sm,
                          }}
                        >
                          {platformItem.count}
                        </Text>
                      )}

                      {!isSelectionMode && (
                        <View style={styles.actions}>
                          <Pressable
                            onPress={(e) => {
                              e.stopPropagation();
                              openPlatformEditor(platformItem);
                            }}
                            style={[styles.iconBtn, { borderRadius: theme.shapes.radiusMd }]}
                            android_ripple={{ color: theme.colors.accentMuted }}
                          >
                            <Ionicons
                              name="create-outline"
                              size={20}
                              color={theme.colors.textSecondary}
                            />
                          </Pressable>
                          <Pressable
                            onPress={(e) => {
                              e.stopPropagation();
                              confirmPlatformDelete(platformItem);
                            }}
                            style={[styles.iconBtn, { borderRadius: theme.shapes.radiusMd }]}
                            android_ripple={{ color: theme.colors.error + "33" }}
                          >
                            <Ionicons name="trash-outline" size={20} color={theme.colors.error} />
                          </Pressable>
                        </View>
                      )}
                    </View>
                  </Pressable>
                </TourTarget>
              </MotiView>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons
                name={debouncedQuery.trim() ? "search-outline" : "folder-open-outline"}
                size={64}
                color={theme.colors.textMuted}
              />
              <Text
                style={{
                  color: theme.colors.textSecondary,
                  fontFamily: theme.typography.fontRegular,
                  fontSize: theme.typography.sizeLg,
                  textAlign: "center",
                  paddingHorizontal: 32,
                }}
              >
                {debouncedQuery.trim()
                  ? "No platforms or accounts match your search."
                  : "No platforms yet. Tap + at the top to add one."}
              </Text>
            </View>
          }
        />
      </MotiView>

      {isSelectionMode && selectedPlatforms.size > 0 && (
        <View
          style={[
            styles.selectionFabs,
            { bottom: tabBarSpace + theme.spacing.lg, right: theme.spacing.screenPadding },
          ]}
        >
          <FAB onPress={handleDeleteSelected} icon="trash" color={theme.colors.error} />
          <FAB
            onPress={exitSelectionMode}
            icon="close"
            color={theme.colors.buttonSecondary}
            iconColor={theme.colors.textPrimary}
          />
        </View>
      )}

      <PlatformFormModal
        visible={platformModal.visible}
        onClose={() => setPlatformModal({ visible: false })}
        onSubmit={savePlatform}
        title={platformModal.editing ? "Edit Platform" : "Add Platform"}
        existingNames={platforms.map((p) => p.name)}
        initialName={platformModal.editing?.name || ""}
        initialIcon={platformModal.editing?.icon || null}
        initialIconColor={platformModal.editing?.iconColor || null}
        initialGroupIds={initialGroupIds}
        initialCategory={initialCategory}
      />
      <ManageGroupsModal
        visible={manageGroupsModalVisible}
        onClose={() => setManageGroupsModalVisible(false)}
      />
      <DeleteModal
        visible={deleteModal.visible}
        onClose={() => setDeleteModal({ visible: false })}
        onConfirm={executeDelete}
        title={deleteModal.item?.type === "multiple" ? "Delete Platforms?" : "Delete Platform?"}
        description={
          deleteModal.item?.type === "multiple"
            ? `Are you sure you want to delete ${deleteModal.item.count} platform(s)? This will remove all associated accounts.`
            : `Are you sure you want to delete "${deleteModal.item?.name}" and all associated accounts? This action cannot be undone.`
        }
      />
      <SortModal
        visible={sortModalVisible}
        currentSort={sortOption}
        onSelect={handleSortSelect}
        onClose={() => setSortModalVisible(false)}
      />
      <Toast message={toastMessage} visible={showToast} type={toastType} />
    </View>
  );
}

/** Column headings above Ledger's ruled rows. */
function LedgerColumns({ theme }: { theme: AppThemeValues }) {
  const text = {
    color: theme.colors.textMuted,
    fontFamily: theme.typography.fontRegular,
    fontSize: theme.typography.sizeSm,
  };
  return (
    <View style={[styles.ledgerColumns, { borderBottomColor: theme.colors.textMuted }]}>
      <Text style={text}>Platform</Text>
      <Text style={[text, { marginRight: ROW_ACTIONS_WIDTH + theme.spacing.sm }]}>Accounts</Text>
    </View>
  );
}

// Two 36-point icon buttons and the gap between them.
const ROW_ACTIONS_WIDTH = 78;

const styles = StyleSheet.create({
  nixie: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  root: { flex: 1 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    minHeight: 44,
  },
  headerActions: {
    flexDirection: "row",
    gap: 8,
  },
  manageGroups: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  ledgerColumns: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    paddingBottom: 6,
    borderBottomWidth: 1,
  },
  title: {
    letterSpacing: -0.5,
  },
  selectAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
  },
  searchSortRow: {
    flexDirection: "row",
    gap: 8,
  },
  searchContainer: {
    flex: 1,
  },
  resultCount: {
    paddingHorizontal: 4,
  },
  groupHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    paddingTop: 14,
    paddingBottom: 8,
  },
  groupTitle: {
    fontSize: 13,
    letterSpacing: 0.8,
  },
  groupCount: {
    fontSize: 12,
  },
  tileRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  tileSlot: {
    flex: 1,
  },
  card: {
    overflow: "hidden",
    position: "relative",
  },
  cardContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  cardInfo: {
    flex: 1,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  iconBtn: { padding: 8 },
  selectionIndicator: {
    position: "absolute",
    top: 12,
    right: 12,
    zIndex: 1,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: 16,
  },
  selectionFabs: {
    position: "absolute",
    gap: 12,
  },
});
