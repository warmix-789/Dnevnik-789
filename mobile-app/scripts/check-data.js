const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {
  CATEGORY_ALL,
  STATUS_OPTIONS,
  SORT_OPTIONS,
  getCategories,
  createLessonRecord,
  removeLessonById,
  filterAndSortLessons,
} = require('../src/list-utils');

const dataPath = path.join(__dirname, '..', 'data', 'lessons.json');
const lessons = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const appSource = fs.readFileSync(path.join(__dirname, '..', 'src', 'App.js'), 'utf8');
const cardSource = fs.readFileSync(
  path.join(__dirname, '..', 'src', 'components', 'LessonCard.js'),
  'utf8',
);
const authSource = fs.readFileSync(
  path.join(__dirname, '..', 'src', 'screens', 'AuthScreens.js'),
  'utf8',
);

assert.ok(Array.isArray(lessons), 'lessons.json must contain an array');
assert.ok(lessons.length >= 12, 'provide at least 12 lesson records');
const ids = lessons.map((item) => item.id);
assert.equal(new Set(ids).size, ids.length, 'lesson ids must be unique');

const requiredFields = {
  id: 'number',
  date: 'string',
  lesson_number: 'number',
  subject: 'string',
  topic: 'string',
  homework: 'string',
  homework_done: 'boolean',
};
for (const [index, lesson] of lessons.entries()) {
  for (const [field, expectedType] of Object.entries(requiredFields)) {
    assert.equal(typeof lesson[field], expectedType, `record ${index + 1}: ${field} must be ${expectedType}`);
  }
  assert.match(lesson.date, /^\d{4}-\d{2}-\d{2}$/, `record ${index + 1}: date must use YYYY-MM-DD`);
  assert.ok(lesson.topic.trim().length > 0, `record ${index + 1}: topic cannot be empty`);
}
assert.ok(new Set(lessons.map((item) => item.subject)).size >= 3, 'include at least three categories');
assert.deepEqual(new Set(lessons.map((item) => item.homework_done)), new Set([true, false]));
assert.match(appSource, /<FlatList/);
assert.match(appSource, /ListEmptyComponent=\{<EmptyState emptyList=\{lessons\.length === 0\} \/>\}/);
assert.match(appSource, /AsyncStorage\.getItem\(STORAGE_KEY\)/, 'lessons should load from device storage');
assert.match(appSource, /AsyncStorage\.setItem\(STORAGE_KEY, JSON\.stringify\(lessons\)\)/, 'lesson changes should persist locally');
assert.match(appSource, /<LessonFormModal/);
assert.match(appSource, /onAddLesson=\{\(\) => setFormVisible\(true\)\}/);
assert.match(appSource, /removeLessonById/);
assert.match(appSource, /createLessonRecord/);
assert.match(appSource, /found=\{visibleLessons\.length\}/);
assert.match(appSource, /total=\{lessons\.length\}/);
assert.match(appSource, /EXPO_PUBLIC_EMPTY_STATE_PREVIEW/, 'empty preview must be reversible without editing the JSON');
assert.match(appSource, /TextInput/);
assert.match(appSource, /setQuery/);
assert.match(appSource, /setCategory/);
assert.match(appSource, /setStatus/);
assert.match(appSource, /setSortMode/);
assert.match(appSource, /Сбросить/);
assert.match(appSource, /AuthScreens/);
assert.match(appSource, /screen, setScreen/);
assert.match(authSource, /function LoginScreen/);
assert.match(authSource, /function RegisterScreen/);
assert.match(authSource, /function ForgotScreen/);
assert.match(authSource, /Учитель-предметник/);
assert.match(authSource, /Классный руководитель/);
assert.match(authSource, /Демонстрационный интерфейс/);
assert.match(cardSource, /function LessonCard\(\{ lesson, onDelete \}\)/);
assert.match(cardSource, /accessibilityLabel=\{`Удалить урок:/);
assert.match(cardSource, /onPress=\{onDelete\}/);
for (const field of ['date', 'lesson_number', 'subject', 'topic', 'homework', 'homework_done']) {
  assert.ok(cardSource.includes(`lesson.${field}`), `card should display/use ${field}`);
}
assert.match(cardSource, /flexWrap: 'wrap'/, 'long titles should wrap inside the card');
assert.doesNotMatch(`${appSource}\n${cardSource}`, /fontWeight:\s*['\"](?:[1-9]50)['\"]/, 'use React Native supported font-weight steps');

const originalIds = lessons.map((item) => item.id);
const categories = getCategories(lessons);
assert.equal(categories[0], CATEGORY_ALL);
assert.equal(new Set(categories).size, categories.length, 'category choices should be unique');
assert.deepEqual(new Set(STATUS_OPTIONS.map((option) => option.value)), new Set(['all', 'done', 'todo']));
assert.equal(SORT_OPTIONS.length, 5, 'provide exactly five sort modes');

const normalizedSearch = filterAndSortLessons(lessons, { query: '  СИСТЕМЫ  ' });
const plainSearch = filterAndSortLessons(lessons, { query: 'системы' });
assert.deepEqual(normalizedSearch.map((item) => item.id), plainSearch.map((item) => item.id));
assert.deepEqual(normalizedSearch.map((item) => item.id), [10]);

const combined = filterAndSortLessons(lessons, {
  query: '  СИСТЕМЫ ',
  category: 'Математика',
  status: 'done',
  sortMode: 'number_desc',
});
assert.deepEqual(combined.map((item) => item.id), [10], 'search, category and status are combined with AND');

const mathTodo = filterAndSortLessons(lessons, { category: 'Математика', status: 'todo' });
assert.ok(mathTodo.every((item) => item.subject === 'Математика' && item.homework_done === false));
const byNumberAsc = filterAndSortLessons(lessons, { sortMode: 'number_asc' });
const byNumberDesc = filterAndSortLessons(lessons, { sortMode: 'number_desc' });
assert.deepEqual(byNumberAsc.map((item) => item.lesson_number), [...byNumberAsc.map((item) => item.lesson_number)].sort((a, b) => a - b));
assert.deepEqual(byNumberDesc.map((item) => item.lesson_number), [...byNumberDesc.map((item) => item.lesson_number)].sort((a, b) => b - a));
const byTopicAsc = filterAndSortLessons(lessons, { sortMode: 'topic_asc' });
const byTopicDesc = filterAndSortLessons(lessons, { sortMode: 'topic_desc' });
assert.deepEqual(byTopicAsc.map((item) => item.id), [...byTopicAsc].sort((a, b) => a.topic.localeCompare(b.topic, 'ru', { sensitivity: 'base' })).map((item) => item.id));
assert.deepEqual(byTopicDesc.map((item) => item.id), [...byTopicDesc].sort((a, b) => b.topic.localeCompare(a.topic, 'ru', { sensitivity: 'base' })).map((item) => item.id));
assert.deepEqual(filterAndSortLessons(lessons, { query: 'not-a-real-topic' }), []);
assert.deepEqual(filterAndSortLessons(lessons, {}).map((item) => item.id), originalIds, 'reset/original mode preserves JSON order');
assert.deepEqual(lessons.map((item) => item.id), originalIds, 'sorting must not mutate source JSON order');
assert.deepEqual(filterAndSortLessons([], {}), []);

const createdLesson = createLessonRecord(lessons, {
  date: '2026-12-14',
  lesson_number: 4,
  subject: 'Математика',
  topic: 'Тестовая тема',
  homework: '',
});
assert.equal(createdLesson.date, '2026-12-14');
assert.equal(createdLesson.homework_done, false);
assert.ok(createdLesson.id > Math.max(...originalIds));
assert.throws(() => createLessonRecord(lessons, {
  date: '2026-02-30', lesson_number: 2, subject: 'История', topic: 'Ошибка', homework: '',
}), /корректную дату/);
assert.throws(() => createLessonRecord(lessons, {
  date: '2026-12-14', lesson_number: 2, subject: 'История', topic: ' ', homework: '',
}), /тему урока/);
const withoutCreated = removeLessonById([createdLesson, ...lessons], createdLesson.id);
assert.equal(withoutCreated.length, lessons.length);
assert.deepEqual(lessons.map((item) => item.id), originalIds, 'create/delete must not mutate the initial JSON array');

console.log(`OK: ${lessons.length} entries, ${categories.length - 1} unique categories; filters, sorting, create/delete validation, persistence wiring and empty states.`);
