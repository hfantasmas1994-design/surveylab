/**
 * Validation Utilities for SurveyLab
 */

export function validateEmail(email) {
  if (!email || !email.trim()) {
    return { valid: false, message: 'El correo electronico es requerido' };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { valid: false, message: 'Ingresa un correo electronico valido' };
  }
  return { valid: true, message: '' };
}

export function validatePassword(password) {
  if (!password) {
    return { valid: false, message: 'La contraseña es requerida', strength: 'none' };
  }
  if (password.length < 8) {
    return { valid: false, message: 'La contraseña debe tener al menos 8 caracteres', strength: 'weak' };
  }
  if (!/\d/.test(password)) {
    return { valid: false, message: 'La contraseña debe contener al menos un numero', strength: 'weak' };
  }

  const strength = getPasswordStrength(password);
  let strengthLabel = 'weak';
  if (strength >= 80) strengthLabel = 'strong';
  else if (strength >= 50) strengthLabel = 'medium';

  return { valid: true, message: '', strength: strengthLabel };
}

export function getPasswordStrength(password) {
  if (!password) return 0;
  let score = 0;

  // Length
  if (password.length >= 8) score += 20;
  if (password.length >= 12) score += 15;
  if (password.length >= 16) score += 10;

  // Character variety
  if (/[a-z]/.test(password)) score += 10;
  if (/[A-Z]/.test(password)) score += 15;
  if (/\d/.test(password)) score += 15;
  if (/[^A-Za-z0-9]/.test(password)) score += 15;

  return Math.min(score, 100);
}

export function validateRequired(value, fieldName = 'Este campo') {
  if (value === null || value === undefined || (typeof value === 'string' && !value.trim())) {
    return { valid: false, message: `${fieldName} es requerido` };
  }
  return { valid: true, message: '' };
}

export function validateSurveyTitle(title) {
  if (!title || !title.trim()) {
    return { valid: false, message: 'El titulo de la encuesta es requerido' };
  }
  if (title.trim().length < 3) {
    return { valid: false, message: 'El titulo debe tener al menos 3 caracteres' };
  }
  if (title.trim().length > 200) {
    return { valid: false, message: 'El titulo no puede exceder 200 caracteres' };
  }
  return { valid: true, message: '' };
}

export function validateQuestion(question) {
  const errors = [];

  if (!question.text || !question.text.trim()) {
    errors.push('El texto de la pregunta es requerido');
  }

  if (!question.type) {
    errors.push('El tipo de pregunta es requerido');
  }

  // Type-specific validations
  if (['single_choice', 'multiple_choice'].includes(question.type)) {
    if (!question.options || question.options.length < 2) {
      errors.push('Las preguntas de seleccion necesitan al menos 2 opciones');
    }
  }

  if (question.type === 'likert') {
    const points = question.settings?.points || question.settings?.scalePoints;
    if (points && ![3, 4, 5, 7, 10].includes(points)) {
      errors.push('Los puntos de la escala Likert deben ser 3, 4, 5, 7 o 10');
    }
  }

  if (question.type === 'number') {
    const min = question.settings?.min;
    const max = question.settings?.max;
    if (min !== undefined && max !== undefined && min >= max) {
      errors.push('El valor minimo debe ser menor que el maximo');
    }
  }

  if (question.type === 'ranking') {
    if (!question.options || question.options.length < 2) {
      errors.push('Las preguntas de ranking necesitan al menos 2 opciones');
    }
  }

  return { valid: errors.length === 0, errors };
}

export function validateSection(section) {
  const errors = [];

  if (!section.title || !section.title.trim()) {
    errors.push('El titulo de la seccion es requerido');
  }

  return { valid: errors.length === 0, errors };
}
