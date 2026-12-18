import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

function todayIso() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function LessonFormModal({ visible, subjects, onClose, onSave }) {
  const [date, setDate] = useState(todayIso());
  const [lessonNumber, setLessonNumber] = useState('1');
  const [subject, setSubject] = useState(subjects[0] || 'Математика');
  const [topic, setTopic] = useState('');
  const [homework, setHomework] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) return;
    setDate(todayIso());
    setLessonNumber('1');
    setSubject(subjects[0] || 'Математика');
    setTopic('');
    setHomework('');
    setError('');
  }, [visible, subjects]);

  function handleSave() {
    try {
      onSave({
        date: date.trim(),
        lesson_number: Number(lessonNumber),
        subject,
        topic: topic.trim(),
        homework: homework.trim(),
        homework_done: false,
      });
    } catch (validationError) {
      setError(validationError.message);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.dialog}>
          <View style={styles.header}>
            <View style={styles.headerCopy}>
              <Text style={styles.eyebrow}>РАСПИСАНИЕ</Text>
              <Text style={styles.title}>Новый урок</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Закрыть форму" onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeText}>×</Text>
            </Pressable>
          </View>

          <ScrollView
            style={styles.formScroll}
            contentContainerStyle={styles.formContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {error ? <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text> : null}

            <View style={styles.row}>
              <View style={styles.dateColumn}>
                <Text style={styles.label}>Дата</Text>
                <TextInput
                  accessibilityLabel="Дата урока"
                  value={date}
                  onChangeText={setDate}
                  placeholder="ГГГГ-ММ-ДД"
                  placeholderTextColor="#8b8b92"
                  style={styles.input}
                  autoCapitalize="none"
                />
              </View>
              <View style={styles.numberColumn}>
                <Text style={styles.label}>№ урока</Text>
                <TextInput
                  accessibilityLabel="Номер урока"
                  value={lessonNumber}
                  onChangeText={setLessonNumber}
                  keyboardType="number-pad"
                  style={styles.input}
                  maxLength={2}
                />
              </View>
            </View>

            <Text style={styles.label}>Предмет</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.subjects}>
              {subjects.map((item) => {
                const selected = item === subject;
                return (
                  <Pressable
                    key={item}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => setSubject(item)}
                    style={[styles.subjectChip, selected && styles.subjectChipSelected]}
                  >
                    <Text style={[styles.subjectText, selected && styles.subjectTextSelected]}>{item}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <Text style={styles.label}>Тема урока</Text>
            <TextInput
              accessibilityLabel="Тема урока"
              value={topic}
              onChangeText={setTopic}
              placeholder="Например, квадратные уравнения"
              placeholderTextColor="#8b8b92"
              style={[styles.input, styles.multiline]}
              multiline
              maxLength={150}
              textAlignVertical="top"
            />

            <Text style={styles.label}>Домашнее задание</Text>
            <TextInput
              accessibilityLabel="Домашнее задание"
              value={homework}
              onChangeText={setHomework}
              placeholder="Можно оставить пустым"
              placeholderTextColor="#8b8b92"
              style={[styles.input, styles.multiline]}
              multiline
              maxLength={1000}
              textAlignVertical="top"
            />
          </ScrollView>

          <View style={styles.actions}>
            <Pressable accessibilityRole="button" onPress={onClose} style={styles.cancelButton}>
              <Text style={styles.cancelText}>Отмена</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={handleSave} style={styles.saveButton}>
              <Text style={styles.saveText}>Добавить урок</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(16,24,39,0.48)',
  },
  dialog: {
    width: '100%',
    maxWidth: 520,
    maxHeight: '92%',
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#1d1d1f',
    shadowOpacity: 0.18,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 14 },
    elevation: 12,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  headerCopy: { flex: 1 },
  eyebrow: { color: '#6e6e73', fontSize: 9, fontWeight: '800', letterSpacing: 1.1 },
  title: { color: '#1d1d1f', fontSize: 22, lineHeight: 28, fontWeight: '750', marginTop: 3 },
  closeButton: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#f2f2f7', alignItems: 'center', justifyContent: 'center' },
  closeText: { color: '#6e6e73', fontSize: 24, lineHeight: 27 },
  formScroll: { flexShrink: 1 },
  formContent: { paddingBottom: 8 },
  error: { backgroundColor: '#fff0ee', color: '#a32016', borderRadius: 12, padding: 11, marginBottom: 12, fontSize: 12, lineHeight: 17 },
  row: { flexDirection: 'row', gap: 10 },
  dateColumn: { flex: 1 },
  numberColumn: { width: 105 },
  label: { color: '#6e6e73', fontSize: 13, fontWeight: '600', marginTop: 8, marginBottom: 6 },
  input: { minHeight: 46, borderWidth: 1, borderColor: '#e8e8ed', borderRadius: 13, backgroundColor: '#fbfbfd', paddingHorizontal: 13, paddingVertical: 10, color: '#1d1d1f', fontSize: 14 },
  multiline: { minHeight: 76, paddingTop: 11 },
  subjects: { gap: 7, paddingVertical: 3, paddingBottom: 8 },
  subjectChip: { borderWidth: 1, borderColor: '#e8e8ed', borderRadius: 999, paddingHorizontal: 11, paddingVertical: 8, backgroundColor: '#ffffff' },
  subjectChipSelected: { backgroundColor: '#eaf3ff', borderColor: '#0071e3' },
  subjectText: { color: '#6e6e73', fontSize: 11, fontWeight: '600' },
  subjectTextSelected: { color: '#0062c4' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 9, marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#e8e8ed' },
  cancelButton: { minHeight: 42, justifyContent: 'center', paddingHorizontal: 15, borderRadius: 999, backgroundColor: '#f2f2f7' },
  cancelText: { color: '#424247', fontSize: 13, fontWeight: '600' },
  saveButton: { minHeight: 42, justifyContent: 'center', paddingHorizontal: 17, borderRadius: 999, backgroundColor: '#0071e3' },
  saveText: { color: '#ffffff', fontSize: 13, fontWeight: '700' },
});
