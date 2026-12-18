"""Integration tests for the diary app; all writes go to a temporary SQLite DB."""

import os
import sys
import tempfile
import unittest
from pathlib import Path


PROJECT_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT_DIR))
TEST_STORAGE = tempfile.TemporaryDirectory(prefix="dnevnik-test-")
TEST_DB = Path(TEST_STORAGE.name) / "diary-tests.sqlite"
os.environ["DIARY_DATABASE_URL"] = f"sqlite:///{TEST_DB.as_posix()}"
os.environ["ADMIN_PASSWORD"] = "TestOnly-Admin-Password-2026!"

from app import app, db, diary_today_iso, initialize_database  # noqa: E402
from models import Classroom, Grade, Lesson, Student, Teacher  # noqa: E402
from werkzeug.security import generate_password_hash  # noqa: E402


class DiaryWorkflowTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        app.config.update(TESTING=True, SECRET_KEY="test-session-key-only")

    def setUp(self):
        self.client = app.test_client()
        with app.app_context():
            db.session.remove()
            db.drop_all()
            initialize_database()
            classroom = Classroom.query.filter_by(name="9-А").one()
            self.class_id = classroom.id
            db.session.add(
                Teacher(
                    username="test_homeroom",
                    password=generate_password_hash("Homeroom-Test-Password-2026!"),
                    full_name="Тестовый классный руководитель",
                    subject="Классное руководство",
                    role="homeroom",
                    class_id=classroom.id,
                )
            )
            db.session.add(
                Lesson(
                    date=diary_today_iso(),
                    lesson_number=9,
                    subject="Математика",
                    topic="Сегодняшнее расписание для проверки",
                    homework="Тестовое задание",
                    class_id=classroom.id,
                )
            )
            db.session.commit()

    def tearDown(self):
        with app.app_context():
            db.session.remove()

    def _token(self, path):
        response = self.client.get(path)
        self.assertEqual(response.status_code, 200)
        with self.client.session_transaction() as session:
            token = session.get("edit_token")
        self.assertTrue(token)
        return token

    def _login_homeroom(self):
        response = self.client.post(
            "/login",
            data={
                "username": "test_homeroom",
                "password": "Homeroom-Test-Password-2026!",
            },
        )
        self.assertEqual(response.status_code, 302)

    def test_registration_then_login_and_invalid_password(self):
        token = self._token("/register")
        registered = self.client.post(
            "/register",
            data={
                "csrf_token": token,
                "full_name": "Тестовый Учитель",
                "role": "subject",
                "subject": "Математика",
                "username": "math_teacher_test",
                "password": "Registration-Test-2026!",
            },
        )
        self.assertEqual(registered.status_code, 302)
        self.assertIn("/login", registered.headers["Location"])

        wrong = self.client.post(
            "/login",
            data={"username": "math_teacher_test", "password": "wrong-password"},
        )
        self.assertEqual(wrong.status_code, 200)
        self.assertIn("Неверный логин или пароль".encode(), wrong.data)

        accepted = self.client.post(
            "/login",
            data={
                "username": "math_teacher_test",
                "password": "Registration-Test-2026!",
            },
        )
        self.assertEqual(accepted.status_code, 302)
        self.assertEqual(accepted.headers["Location"], "/")
        with self.client.session_transaction() as session:
            self.assertIsInstance(session.get("teacher_id"), int)

    def test_homeroom_can_add_and_delete_student(self):
        self._login_homeroom()
        token = self._token("/add_student")
        added = self.client.post(
            "/add_student",
            data={
                "csrf_token": token,
                "name": "Тестовый Ученик",
                "birth": "2009-03-12",
                "phone": "+7 900 111-22-33",
                "parent": "Тестовый родитель",
            },
        )
        self.assertEqual(added.status_code, 302)
        with app.app_context():
            student = Student.query.filter_by(full_name="Тестовый Ученик").one()
            student_id = student.id
            self.assertEqual(student.class_id, self.class_id)

        deleted = self.client.post(
            f"/student/{student_id}/delete",
            data={"csrf_token": token},
        )
        self.assertEqual(deleted.status_code, 302)
        with app.app_context():
            self.assertIsNone(db.session.get(Student, student_id))

    def test_homeroom_can_add_and_delete_lesson(self):
        self._login_homeroom()
        token = self._token("/add_lesson")
        added = self.client.post(
            "/add_lesson",
            data={
                "csrf_token": token,
                "date": "2099-02-01",
                "lesson_number": "9",
                "subject": "Математика",
                "topic": "Тестовая тема",
                "homework": "Тестовое задание",
            },
        )
        self.assertEqual(added.status_code, 302)
        with app.app_context():
            lesson = Lesson.query.filter_by(topic="Тестовая тема").one()
            lesson_id = lesson.id
            self.assertEqual(lesson.class_id, self.class_id)

        deleted = self.client.post(
            f"/lesson/{lesson_id}/delete",
            data={"csrf_token": token},
        )
        self.assertEqual(deleted.status_code, 302)
        with app.app_context():
            self.assertIsNone(db.session.get(Lesson, lesson_id))

    def test_admin_login_opens_admin_panel(self):
        response = self.client.post(
            "/login",
            data={
                "username": "admin",
                "password": "TestOnly-Admin-Password-2026!",
            },
        )
        self.assertEqual(response.status_code, 302)
        self.assertEqual(response.headers["Location"], "/admin")
        with self.client.session_transaction() as session:
            self.assertEqual(session.get("account_role"), "admin")

    def test_student_registration_requires_matching_roster_details_and_portal_renders(self):
        with app.app_context():
            student = Student(
                full_name="Тестовый Ученик Дневника",
                birth_date="2009-03-12",
                phone="Тестовые данные",
                parent_info="Тестовые данные",
                class_id=self.class_id,
            )
            db.session.add(student)
            db.session.flush()
            lesson = Lesson(
                date=diary_today_iso(),
                lesson_number=10,
                subject="Математика",
                topic="Тестовая тема ученика",
                homework="Решить тестовые задачи",
                class_id=self.class_id,
            )
            db.session.add(lesson)
            db.session.flush()
            db.session.add(
                Grade(
                    student_id=student.id,
                    lesson_id=lesson.id,
                    value="4",
                    comment="Тестовый комментарий",
                )
            )
            student_id = student.id
            db.session.commit()

        token = self._token("/register")
        registration = {
            "csrf_token": token,
            "full_name": "Тестовый Ученик Дневника",
            "role": "student",
            "class_id": str(self.class_id),
            "birth_date": "2009-03-12",
            "username": "student_diary_test",
            "password": "Student-Test-Password-2026!",
        }
        mismatch = dict(registration, birth_date="2009-03-13")
        rejected = self.client.post("/register", data=mismatch)
        self.assertEqual(rejected.status_code, 302)
        with app.app_context():
            self.assertIsNone(Teacher.query.filter_by(username="student_diary_test").first())

        accepted = self.client.post("/register", data=registration)
        self.assertEqual(accepted.status_code, 302)
        self.assertIn("/login", accepted.headers["Location"])

        login = self.client.post(
            "/login",
            data={
                "username": "student_diary_test",
                "password": "Student-Test-Password-2026!",
            },
        )
        self.assertEqual(login.status_code, 302)
        self.assertEqual(login.headers["Location"], "/student")
        portal = self.client.get("/student")
        self.assertEqual(portal.status_code, 200)
        for content in (
            "ЛИЧНЫЙ КАБИНЕТ УЧЕНИКА",
            "Средний балл",
            "Домашние задания",
            "Расписание на сегодня",
            "Решить тестовые задачи",
            "Последние уроки",
            "Тестовая тема ученика",
            "Тестовый комментарий",
        ):
            self.assertIn(content.encode(), portal.data)
        self.assertIn(b"4.0", portal.data)

    def test_teacher_and_admin_sections_render(self):
        with app.app_context():
            first_student_id = Student.query.filter_by(class_id=self.class_id).first().id
            admin_id = Teacher.query.filter_by(username="admin").one().id

        self._login_homeroom()
        for path in (
            "/",
            "/attendance",
            "/add_student",
            "/add_lesson",
            f"/student/{first_student_id}",
            f"/student/{first_student_id}/edit",
        ):
            with self.subTest(path=path):
                response = self.client.get(path)
                self.assertEqual(response.status_code, 200, response.get_data(as_text=True)[:500])
                if path == "/":
                    self.assertIn("Сегодняшнее расписание для проверки".encode(), response.data)

        self.client.get("/logout")
        with app.app_context():
            subject_teacher = Teacher(
                username="test_math_teacher",
                password=generate_password_hash("Subject-Test-Password-2026!"),
                full_name="Тестовый учитель математики",
                subject="Математика",
                role="subject",
            )
            db.session.add(subject_teacher)
            db.session.commit()
            graded_student = Student.query.filter_by(class_id=self.class_id).first()
            math_lesson = Lesson.query.filter_by(
                class_id=self.class_id,
                subject="Математика",
            ).first()
            grade_target = (graded_student.id, math_lesson.id)

        subject_login = self.client.post(
            "/login",
            data={
                "username": "test_math_teacher",
                "password": "Subject-Test-Password-2026!",
            },
        )
        self.assertEqual(subject_login.status_code, 302)
        journal = self.client.get("/")
        self.assertEqual(journal.status_code, 200)
        self.assertIn("Оценка и комментарий".encode(), journal.data)
        self.assertIn("Сегодня · расписание".encode(), journal.data)
        self.assertIn("Сегодняшнее расписание для проверки".encode(), journal.data)
        with self.client.session_transaction() as session:
            grade_token = session.get("edit_token")
        saved_grade = self.client.post(
            "/save_grade_and_comment",
            data={
                "csrf_token": grade_token,
                "student_id": str(grade_target[0]),
                "lesson_id": str(grade_target[1]),
                "grade": "5",
                "comment": "Тестовая оценка",
            },
        )
        self.assertEqual(saved_grade.status_code, 302)
        with app.app_context():
            stored_grade = Grade.query.filter_by(
                student_id=grade_target[0],
                lesson_id=grade_target[1],
            ).one()
            self.assertEqual(stored_grade.value, "5")
            self.assertEqual(stored_grade.comment, "Тестовая оценка")
        self.assertEqual(self.client.get("/attendance").status_code, 200)
        self.client.get("/logout")

        admin_login = self.client.post(
            "/login",
            data={
                "username": "admin",
                "password": "TestOnly-Admin-Password-2026!",
            },
        )
        self.assertEqual(admin_login.status_code, 302)
        for path in (
            "/admin",
            f"/admin/teacher/{admin_id}/edit",
            "/admin/class/add",
            f"/admin/class/{self.class_id}/edit",
        ):
            with self.subTest(path=path):
                response = self.client.get(path)
                self.assertEqual(response.status_code, 200, response.get_data(as_text=True)[:500])
                self.assertIn(b"text/html", response.content_type.encode())

    def test_admin_labels_student_accounts_and_removes_duplicate_add_actions(self):
        with app.app_context():
            student = Student.query.filter_by(class_id=self.class_id).first()
            student_id = student.id
            student_account = Teacher(
                username="student_account_admin_test",
                password=generate_password_hash("Student-Account-Test-2026!"),
                full_name=student.full_name,
                subject="",
                role="student",
                class_id=self.class_id,
                student_id=student_id,
            )
            db.session.add(student_account)
            db.session.commit()
            account_id = student_account.id

        admin_login = self.client.post(
            "/login",
            data={
                "username": "admin",
                "password": "TestOnly-Admin-Password-2026!",
            },
        )
        self.assertEqual(admin_login.status_code, 302)

        response = self.client.get("/admin")
        self.assertEqual(response.status_code, 200)
        html = response.get_data(as_text=True)
        student_row = next(
            row for row in html.split("<tr>")
            if "student_account_admin_test" in row
        )
        self.assertIn("Ученик", student_row)
        self.assertNotIn("Учитель-предметник", student_row)
        self.assertIn("9-А", student_row)
        self.assertEqual(html.count("+ Пользователь"), 1)
        self.assertEqual(html.count("+ Класс"), 1)
        self.assertNotIn("+ Добавить класс", html)

        edit_path = f"/admin/teacher/{account_id}/edit"
        edit_page = self.client.get(edit_path)
        self.assertEqual(edit_page.status_code, 200)
        self.assertIn("Ученик привязан к существующей карточке".encode(), edit_page.data)
        token = self._token(edit_path)
        saved = self.client.post(
            edit_path,
            data={
                "csrf_token": token,
                "full_name": "Обновлённый тестовый ученик",
                "username": "student_account_admin_test",
                "role": "student",
            },
        )
        self.assertEqual(saved.status_code, 302)
        with app.app_context():
            updated_account = db.session.get(Teacher, account_id)
            updated_student = db.session.get(Student, student_id)
            self.assertEqual(updated_account.role, "student")
            self.assertEqual(updated_account.class_id, self.class_id)
            self.assertEqual(updated_student.full_name, "Обновлённый тестовый ученик")

        blocked_role_change = self.client.post(
            edit_path,
            data={
                "csrf_token": token,
                "full_name": "Обновлённый тестовый ученик",
                "username": "student_account_admin_test",
                "role": "subject",
                "subject": "Математика",
            },
        )
        self.assertEqual(blocked_role_change.status_code, 302)
        with app.app_context():
            self.assertEqual(db.session.get(Teacher, account_id).role, "student")

    def test_unauthenticated_user_is_redirected_to_login(self):
        response = self.client.get("/add_student")
        self.assertEqual(response.status_code, 302)
        self.assertIn("/login", response.headers["Location"])


if __name__ == "__main__":
    unittest.main()
