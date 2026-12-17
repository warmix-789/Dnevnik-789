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
  filterAndSortLessons,
};
