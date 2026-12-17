import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import LessonCard from './components/LessonCard';
import AuthScreens from './screens/AuthScreens';
import lessonData from '../data/lessons.json';
import listUtils from './list-utils';

const EMPTY_STATE_PREVIEW = process.env.EXPO_PUBLIC_EMPTY_STATE_PREVIEW === '1';
const LESSONS = EMPTY_STATE_PREVIEW ? [] : lessonData;
const { CATEGORY_ALL, STATUS_OPTIONS, SORT_OPTIONS, getCategories, filterAndSortLessons } = listUtils;

function formatToday() {
  return new Intl.DateTimeFormat('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());
}

function OptionChips({ options, selectedValue, onSelect, labelFor = (item) => item.label }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.chipsRow}
      keyboardShouldPersistTaps="handled"
    >
      {options.map((item) => {
        const selected = selectedValue === item.value;
        return (
          <Pressable
            key={item.value}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onSelect(item.value)}
            style={[styles.filterChip, selected && styles.filterChipSelected]}
          >
            <Text style={[styles.filterText, selected && styles.filterTextSelected]}>
              {labelFor(item)}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function SummaryHeader({
  total,
  found,
  query,
  onQueryChange,
  category,
  onCategoryChange,
  categories,
  status,
  onStatusChange,
  sortMode,
  onSortChange,
  onReset,
  onSignOut,
}) {
  const categoryOptions = categories.map((value) => ({ value, label: value }));

  return (
    <View>
      <View style={styles.topLine}>
        <View>
          <Text style={styles.kicker}>ЭЛЕКТРОННЫЙ ДНЕВНИК</Text>
          <Text style={styles.greeting}>Мой журнал</Text>
        </View>
        <View style={styles.profileActions}>
          <View style={styles.avatar}><Text style={styles.avatarText}>9А</Text></View>
          <Pressable accessibilityRole="button" onPress={onSignOut} style={styles.signOutButton}>
            <Text style={styles.signOutText}>Выйти</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.hero}>
        <View style={styles.heroAccent} />
        <Text style={styles.heroEyebrow}>ПЛАН УРОКОВ</Text>
        <Text style={styles.heroTitle}>Всё по порядку</Text>
        <Text style={styles.heroDate}>{formatToday()}</Text>
        <View style={styles.heroFooter}>
          <View>
            <Text style={styles.countValue}>{total}</Text>
            <Text style={styles.countLabel}>записей в расписании</Text>
          </View>
          <Text style={styles.heroIcon}>▤</Text>
        </View>
      </View>

      <View style={styles.sectionHeading}>
        <View style={styles.sectionHeadingCopy}>
          <Text style={styles.sectionTitle}>Уроки и задания</Text>
          <Text style={styles.sectionSubtitle}>Темы, домашняя работа и отметки</Text>
        </View>
      </View>

      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput
          accessibilityLabel="Поиск по названию урока"
          value={query}
          onChangeText={onQueryChange}
          placeholder="Найти тему урока"
          placeholderTextColor="#8b8b92"
          returnKeyType="search"
          autoCorrect={false}
          style={styles.searchInput}
        />
        {query.length > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Очистить поиск"
            onPress={() => onQueryChange('')}
            hitSlop={10}
          >
            <Text style={styles.clearSearch}>×</Text>
          </Pressable>
        )}
      </View>

      <Text style={styles.controlLabel}>Категория</Text>
      <OptionChips
        options={categoryOptions}
        selectedValue={category}
        onSelect={onCategoryChange}
      />

      <Text style={styles.controlLabel}>Статус домашнего задания</Text>
      <OptionChips
        options={STATUS_OPTIONS}
        selectedValue={status}
        onSelect={onStatusChange}
      />

      <Text style={styles.controlLabel}>Сортировка</Text>
      <OptionChips
        options={SORT_OPTIONS}
        selectedValue={sortMode}
        onSelect={onSortChange}
      />

      <View style={styles.resultsRow}>
        <Text accessibilityLiveRegion="polite" style={styles.resultsCount}>
          Найдено: {found} из {total}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={onReset}
          style={styles.resetButton}
          hitSlop={8}
        >
          <Text style={styles.resetText}>Сбросить</Text>
        </Pressable>
      </View>
    </View>
  );
}

function EmptyState({ emptyList }) {
  return (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <Text style={styles.emptyIconText}>{emptyList ? '▤' : '⌕'}</Text>
      </View>
      <Text style={styles.emptyTitle}>
        {emptyList ? 'Список пуст' : 'Ничего не найдено'}
      </Text>
      <Text style={styles.emptyDescription}>
        {emptyList
          ? 'Когда появятся записи, они будут показаны здесь.'
          : 'Попробуй изменить поисковый запрос или фильтры.'}
      </Text>
    </View>
  );
}

export default function App() {
  const [screen, setScreen] = useState('login');
  const [authNotice, setAuthNotice] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(CATEGORY_ALL);
  const [status, setStatus] = useState('all');
  const [sortMode, setSortMode] = useState('original');

  const categories = useMemo(() => getCategories(LESSONS), []);
  const visibleLessons = useMemo(
    () => filterAndSortLessons(LESSONS, { query, category, status, sortMode }),
    [query, category, status, sortMode],
  );

  function resetControls() {
    setQuery('');
    setCategory(CATEGORY_ALL);
    setStatus('all');
    setSortMode('original');
  }

  function enterDemoDiary() {
    setAuthNotice('');
    setScreen('diary');
  }

  function leaveDemoDiary() {
    setScreen('login');
    setAuthNotice('Демонстрационный режим завершён. Настоящий аккаунт здесь не подключён.');
  }

  function completeVisualAction(message) {
    setScreen('login');
    setAuthNotice(message);
  }

  if (screen !== 'diary') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="#f5f5f7" />
        <ExpoStatusBar style="dark" />
        <AuthScreens
          screen={screen}
          onNavigate={(nextScreen) => { setAuthNotice(''); setScreen(nextScreen); }}
          onDemoLogin={enterDemoDiary}
          notice={authNotice}
          onRegisterPreview={() => completeVisualAction('Демо-макет: аккаунт не создан, данные формы не отправлялись. Для просмотра дневника нажмите «Войти».')}
          onResetPreview={() => completeVisualAction('Демо-макет: пароль не изменён. Код восстановления выдаётся администратором настоящего дневника.')}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#f5f5f7" />
      <ExpoStatusBar style="dark" />
      <FlatList
        data={visibleLessons}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <LessonCard lesson={item} />}
        ListHeaderComponent={(
          <SummaryHeader
            total={LESSONS.length}
            found={visibleLessons.length}
            query={query}
            onQueryChange={setQuery}
            category={category}
            onCategoryChange={setCategory}
            categories={categories}
            status={status}
            onStatusChange={setStatus}
            sortMode={sortMode}
            onSortChange={setSortMode}
            onReset={resetControls}
            onSignOut={leaveDemoDiary}
          />
        )}
        ListEmptyComponent={<EmptyState emptyList={LESSONS.length === 0} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={Math.min(LESSONS.length || 1, 16)}
        windowSize={7}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f5f5f7', paddingTop: StatusBar.currentHeight || 0 },
  listContent: { paddingHorizontal: 18, paddingBottom: 28, flexGrow: 1 },
  topLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 14,
    paddingBottom: 18,
  },
  kicker: { color: '#6e6e73', fontSize: 9, fontWeight: '800', letterSpacing: 1.35 },
  greeting: { color: '#1d1d1f', fontSize: 26, fontWeight: '800', marginTop: 4, letterSpacing: -0.7 },
  avatar: {
    width: 43,
    height: 43,
    borderRadius: 16,
    backgroundColor: '#eaf3ff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#d6e9ff',
  },
  avatarText: { color: '#0062c4', fontSize: 13, fontWeight: '800' },
  profileActions: { alignItems: 'center', gap: 5 },
  signOutButton: { paddingHorizontal: 7, paddingVertical: 3 },
  signOutText: { color: '#0071e3', fontSize: 10, fontWeight: '600' },
  hero: {
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#0071e3',
    borderRadius: 24,
    padding: 20,
    marginBottom: 23,
  },
  heroAccent: {
    position: 'absolute',
    width: 180,
    height: 180,
    right: -42,
    top: -78,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  heroEyebrow: { color: '#d2e6ff', fontSize: 9, fontWeight: '800', letterSpacing: 1.3 },
  heroTitle: { color: '#ffffff', fontSize: 22, fontWeight: '800', marginTop: 8 },
  heroDate: { color: '#d5e8ff', fontSize: 13, marginTop: 4, textTransform: 'capitalize' },
  heroFooter: {
    marginTop: 19,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  countValue: { color: '#ffffff', fontSize: 27, lineHeight: 30, fontWeight: '800' },
  countLabel: { color: '#d2e6ff', fontSize: 11, marginTop: 2 },
  heroIcon: { color: 'rgba(255,255,255,0.75)', fontSize: 28, paddingRight: 4 },
  sectionHeading: { marginBottom: 13 },
  sectionHeadingCopy: { flex: 1 },
  sectionTitle: { color: '#1d1d1f', fontSize: 18, fontWeight: '800' },
  sectionSubtitle: { color: '#6e6e73', fontSize: 11, marginTop: 4 },
  searchBox: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e8e8ed',
    borderRadius: 15,
    paddingHorizontal: 13,
    marginBottom: 13,
  },
  searchIcon: { color: '#777f95', fontSize: 22, marginRight: 8, lineHeight: 26 },
  searchInput: { flex: 1, minWidth: 0, paddingVertical: 10, color: '#1d1d1f', fontSize: 14 },
  clearSearch: { color: '#6e6e73', fontSize: 23, paddingLeft: 8, lineHeight: 26 },
  controlLabel: { color: '#798198', fontSize: 10, fontWeight: '800', marginBottom: 7, marginTop: 3 },
  chipsRow: { gap: 7, paddingBottom: 11, paddingRight: 6 },
  filterChip: {
    borderWidth: 1,
    borderColor: '#e8e8ed',
    backgroundColor: '#ffffff',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  filterChipSelected: { backgroundColor: '#0071e3', borderColor: '#0071e3' },
  filterText: { color: '#6e6e73', fontSize: 10, fontWeight: '700' },
  filterTextSelected: { color: '#ffffff' },
  resultsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#e8e8ed',
    paddingTop: 11,
    paddingBottom: 12,
    marginBottom: 2,
  },
  resultsCount: { color: '#343d57', fontSize: 12, fontWeight: '800' },
  resetButton: { paddingVertical: 5, paddingHorizontal: 8, borderRadius: 9, backgroundColor: '#eaf3ff' },
  resetText: { color: '#0071e3', fontSize: 11, fontWeight: '800' },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 25,
    paddingVertical: 45,
  },
  emptyIcon: {
    width: 54,
    height: 54,
    borderRadius: 19,
    backgroundColor: '#eaf3ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyIconText: { color: '#0071e3', fontSize: 24, fontWeight: '800' },
  emptyTitle: { color: '#1d1d1f', fontSize: 17, fontWeight: '800', textAlign: 'center' },
  emptyDescription: { color: '#81899d', fontSize: 12, lineHeight: 19, textAlign: 'center', marginTop: 7 },
});
