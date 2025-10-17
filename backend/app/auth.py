from flask import Blueprint, request, jsonify
from app.models import User
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from datetime import datetime

import app
import re

auth_bp = Blueprint('auth', __name__)

def validate_phone(phone):
    """Валидация номера телефона"""
    pattern = r'^\+7\d{10}$'
    return re.match(pattern, phone) is not None

def validate_email(email):
    """Валидация email"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

@auth_bp.route('/check-phone', methods=['POST'])
def check_phone():
    data = request.get_json()
    phone = data.get('phone', '').strip()
    
    if not phone:
        return jsonify({'error': 'Номер телефона обязателен'}), 400
    
    if not validate_phone(phone):
        return jsonify({'error': 'Неверный формат номера телефона. Используйте формат: +79991234567'}), 400
    
    user = User.query.filter_by(phone=phone).first()
    
    return jsonify({
        'exists': user is not None,
        'message': 'Пользователь найден' if user else 'Пользователь не найден'
    })

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    phone = data.get('phone', '').strip()
    password = data.get('password', '')
    
    if not phone or not password:
        return jsonify({'error': 'Номер телефона и пароль обязательны'}), 400
    
    user = User.query.filter_by(phone=phone).first()
    
    if not user or not user.check_password(password):
        return jsonify({'error': 'Неверный номер телефона или пароль'}), 401
    
    access_token = create_access_token(identity=user.id)
    
    return jsonify({
        'message': 'Вход выполнен успешно',
        'access_token': access_token,
        'user': user.to_dict()
    })

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    
    # Валидация обязательных полей
    required_fields = ['full_name', 'phone', 'email', 'date_of_birth', 'password']
    for field in required_fields:
        if not data.get(field):
            return jsonify({'error': f'Поле {field} обязательно'}), 400
    
    full_name = data.get('full_name', '').strip()
    phone = data.get('phone', '').strip()
    email = data.get('email', '').strip().lower()
    date_of_birth = data.get('date_of_birth')
    password = data.get('password')
    
    # Валидация номера телефона
    if not validate_phone(phone):
        return jsonify({'error': 'Неверный формат номера телефона. Используйте формат: +79991234567'}), 400
    
    # Валидация email
    if not validate_email(email):
        return jsonify({'error': 'Неверный формат email'}), 400
    
    # Проверка уникальности номера телефона и email
    if User.query.filter_by(phone=phone).first():
        return jsonify({'error': 'Пользователь с таким номером телефона уже существует'}), 400
    
    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'Пользователь с таким email уже существует'}), 400
    
    # Валидация даты рождения
    try:
        dob = datetime.strptime(date_of_birth, '%Y-%m-%d').date()
        if dob >= datetime.today():
            return jsonify({'error': 'Дата рождения не может быть в будущем'}), 400
    except ValueError:
        return jsonify({'error': 'Неверный формат даты рождения. Используйте формат: ГГГГ-ММ-ДД'}), 400
    
    # Валидация пароля
    if len(password) < 6:
        return jsonify({'error': 'Пароль должен содержать минимум 6 символов'}), 400
    
    # Создание пользователя
    try:
        user = User(
            full_name=full_name,
            phone=phone,
            email=email,
            date_of_birth=dob
        )
        user.set_password(password)
        
        app.db.session.add(user)
        app.db.session.commit()
        
        access_token = create_access_token(identity=user.id)
        
        return jsonify({
            'message': 'Пользователь успешно зарегистрирован',
            'access_token': access_token,
            'user': user.to_dict()
        }), 201
        
    except Exception as e:
        app.db.session.rollback()
        # Логировать ошибку для разработки
        app.logger.error(f"Error creating user: {str(e)}")
        return jsonify({'error': 'Ошибка при создании пользователя'}), 500

@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_current_user():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({'error': 'Пользователь не найден'}), 404
    
    return jsonify({'user': user.to_dict()})

@auth_bp.route('/update-logo', methods=['POST'])
def update_logo():
    """Эндпоинт для обновления логотипа приложения"""
    data = request.get_json()
    logo_url = data.get('logo_url')
    
    # В реальном приложении здесь была бы логика сохранения логотипа
    # Для демонстрации просто возвращаем успех
    return jsonify({
        'message': 'Логотип обновлен',
        'logo_url': logo_url
    })