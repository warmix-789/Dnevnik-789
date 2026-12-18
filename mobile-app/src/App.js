import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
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
import AsyncStorage from '@react-native-async-storage/async-storage';
import LessonCard from './components/LessonCard';
import LessonFormModal from './components/LessonFormModal';
import AuthScreens from './screens/AuthScreens';
import lessonData from '../data/lessons.json';
import listUtils from './list-utils';

const EMPTY_STATE_PREVIEW = process.env.EXPO_PUBLIC_EMPTY_STATE_PREVIEW === '1';
const STORAGE_KEY = 'dnevnik.lessons.v1';
const INITIAL_LESSONS = EMPTY_STATE_PREVIEW ? [] : lessonData;
const SUBJECTS = [...new Set(lessonData.map((lesson) => lesson.subject))];
const {
  CATEGORY_ALL,
  STATUS_OPTIONS,
  SORT_OPTIONS,
  getCategories,
  createLessonRecord,
  removeLessonById,
  filterAndSortLessons,
} = listUtils;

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
  onAddLesson,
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
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Добавить урок"
          onPress={onAddLesson}
          style={styles.addButton}
        >
          <Text style={styles.addButtonText}>＋ Урок</Text>
        </Pressable>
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
  const [storageError, setStorageError] = useState('');
  const [lessons, setLessons] = useState(INITIAL_LESSONS);
  const [storageReady, setStorageReady] = useState(EMPTY_STATE_PREVIEW);
  const [pendingDiaryEntry, setPendingDiaryEntry] = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  const [deletingLesson, setDeletingLesson] = useState(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(CATEGORY_ALL);
  const [status, setStatus] = useState('all');
  const [sortMode, setSortMode] = useState('original');

  useEffect(() => {
    if (EMPTY_STATE_PREVIEW) return undefined;
    let isMounted = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((storedValue) => {
        if (!isMounted) return;
        if (storedValue) {
          const parsed = JSON.parse(storedValue);
          if (Array.isArray(parsed)) setLessons(parsed);
        }
      })
      .catch(() => {
        if (isMounted) setStorageError('Не удалось загрузить сохранённые уроки. Показан исходный список.');
      })
      .finally(() => {
        if (isMounted) setStorageReady(true);
      });
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    if (!storageReady || EMPTY_STATE_PREVIEW) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(lessons)).then(() => {
      setStorageError('');
    }).catch(() => {
      setStorageError('Не удалось сохранить изменения на устройстве. Проверьте свободное место и попробуйте ещё раз.');
    });
  }, [lessons, storageReady]);

  useEffect(() => {
    if (!storageReady || !pendingDiaryEntry) return;
    setPendingDiaryEntry(false);
    setAuthNotice('');
    setScreen('diary');
  }, [storageReady, pendingDiaryEntry]);

  const categories = useMemo(() => getCategories(lessons), [lessons]);
  const visibleLessons = useMemo(
    () => filterAndSortLessons(lessons, { query, category, status, sortMode }),
    [lessons, query, category, status, sortMode],
  );

  function resetControls() {
    setQuery('');
    setCategory(CATEGORY_ALL);
    setStatus('all');
    setSortMode('original');
  }

  function addLesson(input) {
    const lesson = createLessonRecord(lessons, input);
    setLessons((currentLessons) => [lesson, ...currentLessons]);
    setFormVisible(false);
    setCategory(CATEGORY_ALL);
    setStatus('all');
    setQuery('');
  }

  function confirmDeleteLesson(lesson) {
    setDeletingLesson(lesson);
  }

  function deleteSelectedLesson() {
    if (!deletingLesson) return;
    setLessons((currentLessons) => removeLessonById(currentLessons, deletingLesson.id));
    setCategory(CATEGORY_ALL);
    setDeletingLesson(null);
  }

  function enterDemoDiary() {
    if (!storageReady) {
      setAuthNotice('Загружаем локальное расписание…');
      setPendingDiaryEntry(true);
      return;
    }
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
      {storageError ? <Text accessibilityLiveRegion="polite" style={styles.storageError}>{storageError}</Text> : null}
      <FlatList
        data={visibleLessons}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <LessonCard lesson={item} onDelete={() => confirmDeleteLesson(item)} />}
        ListHeaderComponent={(
          <SummaryHeader
            total={lessons.length}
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
            onAddLesson={() => setFormVisible(true)}
          />
        )}
        ListEmptyComponent={<EmptyState emptyList={lessons.length === 0} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={Math.min(lessons.length || 1, 16)}
        windowSize={7}
      />
      <LessonFormModal
        visible={formVisible}
        subjects={SUBJECTS}
        onClose={() => setFormVisible(false)}
        onSave={addLesson}
      />
      <Modal
        visible={Boolean(deletingLesson)}
        transparent
        animationType="fade"
        onRequestClose={() => setDeletingLesson(null)}
      >
        <View style={styles.confirmBackdrop}>
          <View style={styles.confirmDialog}>
            <Text style={styles.confirmTitle}>Удалить урок?</Text>
            <Text style={styles.confirmMessage}>
              «{deletingLesson?.topic}» будет удалён из расписания на этом устройстве.
            </Text>
            <View style={styles.confirmActions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setDeletingLesson(null)}
                style={styles.confirmCancelButton}
              >
                <Text style={styles.confirmCancelText}>Отмена</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={deleteSelectedLesson}
                style={styles.confirmDeleteButton}
              >
                <Text style={styles.confirmDeleteText}>Удалить</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f5f5f7', paddingTop: StatusBar.currentHeight || 0 },
  storageError: { marginHorizontal: 18, marginTop: 10, padding: 11, borderRadius: 12, backgroundColor: '#fff0ee', color: '#a32016', fontSize: 12, lineHeight: 17 },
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
  sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 13 },
  sectionHeadingCopy: { flex: 1, minWidth: 0 },
  sectionTitle: { color: '#1d1d1f', fontSize: 18, fontWeight: '800' },
  sectionSubtitle: { color: '#6e6e73', fontSize: 11, marginTop: 4 },
  addButton: { minHeight: 38, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 999, backgroundColor: '#0071e3' },
  addButtonText: { color: '#ffffff', fontSize: 12, fontWeight: '800' },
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
  confirmBackdrop: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 22, backgroundColor: 'rgba(16,24,39,0.48)' },
  confirmDialog: { width: '100%', maxWidth: 420, borderRadius: 22, padding: 21, backgroundColor: '#ffffff' },
  confirmTitle: { color: '#1d1d1f', fontSize: 19, fontWeight: '800' },
  confirmMessage: { color: '#6e6e73', fontSize: 13, lineHeight: 20, marginTop: 8 },
  confirmActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 9, marginTop: 21 },
  confirmCancelButton: { minHeight: 42, justifyContent: 'center', paddingHorizontal: 15, borderRadius: 999, backgroundColor: '#f2f2f7' },
  confirmCancelText: { color: '#424247', fontSize: 13, fontWeight: '600' },
  confirmDeleteButton: { minHeight: 42, justifyContent: 'center', paddingHorizontal: 17, borderRadius: 999, backgroundColor: '#b42318' },
  confirmDeleteText: { color: '#ffffff', fontSize: 13, fontWeight: '700' },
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
