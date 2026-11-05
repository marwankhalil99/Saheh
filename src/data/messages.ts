/**
 * ============================================================
 * UI MESSAGES — src/data/messages.ts
 * ============================================================
 * Arabic UI messages the tests assert on.
 * Arabic is the application's default language.
 * ============================================================
 */

export const Messages = {
  // Login
  invalidCredentials: 'البيانات غير صحيحة',
  identifierRequired: 'اكتب البريد الإلكتروني أو رقم الهاتف',

  // Shared fields
  passwordRequired: 'كلمة المرور مطلوبة',
  passwordMismatch: 'كلمتا المرور غير متطابقتين',
  phoneRequired: 'رقم التليفون مطلوب',
  phoneInvalid: 'أدخل رقم تليفون صحيح',

  // Forgot password
  noAccountForPhone: 'لا يوجد حساب بهذا الرقم',

  // Phone verification
  doctorNotRegistered: 'لم نجد طبيبًا مسجلاً بهذا الرقم',
  accountAlreadyExists: 'لهذا الرقم حساب بالفعل',


  // Shown for any code except the test code, because tests block the Firebase SMS
  otpNotAccepted: 'لم يتم إرسال رسالة بعد',

  // Registration
  phoneAlreadyRegistered: 'رقم التليفون هذا مسجل بالفعل',
  doctorNameArRequired: 'اسم الطبيب بالعربية مطلوب',
  doctorNameEnRequired: 'اسم الطبيب بالإنجليزية مطلوب',
  specialtyRequired: 'التخصص مطلوب',
  degreeRequired: 'الدرجة العلمية مطلوبة',
  registrationSuccess: 'تم حفظ بيانات الطبيب',
} as const;
