import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const ROLES = [
  { value: 'subject', label: 'Учитель-предметник' },
  { value: 'homeroom', label: 'Классный руководитель' },
  { value: 'student', label: 'Ученик' },
];
const SUBJECTS = [
  'Математика', 'Русский язык', 'История', 'Литература',
  'Английский язык', 'Биология', 'Физика',
];
const CLASSES = ['5А', '6А', '7А', '8А', '9А', '10А', '11А'];

function Brand({ subtitle = 'Электронный журнал' }) {
  return (
    <View style={styles.brand}>
      <View style={styles.brandIcon}><Text style={styles.brandEmoji}>📖</Text></View>
      <Text style={styles.brandName}>Дневничок</Text>
      <Text style={styles.brandSubtitle}>{subtitle}</Text>
    </View>
  );
}

function Field({ label, value, onChangeText, placeholder, secureTextEntry = false, keyboardType = 'default', autoComplete, maxLength, helper, ...inputProps }) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#8b8b92"
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoComplete={autoComplete}
        maxLength={maxLength}
        style={styles.input}
        {...inputProps}
      />
      {helper ? <Text style={styles.helper}>{helper}</Text> : null}
    </View>
  );
}

function PrimaryButton({ title, onPress }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
      <Text style={styles.primaryButtonText}>{title}</Text>
    </Pressable>
  );
}

function LinkButton({ title, onPress, strong = false }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={6}>
      <Text style={[styles.link, strong && styles.linkStrong]}>{title}</Text>
    </Pressable>
  );
}

function AuthShell({ children, subtitle, maxWidth = 540 }) {
  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.authColumn, { maxWidth }]}>
          <Brand subtitle={subtitle} />
          {children}
          <Text style={styles.footerText}>Электронный журнал · личный кабинет</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function LoginScreen({ onNavigate, onDemoLogin, notice }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  return (
    <AuthShell subtitle="Электронный журнал" maxWidth={430}>
      <View style={styles.card}>
        <View style={styles.cardHeading}>
          <Text style={styles.title}>Добро пожаловать</Text>
          <Text style={styles.description}>Войдите в электронный журнал</Text>
        </View>
        {notice ? <Text accessibilityLiveRegion="polite" style={styles.notice}>{notice}</Text> : null}
        <View style={styles.demoNotice}>
          <Text style={styles.demoNoticeTitle}>Демонстрационный интерфейс</Text>
          <Text style={styles.demoNoticeText}>Формы показывают внешний вид настоящего дневника. Подключение аккаунтов в этом макете не настроено.</Text>
        </View>
        <Field
          label="Логин"
          value={username}
          onChangeText={setUsername}
          placeholder="Введите логин"
          autoComplete="username"
          maxLength={50}
        />
        <Field
          label="Пароль"
          value={password}
          onChangeText={setPassword}
          placeholder="Введите пароль"
          secureTextEntry
          autoComplete="current-password"
          maxLength={256}
        />
        <PrimaryButton title="Войти" onPress={onDemoLogin} />
        <View style={styles.centerLink}><LinkButton title="Забыли пароль?" onPress={() => onNavigate('forgot')} /></View>
        <View style={styles.signupLine}>
          <Text style={styles.mutedText}>Нет аккаунта? </Text>
          <LinkButton title="Зарегистрироваться" onPress={() => onNavigate('register')} strong />
        </View>
      </View>
    </AuthShell>
  );
}

function SelectField({ label, value, options, onSelect }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((open) => !open)}
        style={styles.selectButton}
      >
        <Text style={styles.selectValue}>{value}</Text>
        <Text style={styles.chevron}>{expanded ? '⌃' : '⌄'}</Text>
      </Pressable>
      {expanded && (
        <View style={styles.optionList}>
          {options.map((option) => (
            <Pressable
              key={option}
              accessibilityRole="button"
              onPress={() => { onSelect(option); setExpanded(false); }}
              style={styles.option}
            >
              <Text style={[styles.optionText, value === option && styles.optionSelected]}>{option}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

function RegisterScreen({ onNavigate, onComplete }) {
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('subject');
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [className, setClassName] = useState('9А');
  const [birthDate, setBirthDate] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  return (
    <AuthShell subtitle="Создание аккаунта">
      <View style={styles.card}>
        <View style={styles.cardHeading}>
          <Text style={styles.title}>Регистрация</Text>
          <Text style={styles.description}>Создайте аккаунт для электронного дневника</Text>
        </View>
        <Field label="ФИО" value={fullName} onChangeText={setFullName} placeholder="Иванов Иван Иванович" autoComplete="name" maxLength={100} />
        <Text style={styles.groupLabel}>Я регистрируюсь как</Text>
        <View style={styles.roleGroup}>
          {ROLES.map((item) => {
            const selected = role === item.value;
            return (
              <Pressable
                key={item.value}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => setRole(item.value)}
                style={styles.roleOption}
              >
                <View style={[styles.radio, selected && styles.radioSelected]}>
                  {selected ? <View style={styles.radioDot} /> : null}
                </View>
                <Text style={styles.roleLabel}>{item.label}</Text>
              </Pressable>
            );
          })}
        </View>
        {role === 'subject' && (
          <>
            <SelectField label="Ваш предмет" value={subject} options={SUBJECTS} onSelect={setSubject} />
            <Text style={styles.helper}>Оценки и домашние задания будут доступны по вашему предмету.</Text>
          </>
        )}
        {role === 'homeroom' && (
          <>
            <SelectField label="Ваш класс" value={className} options={CLASSES} onSelect={setClassName} />
            <Text style={styles.helper}>Классный руководитель сможет вести журнал и расписание своего класса.</Text>
          </>
        )}
        {role === 'student' && (
          <>
            <SelectField label="Класс" value={className} options={CLASSES} onSelect={setClassName} />
            <Field label="Дата рождения" value={birthDate} onChangeText={setBirthDate} placeholder="ДД.ММ.ГГГГ" keyboardType="numbers-and-punctuation" />
            <View style={styles.infoBox}><Text style={styles.infoText}>Данные сверяются со списком класса. Если не получается зарегистрироваться, обратитесь к классному руководителю.</Text></View>
          </>
        )}
        <Field label="Логин" value={username} onChangeText={setUsername} placeholder="Придумайте логин" autoComplete="username" maxLength={50} />
        <Field label="Пароль" value={password} onChangeText={setPassword} placeholder="Не меньше 8 символов" secureTextEntry autoComplete="new-password" maxLength={256} helper="Не меньше 8 символов." />
        <PrimaryButton title="Зарегистрироваться" onPress={onComplete} />
        <View style={styles.signupLine}>
          <LinkButton title="Уже есть аккаунт? Войти" onPress={() => onNavigate('login')} />
        </View>
      </View>
    </AuthShell>
  );
}

function ForgotScreen({ onNavigate, onComplete }) {
  const [username, setUsername] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  return (
    <AuthShell subtitle="Восстановление доступа" maxWidth={500}>
      <View style={styles.card}>
        <View style={styles.cardHeading}>
          <Text style={styles.title}>Восстановление пароля</Text>
          <Text style={styles.description}>Введите логин, код восстановления и новый пароль.</Text>
        </View>
        <Field label="Логин" value={username} onChangeText={setUsername} placeholder="Ваш логин" autoComplete="username" />
        <Field label="Код восстановления" value={code} onChangeText={setCode} placeholder="Код от администратора" secureTextEntry />
        <Text style={[styles.helper, styles.helperTop]}>Код выдаётся администратором.</Text>
        <Field label="Новый пароль" value={password} onChangeText={setPassword} placeholder="Не меньше 8 символов" secureTextEntry />
        <Field label="Повторите пароль" value={confirmPassword} onChangeText={setConfirmPassword} placeholder="Введите пароль ещё раз" secureTextEntry />
        <PrimaryButton title="Восстановить пароль" onPress={onComplete} />
        <View style={styles.centerLink}><LinkButton title="← Вернуться ко входу" onPress={() => onNavigate('login')} /></View>
      </View>
    </AuthShell>
  );
}

export default function AuthScreens({ screen, onNavigate, onDemoLogin, notice, onRegisterPreview, onResetPreview }) {
  if (screen === 'register') {
    return <RegisterScreen onNavigate={onNavigate} onComplete={onRegisterPreview} />;
  }
  if (screen === 'forgot') {
    return <ForgotScreen onNavigate={onNavigate} onComplete={onResetPreview} />;
  }
  return <LoginScreen onNavigate={onNavigate} onDemoLogin={onDemoLogin} notice={notice} />;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 30 },
  authColumn: { width: '100%', maxWidth: 540, alignSelf: 'center' },
  brand: { alignItems: 'center', marginBottom: 22 },
  brandIcon: {
    width: 64,
    height: 64,
    marginBottom: 15,
    borderRadius: 20,
    backgroundColor: '#0071e3',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0071e3',
    shadowOpacity: 0.18,
    shadowRadius: 13,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  brandEmoji: { fontSize: 29 },
  brandName: { color: '#1d1d1f', fontSize: 24, fontWeight: '700', letterSpacing: -0.8 },
  brandSubtitle: { color: '#6e6e73', fontSize: 14, marginTop: 5 },
  card: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.035)',
    borderRadius: 24,
    padding: 22,
    shadowColor: '#1d1d1f',
    shadowOpacity: 0.06,
    shadowRadius: 25,
    shadowOffset: { width: 0, height: 9 },
    elevation: 3,
  },
  cardHeading: { alignItems: 'center', marginBottom: 21 },
  title: { color: '#1d1d1f', fontSize: 23, fontWeight: '700', letterSpacing: -0.6, textAlign: 'center' },
  description: { color: '#6e6e73', fontSize: 14, lineHeight: 20, marginTop: 6, textAlign: 'center' },
  demoNotice: { borderRadius: 13, backgroundColor: '#eaf3ff', padding: 12, marginBottom: 18 },
  demoNoticeTitle: { color: '#005fbe', fontSize: 12, fontWeight: '700', marginBottom: 3 },
  demoNoticeText: { color: '#4c627c', fontSize: 11, lineHeight: 16 },
  notice: { color: '#176b42', backgroundColor: '#e9f7ef', borderRadius: 11, padding: 11, marginBottom: 15, fontSize: 12, lineHeight: 18 },
  fieldGroup: { marginBottom: 15 },
  label: { color: '#6e6e73', fontSize: 14, fontWeight: '500', marginBottom: 7 },
  input: {
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: '#1d1d1f',
    backgroundColor: '#fbfbfd',
    borderWidth: 1,
    borderColor: '#e8e8ed',
    borderRadius: 13,
    fontSize: 15,
  },
  helper: { color: '#6e6e73', fontSize: 11, lineHeight: 16, marginTop: 7 },
  helperTop: { marginTop: -8, marginBottom: 14 },
  primaryButton: {
    minHeight: 47,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0071e3',
    borderRadius: 999,
    paddingHorizontal: 18,
    marginTop: 3,
    marginBottom: 15,
  },
  primaryButtonText: { color: '#ffffff', fontSize: 14, fontWeight: '700' },
  pressed: { opacity: 0.84, transform: [{ scale: 0.99 }] },
  link: { color: '#0071e3', fontSize: 14, textAlign: 'center' },
  linkStrong: { fontWeight: '700' },
  centerLink: { alignItems: 'center', marginBottom: 10 },
  signupLine: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', marginTop: 7 },
  mutedText: { color: '#6e6e73', fontSize: 14 },
  footerText: { color: '#8b8b92', fontSize: 11, textAlign: 'center', marginTop: 18 },
  groupLabel: { color: '#1d1d1f', fontSize: 14, fontWeight: '600', marginBottom: 9 },
  roleGroup: { marginBottom: 17 },
  roleOption: { minHeight: 35, flexDirection: 'row', alignItems: 'center', gap: 10 },
  radio: { width: 19, height: 19, borderWidth: 1.5, borderColor: '#b7b7bd', borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  radioSelected: { borderColor: '#0071e3' },
  radioDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#0071e3' },
  roleLabel: { color: '#1d1d1f', fontSize: 14 },
  selectButton: { minHeight: 48, borderRadius: 13, borderWidth: 1, borderColor: '#e8e8ed', backgroundColor: '#fbfbfd', paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  selectValue: { color: '#1d1d1f', fontSize: 15 },
  chevron: { color: '#6e6e73', fontSize: 18 },
  optionList: { borderWidth: 1, borderColor: '#e8e8ed', borderRadius: 13, marginTop: 5, overflow: 'hidden', backgroundColor: '#fff' },
  option: { paddingHorizontal: 14, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: '#f0f0f3' },
  optionText: { color: '#1d1d1f', fontSize: 14 },
  optionSelected: { color: '#0071e3', fontWeight: '700' },
  infoBox: { borderRadius: 12, backgroundColor: '#eaf3ff', padding: 12, marginBottom: 15 },
  infoText: { color: '#425a73', fontSize: 11, lineHeight: 17 },
});
