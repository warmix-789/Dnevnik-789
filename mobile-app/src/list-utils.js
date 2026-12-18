const CATEGORY_ALL = 'Все категории';

const STATUS_OPTIONS = [
  { value: 'all', label: 'Все' },
  { value: 'done', label: 'Выполнено' },
  { value: 'todo', label: 'Не выполнено' },
];

const SORT_OPTIONS = [
  { value: 'original', label: 'Как в JSON' },
  { value: 'topic_asc', label: 'Тема А—Я' },
  { value: 'topic_desc', label: 'Тема Я—А' },
  { value: 'number_asc', label: '№ урока ↑' },
  { value: 'number_desc', label: '№ урока ↓' },
];

function getCategories(lessons) {
  return [CATEGORY_ALL, ...new Set(lessons.map((lesson) => lesson.subject))];
}

function isValidIsoDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function createLessonRecord(existingLessons, input) {
  const date = String(input.date || '').trim();
  const subject = String(input.subject || '').trim();
  const topic = String(input.topic || '').trim();
  const homework = String(input.homework || '').trim();
  const lessonNumber = Number(input.lesson_number);

  if (!isValidIsoDate(date)) throw new Error('Укажите корректную дату в формате ГГГГ-ММ-ДД.');
  if (!Number.isInteger(lessonNumber) || lessonNumber < 1 || lessonNumber > 20) {
    throw new Error('Номер урока должен быть целым числом от 1 до 20.');
  }
  if (!subject) throw new Error('Выберите предмет.');
  if (!topic) throw new Error('Укажите тему урока.');
  if (topic.length > 150) throw new Error('Тема урока не должна превышать 150 символов.');
  if (homework.length > 1000) throw new Error('Домашнее задание не должно превышать 1000 символов.');

  const largestId = existingLessons.reduce(
    (largest, lesson) => Math.max(largest, Number(lesson.id) || 0),
    0,
  );

  return {
    id: Math.max(Date.now(), largestId + 1),
    date,
    lesson_number: lessonNumber,
    subject,
    topic,
    homework,
    homework_done: false,
  };
}

function removeLessonById(lessons, id) {
  return lessons.filter((lesson) => lesson.id !== id);
}

function filterAndSortLessons(
  lessons,
  { query = '', category = CATEGORY_ALL, status = 'all', sortMode = 'original' } = {},
) {
  const normalizedQuery = query.trim().toLocaleLowerCase('ru-RU');
  const matching = lessons.filter((lesson) => {
    const matchesQuery = !normalizedQuery
      || lesson.topic.toLocaleLowerCase('ru-RU').includes(normalizedQuery);
    const matchesCategory = category === CATEGORY_ALL || lesson.subject === category;
    const matchesStatus = status === 'all'
      || (status === 'done' && lesson.homework_done === true)
      || (status === 'todo' && lesson.homework_done === false);
    return matchesQuery && matchesCategory && matchesStatus;
  });

  if (sortMode === 'original') return matching;

  const sorted = [...matching];
  switch (sortMode) {
    case 'topic_asc':
      return sorted.sort((a, b) => a.topic.localeCompare(b.topic, 'ru', { sensitivity: 'base' }));
    case 'topic_desc':
      return sorted.sort((a, b) => b.topic.localeCompare(a.topic, 'ru', { sensitivity: 'base' }));
    case 'number_asc':
      return sorted.sort((a, b) => a.lesson_number - b.lesson_number);
    case 'number_desc':
      return sorted.sort((a, b) => b.lesson_number - a.lesson_number);
    default:
      return matching;
  }
}

module.exports = {
  CATEGORY_ALL,
  STATUS_OPTIONS,
  SORT_OPTIONS,
  getCategories,
  createLessonRecord,
  removeLessonById,
  filterAndSortLessons,
};
