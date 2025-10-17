from app import db
from app.models import User
from datetime import date  # Добавить импорт

def init_db():
    db.create_all()
    
    # Создаем тестового пользователя для демонстрации
    if not User.query.filter_by(phone='+79991234567').first():
        test_user = User(
            full_name='Тестовый Пользователь',
            phone='+79991234567',
            email='test@example.com',
            date_of_birth=date(1990, 1, 1)  # Используем объект date
        )
        test_user.set_password('password123')
        db.session.add(test_user)
        db.session.commit()