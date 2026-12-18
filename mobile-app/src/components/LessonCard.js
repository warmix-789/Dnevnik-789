import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';

const SUBJECT_COLORS = {
  Математика: { background: '#eaf3ff', foreground: '#0062c4' },
  'Русский язык': { background: '#fff0e9', foreground: '#c25d36' },
  История: { background: '#fff4d9', foreground: '#9b6b08' },
  Литература: { background: '#f3eaff', foreground: '#8150b5' },
  'Английский язык': { background: '#e6f4ff', foreground: '#2674a8' },
  Биология: { background: '#e7f6ee', foreground: '#28754c' },
  Физика: { background: '#e5f4f2', foreground: '#26756b' },
};

function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-');
  return `${day}.${month}.${year}`;
}

export default function LessonCard({ lesson, onDelete }) {
  const palette = SUBJECT_COLORS[lesson.subject] || {
    background: '#edf0f6',
    foreground: '#536078',
  };

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.lessonNumber}>
          <Text style={styles.numberText}>{lesson.lesson_number}</Text>
        </View>
        <View style={styles.heading}>
          <View style={styles.metaRow}>
            <Text style={styles.date}>{formatDate(lesson.date)}</Text>
            <View style={[styles.subjectTag, { backgroundColor: palette.background }]}>
              <Text style={[styles.subjectText, { color: palette.foreground }]}>
                {lesson.subject}
              </Text>
            </View>
          </View>
          <Text style={styles.topic}>{lesson.topic}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Удалить урок: ${lesson.topic}`}
          onPress={onDelete}
          hitSlop={8}
          style={styles.deleteButton}
        >
          <Text style={styles.deleteText}>Удалить</Text>
        </Pressable>
      </View>

      <View style={styles.homeworkBlock}>
        <Text style={styles.homeworkLabel}>ДОМАШНЕЕ ЗАДАНИЕ</Text>
        <Text style={styles.homeworkText}>{lesson.homework}</Text>
      </View>

      <View style={styles.bottomRow}>
        <View style={[styles.statusDot, lesson.homework_done && styles.statusDone]} />
        <Text style={[styles.statusText, lesson.homework_done && styles.statusDoneText]}>
          {lesson.homework_done ? 'Задание выполнено' : 'Нужно выполнить'}
        </Text>
        <Text style={styles.lessonCaption}>Урок {lesson.lesson_number}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e8e8ed',
    padding: 16,
    marginBottom: 12,
    shadowColor: '#29375a',
    shadowOpacity: 0.055,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  deleteButton: { paddingVertical: 5, paddingHorizontal: 8, borderRadius: 9, backgroundColor: '#fff0ee', marginLeft: 2 },
  deleteText: { color: '#b42318', fontSize: 10, fontWeight: '700' },
  lessonNumber: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: '#eaf3ff',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  numberText: { color: '#0071e3', fontSize: 15, fontWeight: '800' },
  heading: { flex: 1, minWidth: 0 },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 7,
    marginBottom: 8,
  },
  date: { color: '#6e6e73', fontSize: 12, fontWeight: '600' },
  subjectTag: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5, maxWidth: '100%' },
  subjectText: { fontSize: 11, fontWeight: '700' },
  topic: {
    color: '#1d1d1f',
    fontSize: 16,
    lineHeight: 23,
    fontWeight: '700',
    flexShrink: 1,
    flexWrap: 'wrap',
  },
  homeworkBlock: {
    backgroundColor: '#f7f8fc',
    borderRadius: 14,
    padding: 12,
    marginTop: 14,
  },
  homeworkLabel: {
    color: '#8a92a5',
    fontSize: 9,
    letterSpacing: 1,
    fontWeight: '800',
    marginBottom: 5,
  },
  homeworkText: { color: '#424247', fontSize: 13, lineHeight: 19, flexShrink: 1 },
  bottomRow: { flexDirection: 'row', alignItems: 'center', marginTop: 13, minHeight: 18 },
  statusDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#e39a3b', marginRight: 7 },
  statusDone: { backgroundColor: '#37a673' },
  statusText: { color: '#9a6820', fontSize: 11, fontWeight: '600', flexShrink: 1 },
  statusDoneText: { color: '#37805f' },
  lessonCaption: { color: '#8b8b92', fontSize: 10, marginLeft: 'auto', paddingLeft: 8 },
});
