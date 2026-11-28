// Deterministic qualification; AI output cannot authorize delivery.
export const QUESTIONS = Object.freeze([
  'Jak masz na imię? Użyj fikcyjnych danych.',
  'Jaka jest nazwa przykładowej firmy?',
  'W jakiej branży działa firma?',
  'Wybierz przykładowy pakiet: Podstawowy (1500 PLN) lub Premium (2500 PLN).',
  'Podaj przykładowy adres w domenie example.com.',
  'Podaj fikcyjny numer telefonu, np. 000000000.'
]);
const normalize = (value) => typeof value === 'string' ? value.trim() : '';
export function validateAnswer(step, value) {
  const text = normalize(value);
  if (!Number.isInteger(step) || step < 0 || step >= QUESTIONS.length) return null;
  if (!text || text.length > 160 || /[\u0000-\u001f\u007f]/u.test(text)) return null;
  if (step === 3) {
    const packageName = text.toLowerCase();
    return packageName === 'podstawowy' ? 'Podstawowy' : packageName === 'premium' ? 'Premium' : null;
  }
  if (step === 4 && !/^[a-z0-9._%+-]+@example\.com$/i.test(text)) return null;
  // Public demonstration deliberately rejects real telephone numbers.
  if (step === 5 && text !== '000000000') return null;
  return text;
}
export function validateAnswers(answers) {
  if (!Array.isArray(answers) || answers.length > QUESTIONS.length) return null;
  const values = Array.from(answers, (value, step) => validateAnswer(step, value));
  return values.includes(null) ? null : values;
}
export function advance(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { status: 400, error: 'Nieprawidłowe żądanie.' };
  const answers = validateAnswers(body.answers);
  if (!answers || answers.length === QUESTIONS.length || typeof body.message !== 'string' || body.message.length > 160) return { status: 400, error: 'Nieprawidłowy stan rozmowy.' };
  const value = validateAnswer(answers.length, body.message);
  if (value === null) return { status: 422, error: 'Nieprawidłowa odpowiedź. ' + QUESTIONS[answers.length] };
  const next = [...answers, value];
  return { status: 200, answers: next, step: next.length, text: QUESTIONS[next.length] ?? 'Dane demonstracyjne są gotowe. Zatwierdź symulację przekazania.' };
}
export function confirm(body) {
  if (!body || typeof body !== 'object' || body.confirm !== true) return { status: 400, error: 'Wymagane jawne potwierdzenie.' };
  const answers = validateAnswers(body.answers);
  if (!answers || answers.length !== QUESTIONS.length) return { status: 422, error: 'Uzupełnij wszystkie sześć odpowiedzi.' };
  // No network call, no persistent storage, no real CRM receipt.
  return { status: 200, mode: 'demo', simulated: true, delivered: false, text: 'Symulacja zakończona. Żadne dane nie zostały wysłane do CRM.' };
}
