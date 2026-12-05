// Texts of the app: [Darija, Arabic (فصحى), English, Français (only some rows)]. Placeholders look like {n}.
window.KUNNASH_I18N = {
  app: ['الكنّاش', 'الكنّاش', 'Kunnash'],
  // statuses
  st_paid: ['تخلّص', 'مسدَّد', 'Paid', "Payé"],
  st_late: ['فات بـ {n} يوم', 'متأخر {n} يوم', '{n} days late', "En retard de {n} jours"],
  st_today: ['اليوم', 'اليوم', 'Today', "Aujourd'hui"],
  st_tomorrow: ['غدا', 'غدًا', 'Tomorrow', "Demain"],
  st_soon: ['بقاو {n} أيام', 'بعد {n} أيام', 'In {n} days', "Dans {n} jours"],
  st_open: ['مفتوح', 'مفتوح', 'Open', "Ouvert"],
  // spaces & tags
  all: ['الكل', 'الكل', 'All'],
  perso: ['🏠 شخصي', '🏠 شخصي', '🏠 Personal'],
  biz: ['💼 بيزنس', '💼 أعمال', '💼 Business'],
  kind: ['النوع', 'النوع', 'Type'],
  // sync
  not_linked: ['ما مربوطش', 'غير مرتبط', 'Not linked'],
  saved: ['محفوظ', 'محفوظ', 'Saved'],
  syncing: ['كيتزامن…', 'جارٍ المزامنة…', 'Syncing…'],
  sync_err: ['ما تزامنش', 'فشلت المزامنة', 'Sync failed'],
  offline: ['بلا أنترنيت', 'بلا إنترنت', 'Offline'],
  debt: ['دين', 'دين', 'Debt'],
  // gate
  welcome: ['مرحبا ف الكنّاش', 'مرحبًا بك في الكنّاش', 'Welcome to Kunnash'],
  welcome_p: ['سجّل شكون عندك عندو وشكون عندو عندك، شخصي ولا بيزنس. دخل بحساب Google باش يبقاو محفوظين حتى إلا بدلتي التيليفون.', 'سجّل ديونك وديون الآخرين عليك، الشخصية والتجارية. سجّل الدخول بحساب Google لتبقى بياناتك محفوظة حتى إن غيّرت هاتفك.', 'Track who owes you and who you owe, personal or business. Sign in with Google so nothing is lost, even if you change phones.'],
  continue_google: ['كمّل بـ Google', 'المتابعة باستخدام Google', 'Continue with Google'],
  local_only: ['كمّل بلا حساب (غير ف هاد التيليفون)', 'المتابعة بدون حساب (على هذا الهاتف فقط)', 'Continue without an account (this phone only)'],
  language: ['اللغة', 'اللغة', 'Language'],
  // home
  hello_name: ['مرحبا {n}', 'مرحبًا {n}', 'Hi {n}'],
  hello_anon: ['سجّل الديون ديالك', 'سجّل ديونك', 'Track your debts'],
  net_biz: ['الصافي ديال البيزنس', 'صافي الأعمال', 'Business balance'],
  net_perso: ['الصافي الشخصي', 'الصافي الشخصي', 'Personal balance'],
  net_all: ['الصافي ديالك', 'رصيدك الصافي', 'Your balance'],
  net_pos: ['الناس عليهم ليك أكثر من لي عليك', 'ما لك عند الناس أكثر مما عليك', 'People owe you more than you owe'],
  net_neg: ['نتا عليك أكثر من لي عند الناس', 'ما عليك أكثر مما لك عند الناس', 'You owe more than people owe you'],
  net_zero: ['كلشي متعادل', 'الحساب متعادل', 'All even'],
  owed_to_me: ['عندي عند الناس', 'لي عند الناس', 'Owed to me'],
  i_owe: ['عليا للناس', 'عليّ للناس', 'I owe'],
  other_cur: ['+ عملات أخرى:', '+ عملات أخرى:', '+ Other currencies:'],
  empty_title: ['الكنّاش خاوي', 'الكنّاش فارغ', 'Nothing here yet'],
  empty_p: ['كليكي على <b>+</b> لتحت باش تزيد أول دين: شي حد سلفتيه، ولا شي حد تسلفتي منو.', 'اضغط على <b>+</b> في الأسفل لإضافة أول دين: شخص أقرضته أو شخص اقترضت منه.', 'Tap <b>+</b> below to add your first debt: someone you lent to, or someone you borrowed from.'],
  add_first: ['+ زيد أول دين', '+ أضف أول دين', '+ Add your first debt'],
  stats: ['📊 الإحصائيات', '📊 الإحصائيات', '📊 Statistics'],
  attention: ['خاصك تنتابه', 'يحتاج انتباهك', 'Needs attention'],
  see_late: ['شوف لي فاتو', 'عرض المتأخرة', 'See overdue'],
  no_alerts: ['ما كاين حتى دين فات ولا قرب الوقت ديالو.', 'لا توجد ديون متأخرة أو قريبة الأجل.', 'Nothing overdue or due soon.'],
  recent: ['آخر الحركات', 'آخر الحركات', 'Recent activity'],
  r_paid_me: ['{n} رجّع ليك', '{n} سدّد لك', '{n} paid you back'],
  r_i_paid: ['خلّصتي {n}', 'سدّدت لـ{n}', 'You paid {n}'],
  r_lent: ['سلفتي {n}', 'أقرضت {n}', 'You lent {n}'],
  r_borrowed: ['تسلفتي من {n}', 'اقترضت من {n}', 'You borrowed from {n}'],
  nothing: ['ما كاين والو هنا.', 'لا شيء هنا.', 'Nothing here.'],
  // stats
  last6: ['آخر 6 شهور ({c})', 'آخر 6 أشهر ({c})', 'Last 6 months ({c})'],
  lent: ['سلّفت', 'أقرضت', 'Lent'],
  borrowed: ['تسلّفت', 'اقترضت', 'Borrowed'],
  chart_label: ['مبيان الشهور', 'رسم بياني للأشهر', 'Monthly chart'],
  back6: ['رجعو ليك ف هاد 6 شهور', 'ما استرجعته خلال 6 أشهر', 'Paid back to you in 6 months'],
  mine: ['عندي', 'لي', 'Owed to me'],
  owe: ['عليا', 'عليّ', 'I owe'],
  top_owers: ['شكون عليه ليك أكثر', 'من عليه لك أكثر', 'Who owes you the most'],
  nobody_owes: ['حتى واحد ما عليه ليك.', 'لا أحد مدين لك.', 'Nobody owes you anything.'],
  on_time: ['شكون كيرجّع ف الوقت', 'من يسدّد في الوقت', 'Who pays back on time'],
  on_time_pct: ['{n}% ف الوقت', '{n}% في الوقت', '{n}% on time'],
  on_time_empty: ['ملي يتخلّصو شي ديون، غادي يبان هنا شكون كيرجّع ف الوقت وشكون كيتعطّل.', 'عند سداد بعض الديون سيظهر هنا من يسدّد في الوقت ومن يتأخر.', 'Once some debts are paid, you will see here who pays on time and who is late.'],
  // people
  people: ['الناس', 'الأشخاص', 'People'],
  n_people: ['{n} أشخاص', '{n} أشخاص', '{n} people'],
  search_people: ['قلّب بالسمية ولا الرقم…', 'ابحث بالاسم أو الرقم…', 'Search by name or number…'],
  search: ['بحث', 'بحث', 'Search'],
  even: ['صافي', 'متعادل', 'Even'],
  overdue: ['فات الوقت', 'متأخر', 'Overdue'],
  n_open: ['{n} مفتوحين', '{n} مفتوحة', '{n} open'],
  none_found: ['ما لقينا حتى واحد.', 'لم يُعثر على أحد.', 'No one found.'],
  people_empty: ['ملي تزيد دين، الشخص كيتزاد هنا بوحدو.', 'عند إضافة دين، يُضاف الشخص هنا تلقائيًا.', 'When you add a debt, the person shows up here.'],
  // debts list
  debts: ['الديون', 'الديون', 'Debts'],
  n_results: ['{n} نتيجة', '{n} نتيجة', '{n} results'],
  net_word: ['الصافي', 'الصافي', 'Net'],
  search_debts: ['قلّب بالسمية ولا الملاحظة…', 'ابحث بالاسم أو الملاحظة…', 'Search by name or note…'],
  f_open: ['مفتوحين', 'مفتوحة', 'Open'],
  f_late: ['فات الوقت', 'متأخرة', 'Overdue'],
  f_paid: ['تخلّصو', 'مسدَّدة', 'Paid'],
  f_archived: ['الأرشيف', 'الأرشيف', 'Archive'],
  d_both: ['عندي + عليا', 'لي + عليّ', 'Both'],
  no_debts: ['ما كاين حتى دين هنا.', 'لا توجد ديون هنا.', 'No debts here.'],
  // settings
  settings: ['الإعدادات', 'الإعدادات', 'Settings'],
  sync_google: ['المزامنة مع Google', 'المزامنة مع Google', 'Google sync'],
  sync_off_p: ['المزامنة مازال ما تفعّلاتش ف هاد النسخة. دابا المعلومات محفوظة غير ف هاد التيليفون، دير نسخة احتياطية من وقت لآخر.', 'المزامنة غير مفعّلة في هذه النسخة. البيانات محفوظة على هذا الهاتف فقط، فاحرص على النسخ الاحتياطي من حين لآخر.', 'Sync is not turned on in this version. Your data is only on this phone, so make a backup now and then.'],
  google_acc: ['حساب Google', 'حساب Google', 'Google account'],
  synced_p: ['المعلومات محفوظة ف السحاب ومربوطة بهاد الحساب. إلا بدلتي التيليفون ولا جات update، دخل بنفس Gmail وكلشي كيرجع.', 'بياناتك محفوظة في السحابة ومرتبطة بهذا الحساب. إن غيّرت هاتفك أو حدّثت التطبيق، سجّل الدخول بنفس Gmail وستعود كلها.', 'Your data is saved in the cloud and linked to this account. New phone or app update? Sign in with the same Gmail and everything comes back.'],
  sync_now: ['زامن دابا', 'زامِن الآن', 'Sync now'],
  sign_out: ['خرج', 'تسجيل الخروج', 'Sign out'],
  link_google: ['ربط مع Google', 'الربط مع Google', 'Link Google'],
  link_google_p: ['دابا المعلومات غير ف هاد التيليفون. اربط Gmail باش يتحفظو ف السحاب ويبانو ف أي تيليفون ولا PC.', 'البيانات الآن على هذا الهاتف فقط. اربط Gmail لحفظها في السحابة والوصول إليها من أي جهاز.', 'Right now your data is only on this phone. Link Gmail to save it in the cloud and use it on any phone or PC.'],
  sign_in_google: ['دخل بـ Google', 'تسجيل الدخول بـ Google', 'Sign in with Google'],
  s_debts: ['ديون', 'ديون', 'Debts'],
  s_open: ['مفتوحين', 'مفتوحة', 'Open'],
  s_people: ['أشخاص', 'أشخاص', 'People'],
  notifications: ['التنبيهات', 'التنبيهات', 'Notifications'],
  notif_p: ['كتبان ملي كتحل التطبيق: لي فاتو ولي قربو', 'تظهر عند فتح التطبيق: المتأخرة والقريبة', 'Shown when you open the app: overdue and due soon'],
  notif_no: ['هاد التيليفون ما كيدعمش التنبيهات من المتصفح', 'هذا الهاتف لا يدعم تنبيهات المتصفح', 'This phone does not support browser notifications'],
  main_cur: ['العملة الأساسية', 'العملة الأساسية', 'Main currency'],
  main_cur_p: ['هي لي كتبان ف الصافي', 'تظهر في الرصيد الصافي', 'Used for your balance'],
  pin_lock: ['قفل بكود سري', 'قفل برمز سري', 'PIN lock'],
  pin_lock_p: ['كيطلب الكود ملي تحل التطبيق. البصمة غادي تجي ف نسخة التيليفون', 'يطلب الرمز عند فتح التطبيق. البصمة ستأتي في نسخة الهاتف', 'Asks for the PIN when you open the app. Fingerprint comes in the phone version'],
  theme: ['المظهر', 'المظهر', 'Appearance'],
  th_auto: ['بحال التيليفون', 'حسب الهاتف', 'Like my phone'],
  th_light: ['فاتح', 'فاتح', 'Light'],
  th_dark: ['ليلي', 'داكن', 'Dark'],
  export_csv: ['صدّر Excel (CSV)', 'تصدير Excel (CSV)', 'Export to Excel (CSV)'],
  export_csv_p: ['كاع الديون ف جدول', 'كل الديون في جدول', 'All debts in a table'],
  backup: ['نسخة احتياطية', 'نسخة احتياطية', 'Backup'],
  backup_p: ['ملف فيه كلشي، تقدر ترجعو فأي وقت', 'ملف يحوي كل شيء، يمكنك استرجاعه متى شئت', 'One file with everything, restore it any time'],
  restore: ['رجّع من نسخة احتياطية', 'الاسترجاع من نسخة احتياطية', 'Restore from backup'],
  restore_p: ['كيزيد على لي كاين، ما كيمسحش', 'يضيف إلى الموجود ولا يحذف شيئًا', 'Adds to what you have, deletes nothing'],
  version: ['الكنّاش · النسخة {n}', 'الكنّاش · الإصدار {n}', 'Kunnash · version {n}'],
  install_btn: ['📲 زيد الكنّاش للشاشة ديال التيليفون', '📲 أضف الكنّاش إلى الشاشة الرئيسية', '📲 Add Kunnash to your home screen'],
  install_ios: ['📲 حطّو ف الشاشة بحال تطبيق', '📲 ضعه على الشاشة كتطبيق', '📲 Put it on your home screen'],
  install_ios_p: ['ف Safari: كليكي على زر المشاركة (المربع والسهم)، ومن بعد "Add to Home Screen".', 'في Safari: اضغط زر المشاركة (المربع والسهم)، ثم "إضافة إلى الشاشة الرئيسية".', 'In Safari: tap the Share button (square with arrow), then "Add to Home Screen".'],
  // tabs
  home: ['الرئيسية', 'الرئيسية', 'Home'],
  add_debt: ['زيد دين', 'أضف دينًا', 'Add debt'],
  nav: ['التنقل', 'التنقل', 'Navigation'],
  close: ['سد', 'إغلاق', 'Close'],
  // person sheet
  name: ['السمية', 'الاسم', 'Name'],
  phone: ['الرقم', 'الرقم', 'Phone'],
  pick_contact_short: ['📇 اختار من الكونطاكت', '📇 اختر من جهات الاتصال', '📇 Pick from contacts'],
  save: ['حفظ', 'حفظ', 'Save'],
  call: ['📞 عيّط', '📞 اتصال', '📞 Call'],
  whatsapp: ['💬 واتساب', '💬 واتساب', '💬 WhatsApp'],
  add_phone: ['📇 زيد الرقم ديالو', '📇 أضف رقمه', '📇 Add their number'],
  net_c: ['الصافي {c}', 'الصافي {c}', 'Net {c}'],
  mine_c: ['عندي ({c})', 'لي ({c})', 'Owed to me ({c})'],
  owe_c: ['عليا ({c})', 'عليّ ({c})', 'I owe ({c})'],
  all_even: ['كلشي صافي معاه', 'الحساب معه متعادل', 'All even with them'],
  no_debt: ['ما كاين حتى دين.', 'لا توجد ديون.', 'No debts.'],
  add_with: ['+ زيد دين مع {n}', '+ أضف دينًا مع {n}', '+ Add a debt with {n}'],
  edit: ['تعديل', 'تعديل', 'Edit'],
  delete: ['مسح', 'حذف', 'Delete'],
  del_person_n: ['غادي يتمسحو حتى {n} ديون ديالو.', 'ستُحذف أيضًا {n} ديون مرتبطة به.', 'This also deletes their {n} debts.'],
  sure: ['متأكد؟', 'هل أنت متأكد؟', 'Are you sure?'],
  yes_delete: ['إيه، مسح', 'نعم، احذف', 'Yes, delete'],
  // reminder messages (sent to the other person)
  msg_out: ['السلام {n}، غير بغيت نقولك راه ما نسيتش {a}{note}. إن شاء الله نرجعهم ليك {when}. شكرا بزاف 🙏', 'السلام عليكم {n}، أردت فقط أن أطمئنك أنني لم أنسَ {a}{note}. سأردّها إليك إن شاء الله {when}. شكرًا جزيلًا 🙏', 'Hi {n}, just letting you know I haven\'t forgotten the {a}{note}. I\'ll pay you back {when}. Thanks a lot 🙏'],
  msg_out_note: [' ديال "{n}"', ' الخاصة بـ"{n}"', ' for "{n}"'],
  msg_before: ['قبل {n}', 'قبل {n}', 'before {n}'],
  msg_soon: ['قريب', 'قريبًا', 'soon'],
  msg_in: ['السلام {n}، غير تذكير صغير{note}: باقي {a}{due}. الله يخليك وشكرا 🙏', 'السلام عليكم {n}، تذكير لطيف{note}: المتبقي {a}{due}. وشكرًا لك 🙏', 'Hi {n}, a small reminder{note}: {a} is still pending{due}. Thank you 🙏'],
  msg_in_note: [' بخصوص "{n}"', ' بخصوص "{n}"', ' about "{n}"'],
  msg_in_due: [' (كان الاتفاق {n})', ' (كان الموعد {n})', ' (we agreed on {n})'],
  // detail
  at_person: ['عند {n}', 'عند {n}', '{n} owes me'],
  i_owe_person: ['عليا لـ {n}', 'عليّ لـ{n}', 'I owe {n}'],
  lent_to: ['سلفتي ليه', 'أقرضته', 'You lent'],
  borrowed_from: ['تسلفتي منو', 'اقترضت منه', 'You borrowed'],
  left: ['باقي', 'متبقٍّ', 'left'],
  orig: ['المبلغ الأصلي', 'المبلغ الأصلي', 'Original amount'],
  paid_so_far: ['تخلّص', 'المسدَّد', 'Paid'],
  date: ['التاريخ', 'التاريخ', 'Date'],
  due: ['آخر أجل', 'تاريخ الاستحقاق', 'Due date'],
  no_due: ['بلا تاريخ', 'بدون تاريخ', 'No date'],
  note: ['ملاحظة', 'ملاحظة', 'Note'],
  got_back: ['رجّع ليك شي حاجة؟', 'هل استرجعت شيئًا؟', 'Got some money back?'],
  paid_some: ['خلّصتي شي حاجة؟', 'هل سدّدت شيئًا؟', 'Paid some back?'],
  amount: ['المبلغ', 'المبلغ', 'Amount'],
  all_left: ['الكل', 'الكل', 'All'],
  note_opt: ['ملاحظة (اختياري)', 'ملاحظة (اختياري)', 'Note (optional)'],
  record_pay: ['سجّل الخلاص', 'سجّل الدفعة', 'Record payment'],
  history: ['التاريخ', 'السجل', 'History'],
  you_lent: ['سلفتي', 'أقرضت', 'You lent'],
  you_borrowed: ['تسلفتي', 'اقترضت', 'You borrowed'],
  paid_x: ['تخلّص', 'سُدِّد', 'Paid'],
  del_pay: ['مسح هاد الخلاص', 'حذف هذه الدفعة', 'Delete this payment'],
  receipt: ['🧾 الوصل / الفاتورة', '🧾 الإيصال / الفاتورة', '🧾 Receipt / invoice'],
  view_photo: ['شوف الصورة', 'عرض الصورة', 'View photo'],
  add_photo: ['زيد صورة', 'أضف صورة', 'Add photo'],
  photo: ['صورة', 'صورة', 'Photo'],
  wa_remind: ['💬 ذكّرو ف واتساب', '💬 ذكّره عبر واتساب', '💬 Remind them on WhatsApp'],
  wa_reassure: ['💬 طمّنو ف واتساب', '💬 طمئنه عبر واتساب', '💬 Reassure them on WhatsApp'],
  open_wa: ['💬 فتح واتساب', '💬 فتح واتساب', '💬 Open WhatsApp'],
  copy_msg: ['نسخ الميساج', 'نسخ الرسالة', 'Copy message'],
  no_phone: ['ما عندوش رقم، واتساب غادي يطلب منك تختار الشخص.', 'لا يوجد رقم، سيطلب منك واتساب اختيار الشخص.', 'No number saved, WhatsApp will ask you to pick the person.'],
  add_number: ['زيد الرقم', 'أضف الرقم', 'Add number'],
  unarchive: ['رجّع من الأرشيف', 'إخراج من الأرشيف', 'Unarchive'],
  archive: ['للأرشيف', 'إلى الأرشيف', 'Archive'],
  del_debt: ['مسح الدين', 'حذف الدين', 'Delete debt'],
  del_debt_q: ['متأكد بغيتي تمسح هاد الدين؟', 'هل تريد حذف هذا الدين؟', 'Delete this debt?'],
  // photos
  saving_photo: ['كنحفظو الصورة…', 'جارٍ حفظ الصورة…', 'Saving photo…'],
  bad_photo: ['ما قدرناش نقراو هاد الصورة', 'تعذّرت قراءة الصورة', 'Could not read this photo'],
  no_space: ['ما كاينش البلاصة ف التيليفون', 'لا توجد مساحة كافية على الهاتف', 'Not enough space on the phone'],
  photo_added: ['تزادت الصورة', 'أُضيفت الصورة', 'Photo added'],
  photo_missing: ['الصورة مازال ما وصلاتش لهاد التيليفون', 'لم تصل الصورة إلى هذا الهاتف بعد', 'This photo has not reached this phone yet'],
  receipt_photo: ['صورة الوصل', 'صورة الإيصال', 'Receipt photo'],
  del_photo: ['مسح الصورة', 'حذف الصورة', 'Delete photo'],
  photo_deleted: ['تمسحات', 'حُذفت', 'Deleted'],
  // voice & add form
  no_voice: ['هاد المتصفح ما كيدعمش الصوت. جرب Chrome، ولا كتب الجملة ف الخانة.', 'هذا المتصفح لا يدعم الصوت. جرّب Chrome أو اكتب الجملة.', 'This browser does not support voice. Try Chrome, or type the sentence.'],
  listening: ['🎙️ كنسمع…', '🎙️ أستمع…', '🎙️ Listening…'],
  say: ['🎤 قول', '🎤 تحدّث', '🎤 Speak'],
  not_heard: ['ما سمعتش مزيان، عاود', 'لم أسمع جيدًا، أعد المحاولة', 'Didn\'t catch that, try again'],
  filled: ['عمّرت الخانات، تأكد وكليكي زيد', 'مُلئت الخانات، تحقّق ثم اضغط إضافة', 'Fields filled in, check and tap Add'],
  not_understood: ['ما فهمتش مزيان، عمّر بيديك', 'لم أفهم جيدًا، املأ يدويًا', 'Didn\'t understand, please fill it in'],
  edit_debt: ['عدّل الدين', 'تعديل الدين', 'Edit debt'],
  voice_ph: ['ولا قول/كتب: سلفت لحمزة 200 درهم', 'أو قل/اكتب: أقرضت حمزة 200 درهم', 'Or say/type: lent Hamza 200 dirhams'],
  sentence: ['جملة', 'جملة', 'Sentence'],
  dir_in: ['عندي (سلّفت)', 'لي (أقرضت)', 'Owed to me (I lent)'],
  dir_out: ['عليا (تسلّفت)', 'عليّ (اقترضت)', 'I owe (I borrowed)'],
  currency: ['العملة', 'العملة', 'Currency'],
  person: ['الشخص', 'الشخص', 'Person'],
  pick_contact: ['📇 اختار من الكونطاكت ديال التيليفون', '📇 اختر من جهات اتصال الهاتف', '📇 Pick from phone contacts'],
  phone_opt: ['الرقم (اختياري)', 'الرقم (اختياري)', 'Phone (optional)'],
  due_opt: ['آخر أجل (اختياري)', 'تاريخ الاستحقاق (اختياري)', 'Due date (optional)'],
  note_ph: ['علاش؟ مثلا: كرا، دوا، سلعة…', 'لماذا؟ مثلًا: كراء، دواء، سلعة…', 'What for? e.g. rent, medicine, goods…'],
  save_edit: ['حفظ التعديل', 'حفظ التعديل', 'Save changes'],
  add: ['زيد', 'إضافة', 'Add'],
  contacts_ios: ['iPhone ما كيسمحش للمواقع يقراو الكونطاكت. كتب الرقم، ولا تسنّا نسخة App Store.', 'لا يسمح iPhone للمواقع بقراءة جهات الاتصال. اكتب الرقم أو انتظر نسخة App Store.', 'iPhone does not let websites read contacts. Type the number, or wait for the App Store version.'],
  contacts_no: ['هاد المتصفح ما كيسمحش بالكونطاكت. كتب الرقم يدويا.', 'هذا المتصفح لا يدعم جهات الاتصال. اكتب الرقم يدويًا.', 'This browser cannot open contacts. Type the number.'],
  // pin
  pin_enter: ['دخل الكود السري', 'أدخل الرمز السري', 'Enter your PIN'],
  pin_choose: ['اختار كود ديال 4 أرقام', 'اختر رمزًا من 4 أرقام', 'Choose a 4-digit PIN'],
  pin_again: ['عاود الكود', 'أعد إدخال الرمز', 'Enter it again'],
  cancel: ['لغي', 'إلغاء', 'Cancel'],
  pin_on: ['القفل خدام', 'القفل مفعّل', 'Lock is on'],
  pin_off: ['القفل طافي', 'القفل معطّل', 'Lock is off'],
  pin_mismatch: ['الكود ماشي بحال بحال، عاود', 'الرمزان غير متطابقين، أعد المحاولة', 'PINs don\'t match, try again'],
  // export
  csv_head: [['الشخص', 'الرقم', 'النوع', 'الاتجاه', 'المبلغ', 'تخلّص', 'باقي', 'العملة', 'التاريخ', 'آخر أجل', 'الحالة', 'ملاحظة'], ['الشخص', 'الرقم', 'النوع', 'الاتجاه', 'المبلغ', 'المسدَّد', 'المتبقي', 'العملة', 'التاريخ', 'الاستحقاق', 'الحالة', 'ملاحظة'], ['Person', 'Phone', 'Type', 'Direction', 'Amount', 'Paid', 'Left', 'Currency', 'Date', 'Due', 'Status', 'Note']],
  biz_word: ['بيزنس', 'أعمال', 'Business'],
  perso_word: ['شخصي', 'شخصي', 'Personal'],
  restored: ['ترجعو {n} ديون', 'استُرجع {n} دين', '{n} debts restored'],
  bad_backup: ['هاد الملف ماشي نسخة احتياطية ديال الكنّاش.', 'هذا الملف ليس نسخة احتياطية للكنّاش.', 'This file is not a Kunnash backup.'],
  // notifications
  n_soon: ['{n} ديون الأجل ديالهم اليوم ولا غدا', '{n} ديون تستحق اليوم أو غدًا', '{n} debts due today or tomorrow'],
  n_late: ['{n} ديون فات الوقت ديالهم', '{n} ديون متأخرة', '{n} debts overdue'],
  n_owes_you: ['{n} عليه ليك {a}', '{n} مدين لك بـ{a}', '{n} owes you {a}', "{n} vous doit {a}"],
  push_ios: ['فالآيفون: حل دين من Safari، ضغط على ⬆️ مشاركة ← «Add to Home Screen»، حلو من الأيقونة ومن بعد شعل التنبيهات', 'في الآيفون: افتح دين من Safari، اضغط ⬆️ مشاركة ← «Add to Home Screen»، افتحه من الأيقونة ثم فعّل التنبيهات', 'On iPhone: open دين in Safari, tap ⬆️ Share → «Add to Home Screen», open it from the icon, then turn on notifications', "Sur iPhone : ouvrez دين dans Safari, touchez ⬆️ Partager → « Sur l'écran d'accueil », ouvrez-le depuis l'icône, puis activez les notifications"],
  n_you_owe: ['عليك لـ {n} {a}', 'عليك لـ{n} {a}', 'You owe {n} {a}', "Vous devez {a} à {n}"],
  see: ['شوف', 'عرض', 'View'],
  // sync & account
  sync_failed: ['المزامنة ما خدماتش: {n}', 'فشلت المزامنة: {n}', 'Sync failed: {n}'],
  sync_not_on: ['المزامنة مازال ما تفعّلاتش.', 'المزامنة غير مفعّلة بعد.', 'Sync is not turned on yet.'],
  signin_fail: ['ما قدرناش ندخلو: {n}', 'تعذّر تسجيل الدخول: {n}', 'Could not sign in: {n}'],
  signout_title: ['خرج من الحساب', 'تسجيل الخروج', 'Sign out'],
  pending_changes: ['كاينين {n} تبديلات مازال ما تزامنوش.', 'هناك {n} تغييرات لم تُزامَن بعد.', '{n} changes are not synced yet.'],
  pending_hint: ['تأكد من الأنترنيت وكليكي "زامن دابا" قبل.', 'تحقّق من الإنترنت واضغط "زامِن الآن" أولًا.', 'Check your internet and tap "Sync now" first.'],
  signout_p: ['المعلومات ديالك محفوظة ف السحاب. غادي يتمسحو من هاد التيليفون، وملي تدخل عاوتاني بنفس Gmail كيرجعو.', 'بياناتك محفوظة في السحابة. ستُحذف من هذا الهاتف، وتعود عند تسجيل الدخول بنفس Gmail.', 'Your data is safe in the cloud. It will be removed from this phone and comes back when you sign in with the same Gmail.'],
  signout_yes: ['خرج ومسح من التيليفون', 'خروج وحذف من الهاتف', 'Sign out and clear this phone'],
  no_back: ['لا، رجع', 'لا، رجوع', 'No, go back'],
  save_fail: ['ما قدرناش نحفظو ف التيليفون. تأكد من المساحة.', 'تعذّر الحفظ على الهاتف. تحقّق من المساحة.', 'Could not save on this phone. Check free space.'],
  allow_notif: ['خاصك تسمح بالتنبيهات من الإعدادات ديال المتصفح.', 'يجب السماح بالتنبيهات من إعدادات المتصفح.', 'Allow notifications in your browser settings.'],
  notif_on: ['التنبيهات خدامين', 'التنبيهات مفعّلة', 'Notifications on'],
  notif_off: ['التنبيهات طافيين', 'التنبيهات معطّلة', 'Notifications off'],
  name_empty: ['السمية خاوية', 'الاسم فارغ', 'Name is empty'],
  name_taken: ['كاين شي حد بهاد السمية', 'يوجد شخص بهذا الاسم', 'Someone already has this name'],
  saved_t: ['تحفظ', 'حُفظ', 'Saved'],
  deleted_t: ['تمسح', 'حُذف', 'Deleted'],
  bad_amount: ['دخل مبلغ صحيح', 'أدخل مبلغًا صحيحًا', 'Enter a valid amount'],
  pay_saved: ['تسجّل الخلاص', 'سُجّلت الدفعة', 'Payment recorded'],
  fully_paid: ['مبروك، الدين تخلّص كامل ✓', 'مبروك، سُدِّد الدين بالكامل ✓', 'Nice, this debt is fully paid ✓'],
  pay_deleted: ['تمسح الخلاص', 'حُذفت الدفعة', 'Payment deleted'],
  copied: ['تنسخ', 'نُسخ', 'Copied'],
  select_copy: ['حدد النص ونسخو', 'حدّد النص وانسخه', 'Select the text and copy it'],
  archived_t: ['مشى للأرشيف', 'نُقل إلى الأرشيف', 'Archived'],
  unarchived_t: ['رجع من الأرشيف', 'أُخرج من الأرشيف', 'Back from archive'],
  err_amount: ['دخل المبلغ (رقم أكبر من 0).', 'أدخل المبلغ (رقم أكبر من 0).', 'Enter the amount (more than 0).'],
  err_name: ['كتب سمية الشخص.', 'اكتب اسم الشخص.', 'Type the person\'s name.'],
  edit_saved: ['تحفظ التعديل', 'حُفظ التعديل', 'Changes saved'],
  debt_added: ['تزاد الدين', 'أُضيف الدين', 'Debt added'],
  // Islamic: debt verse, witness, written contract
  isl_set: ['آية الدين والعقد', 'آية الدين والعقد', 'Debt verse & contract'],
  isl_set_p: ['كتبان الآية وخانة الشاهد ملي تزيد دين، وتقدر تخرج عقد مكتوب', 'تظهر الآية وخانة الشاهد عند إضافة دين، ويمكنك إخراج عقد مكتوب', 'Shows the verse and a witness field when you add a debt, and lets you make a written contract'],
  isl_on: ['تشعلات آية الدين والعقد', 'فُعّلت آية الدين والعقد', 'Debt verse & contract on'],
  isl_off: ['تطفات آية الدين والعقد', 'أُوقفت آية الدين والعقد', 'Debt verse & contract off'],
  ayah_ref: ['سورة البقرة، الآية 282', 'سورة البقرة، الآية 282', 'Al-Baqarah 2:282'],
  ayah_tr: ['كتب الدين ودير عليه شاهد، باش الحقوق تبقى محفوظة.', 'اكتب الدين وأشهد عليه، حفظًا للحقوق.', '"…when you contract a debt for a fixed term, write it down." Write it and take a witness, so rights stay safe.'],
  witness: ['الشاهد', 'الشاهد', 'Witness'],
  witness_name: ['سمية الشاهد (اختياري)', 'اسم الشاهد (اختياري)', 'Witness name (optional)'],
  witness_phone: ['رقم الشاهد (اختياري)', 'رقم الشاهد (اختياري)', 'Witness phone (optional)'],
  contract: ['عقد الدين', 'عقد الدين', 'Debt contract'],
  contract_btn: ['📜 عقد الدين (PDF)', '📜 عقد الدين (PDF)', '📜 Debt contract (PDF)'],
  c_print: ['طبع / حفظ PDF', 'طباعة / حفظ PDF', 'Print / save as PDF'],
  c_wa: ['صيفط ف واتساب', 'أرسل عبر واتساب', 'Send on WhatsApp'],
  c_print_hint: ['ف نافذة الطباعة ختار "Save as PDF" باش تحفظو.', 'في نافذة الطباعة اختر "Save as PDF" لحفظه.', 'In the print window choose "Save as PDF" to keep it.'],
  c_lender: ['المُقرض (مول الفلوس)', 'الدائن (المُقرِض)', 'Lender'],
  c_borrower: ['المُقترض (اللي عليه الدين)', 'المدين (المقترِض)', 'Borrower'],
  c_amount: ['المبلغ', 'المبلغ', 'Amount'],
  c_date: ['تاريخ الدين', 'تاريخ الدين', 'Date of the debt'],
  c_due: ['آخر أجل للخلاص', 'أجل السداد', 'Due date'],
  c_nodue: ['بلا أجل محدد', 'دون أجل محدد', 'No fixed date'],
  c_paid: ['تخلّص حتى لدابا', 'المسدَّد إلى الآن', 'Paid so far'],
  c_left: ['الباقي', 'المتبقي', 'Remaining'],
  c_note: ['السبب / ملاحظة', 'السبب / ملاحظة', 'Reason / note'],
  c_body: ['كيقرّ {b} بلي تسلّف من عند {l} مبلغ {a}، وكيلتزم يرجعو {due}.', 'يُقرّ {b} بأنه اقترض من {l} مبلغ {a}، ويلتزم بردّه {due}.', '{b} confirms borrowing {a} from {l}, and agrees to pay it back {due}.'],
  c_body_due: ['قبل {n}', 'قبل {n}', 'by {n}'],
  c_body_nodue: ['ملي يتيسّر ليه', 'عند الميسرة', 'when able'],
  c_sign: ['التوقيع', 'التوقيع', 'Signature'],
  c_me: ['أنا', 'أنا', 'Me'],
  c_footer: ['تكتب بتطبيق الكنّاش · {d}', 'حُرّر بتطبيق الكنّاش · {d}', 'Written with Kunnash · {d}'],
  c_wa_text: ['📜 عقد دين\n{body}\nالمبلغ: {a}\nتاريخ الدين: {d}\nالأجل: {due}{w}\n﴿إِذَا تَدَايَنتُم بِدَيْنٍ إِلَىٰ أَجَلٍ مُّسَمًّى فَاكْتُبُوهُ﴾', '📜 عقد دين\n{body}\nالمبلغ: {a}\nتاريخ الدين: {d}\nالأجل: {due}{w}\n﴿إِذَا تَدَايَنتُم بِدَيْنٍ إِلَىٰ أَجَلٍ مُّسَمًّى فَاكْتُبُوهُ﴾', '📜 Debt contract\n{body}\nAmount: {a}\nDate: {d}\nDue: {due}{w}'],
  c_wa_w: ['\nالشاهد: {n}', '\nالشاهد: {n}', '\nWitness: {n}'],
  // new debt fields
  prio: ['الأولوية', 'الأولوية', 'Priority'],
  p_high: ['🔴 عاجل', '🔴 عالية', '🔴 High'],
  p_normal: ['عادي', 'عادية', 'Normal'],
  p_low: ['ماشي مزروب', 'منخفضة', 'Low'],
  inst: ['القسط الشهري (اختياري)', 'القسط الشهري (اختياري)', 'Monthly installment (optional)'],
  inst_short: ['القسط', 'القسط', 'Installment'],
  inst_per: ['{a} ف الشهر · باقي {n} أقساط', '{a} شهريًا · بقي {n} أقساط', '{a} a month · {n} left'],
  next_inst: ['القسط الجاي', 'القسط القادم', 'Next installment'],
  riba_q: ['فيه فايدة / زيادة (ربا)؟', 'فيه فائدة / زيادة (ربا)؟', 'Has interest (riba)?'],
  riba_tag: ['فيه فايدة', 'بفائدة', 'Interest'],
  riba_warn: ['⚠️ الزيادة على الدين ربا، والله حرّمها: ﴿وَأَحَلَّ اللَّهُ الْبَيْعَ وَحَرَّمَ الرِّبَا﴾. حاول تتفاهم على الدين بلا زيادة، ولا خلّصو قبل باش تهرب منها.', '⚠️ الزيادة على الدين ربا محرّم: ﴿وَأَحَلَّ اللَّهُ الْبَيْعَ وَحَرَّمَ الرِّبَا﴾. حاول الاتفاق على الدين دون زيادة، أو عجّل سداده للتخلص منها.', '⚠️ Extra charged on a loan is riba, which Allah forbade: "Allah has permitted trade and forbidden riba" (2:275). Try to agree on it without interest, or pay it off first.'],
  // sadaqa & grace
  sadaqa_btn: ['🤲 تصدّق بيه', '🤲 تصدّق به', '🤲 Forgive as charity'],
  sadaqa_h: ['تصدّق بالدين', 'التصدّق بالدين', 'Forgive as charity'],
  sadaqa_p: ['﴿وَأَن تَصَدَّقُوا خَيْرٌ لَّكُمْ إِن كُنتُمْ تَعْلَمُونَ﴾ (البقرة 280). شحال بغيتي تسامح فيه؟', '﴿وَأَن تَصَدَّقُوا خَيْرٌ لَّكُمْ إِن كُنتُمْ تَعْلَمُونَ﴾ (البقرة 280). كم تريد أن تُسقط عنه؟', '"And if you forgive it as charity, that is better for you, if only you knew" (2:280). How much do you want to forgive?'],
  sadaqa_do: ['سامحت فيه', 'أسقطتُه', 'Forgive it'],
  sadaqa_done: ['تقبّل الله منك 🤲', 'تقبّل الله منك 🤲', 'May Allah accept it from you 🤲'],
  sadaqa_x: ['🤲 صدقة', '🤲 صدقة', '🤲 Charity'],
  sadaqa_total: ['الديون اللي تصدّقتي بيها', 'الديون المتصدَّق بها', 'Debts forgiven as charity'],
  grace_h: ['﴿فَنَظِرَةٌ إِلَىٰ مَيْسَرَةٍ﴾', '﴿فَنَظِرَةٌ إِلَىٰ مَيْسَرَةٍ﴾', '"Then grant time until ease" (2:280)'],
  grace_p: ['{n} تعطّل. إلا كان مزيّر، عطيه مهلة بلا ما تضغط عليه.', 'تأخّر {n}. إن كان معسرًا فأمهله دون ضغط.', '{n} is late. If they are struggling, give them more time.'],
  grace_w: ['+ سيمانة', '+ أسبوع', '+ 1 week'],
  grace_m: ['+ شهر', '+ شهر', '+ 1 month'],
  grace_done: ['تأخّر الأجل حتى {n} 🤍', 'أُجّل الأجل إلى {n} 🤍', 'Moved the due date to {n} 🤍'],
  // celebration
  cel: ['مبروك! تخلّص الدين كامل 🎉', 'مبارك! سُدّد الدين كاملًا 🎉', 'Congrats! Debt fully paid 🎉'],
  cel_isl: ['الحمد لله! تخلّص الدين كامل 🎉', 'الحمد لله! سُدّد الدين كاملًا 🎉', 'Alhamdulillah! Debt fully paid 🎉'],
  // duas & istighfar
  dua_h: ['دعاء الدين', 'دعاء الدَّين', 'Du\'a for debt'],
  dua_next: ['دعاء آخر', 'دعاء آخر', 'Another du\'a'],
  istighfar: ['أستغفر الله', 'أستغفر الله', 'Astaghfirullah'],
  istighfar_p: ['اليوم: {n} / 100 · ورّك باش تحسب', 'اليوم: {n} / 100 · اضغط للعدّ', 'Today: {n} / 100 · tap to count'],
  istighfar_done: ['ما شاء الله، كمّلتي 100 اليوم 🤍', 'ما شاء الله، أتممت 100 اليوم 🤍', 'MashaAllah, 100 today 🤍'],
  // home tools & sections
  t_plan: ['🎯 خطة الخلاص', '🎯 خطة السداد', '🎯 Payoff plan'],
  t_budget: ['📊 الميزانية', '📊 الميزانية', '📊 Budget'],
  t_zakat: ['🌙 الزكاة', '🌙 الزكاة', '🌙 Zakat'],
  t_will: ['📝 الوصية', '📝 الوصية', '📝 Will'],
  t_split: ['🧾 قسمة فاتورة', '🧾 قسمة فاتورة', '🧾 Split a bill'],
  progress_h: ['التقدم ف خلاص ديوني', 'التقدم في سداد ديوني', 'My payoff progress'],
  progress_p: ['خلّصتي {p} من {t} {c}', 'سددت {p} من {t} {c}', 'Paid {p} of {t} {c}'],
  upcoming: ['الخلاص الجاي', 'الدفعات القادمة', 'Upcoming payments'],
  up_week: ['هاد السيمانة', 'هذا الأسبوع', 'This week'],
  up_month: ['هاد الشهر', 'هذا الشهر', 'This month'],
  up_none: ['حتى خلاص ف هاد 30 يوم الجايين', 'لا دفعات خلال 30 يومًا القادمة', 'Nothing due in the next 30 days'],
  up_pay: ['خاصك تخلّص {n}', 'عليك دفع {n}', 'You pay {n}'],
  up_get: ['{n} غادي يرجّع ليك', '{n} سيردّ لك', '{n} pays you'],
  // payoff plan
  plan_h: ['خطة الخلاص', 'خطة السداد', 'Payoff plan'],
  plan_p: ['دخل شحال كتدخل ف الشهر وشحال كتخسر على الضروريات، والتطبيق يحسب شحال تقدر تعطي للديون وفوقاش تكون بلا دين.', 'أدخل دخلك الشهري ومصاريفك الثابتة، وسيحسب التطبيق ما يمكنك دفعه للديون وموعد التخلص منها.', 'Enter your monthly income and fixed expenses. The app works out what you can put toward debts and when you will be debt-free.'],
  income: ['الدخل ف الشهر', 'الدخل الشهري', 'Monthly income'],
  fixed: ['المصاريف الثابتة', 'المصاريف الثابتة', 'Fixed expenses'],
  for_debts: ['تقدر تعطي للديون ف الشهر', 'المتاح للديون شهريًا', 'Available for debts each month'],
  extra: ['ولا حط مبلغ آخر (اختياري)', 'أو مبلغًا آخر (اختياري)', 'Or a different amount (optional)'],
  m_snow: ['❄️ كرة الثلج (Snowball)', '❄️ كرة الثلج (Snowball)', '❄️ Snowball'],
  m_snow_p: ['الصغير هو اللي كيتخلّص الأول. كتحس بالتقدم بزربة وكتبقى محفّز.', 'الأصغر أولًا، فتشعر بالتقدم سريعًا.', 'Smallest debt first, for quick wins.'],
  m_aval: ['🏔️ الأفالانش (Avalanche)', '🏔️ الانهيار (Avalanche)', '🏔️ Avalanche'],
  m_aval_p: ['اللي فيه فايدة ولا عاجل كيتخلّص الأول، باش تخسر أقل.', 'ما فيه فائدة أو الأكثر استعجالًا أولًا، لتقليل الخسارة.', 'Interest-bearing and most urgent first, so you lose less.'],
  free_on: ['غادي تكون بلا دين ف {d}', 'ستتخلص من الديون في {d}', 'Debt-free in {d}'],
  free_n: ['({n} شهر)', '({n} شهرًا)', '({n} months)'],
  done_in: ['يتخلّص ف {d}', 'يُسدَّد في {d}', 'Paid off {d}'],
  plan_low: ['المبلغ ما كافيش حتى للأقساط ({a}). زيد ف المبلغ ولا نقّص الأقساط.', 'المبلغ لا يكفي للأقساط ({a}). زِد المبلغ أو قلّل الأقساط.', 'That is not enough for the installments ({a}). Raise it or lower the installments.'],
  plan_none: ['ما عليك حتى دين ب {c}. الحمد لله! 🎉', 'لا ديون عليك بعملة {c}. الحمد لله! 🎉', 'You owe nothing in {c}. Alhamdulillah! 🎉'],
  plan_nopool: ['دخل الدخل والمصاريف باش نحسبو.', 'أدخل الدخل والمصاريف للحساب.', 'Enter income and expenses to calculate.'],
  plan_long: ['كتر من 50 عام، زيد ف المبلغ الشهري.', 'أكثر من 50 سنة، زِد المبلغ الشهري.', 'Over 50 years; raise the monthly amount.'],
  plan_best: ['الأسرع', 'الأسرع', 'Fastest'],
  // budget
  bud_h: ['الميزانية', 'الميزانية', 'Budget'],
  b_inc: ['دخل', 'دخل', 'Income'],
  b_exp: ['مصروف', 'مصروف', 'Expense'],
  b_cat: ['الفئة', 'الفئة', 'Category'],
  b_add: ['زيد', 'أضف', 'Add'],
  b_total_in: ['الدخل', 'الدخل', 'Income'],
  b_total_out: ['المصاريف', 'المصاريف', 'Expenses'],
  b_net: ['الباقي', 'المتبقي', 'Left over'],
  b_empty: ['مازال ما زدتي والو ف هاد الشهر.', 'لا شيء بعد لهذا الشهر.', 'Nothing yet this month.'],
  b_save_h: ['فين تقدر توفّر', 'أين يمكنك التوفير', 'Where you can save'],
  b_save_tip: ['إلا نقّصتي 20% من «{c}» غادي توفّر {a} ف الشهر.', 'إن خفّضت «{c}» بنسبة 20% توفّر {a} شهريًا.', 'Cut "{c}" by 20% and you save {a} a month.'],
  b_save_none: ['زيد المصاريف باش نقولك فين توفّر.', 'أضف المصاريف لنقترح أين توفّر.', 'Add expenses to get saving tips.'],
  b_to_plan: ['استعمل هاد الأرقام ف خطة الخلاص', 'استخدم هذه الأرقام في خطة السداد', 'Use these numbers in the payoff plan'],
  b_deleted: ['تمسح', 'حُذف', 'Deleted'],
  cats_exp: ['🏠 الكرا|🛒 الماكلة|💡 الضو والما|🚌 التنقل|📱 التيليفون والأنترنيت|🩺 الصحة|📚 القراية|👕 اللبس|☕ الخرجات|🤲 الصدقة|📦 أخرى', '🏠 الإيجار|🛒 الطعام|💡 الكهرباء والماء|🚌 النقل|📱 الهاتف والإنترنت|🩺 الصحة|📚 التعليم|👕 الملابس|☕ الترفيه|🤲 الصدقة|📦 أخرى', '🏠 Rent|🛒 Food|💡 Utilities|🚌 Transport|📱 Phone & internet|🩺 Health|📚 Education|👕 Clothes|☕ Going out|🤲 Charity|📦 Other'],
  cats_inc: ['💼 الخلصة|🏪 البيزنس|🎁 أخرى', '💼 الراتب|🏪 الأعمال|🎁 أخرى', '💼 Salary|🏪 Business|🎁 Other'],
  // zakat
  zk_h: ['حاسبة الزكاة', 'حاسبة الزكاة', 'Zakat calculator'],
  zk_p: ['حساب تقريبي ديال زكاة المال (2.5%) ملي يدور عليه الحول ويوصل النصاب. ف الحالات الخاصة سوّل شي عالم.', 'حساب تقريبي لزكاة المال (2.5%) إذا حال الحول وبلغ النصاب. في الحالات الخاصة اسأل أهل العلم.', 'An estimate of zakat on wealth (2.5%) once a lunar year passes and it reaches the nisab. Ask a scholar about special cases.'],
  zk_cash: ['الفلوس اللي عندك (كاش + بنك)', 'النقود (نقدًا وفي البنك)', 'Cash and bank savings'],
  zk_gold: ['قيمة الذهب والفضة', 'قيمة الذهب والفضة', 'Value of gold and silver'],
  zk_recv: ['الديون اللي عند الناس ومرجوّة ترجع', 'الديون المرجوّة عند الناس', 'Money owed to you that you expect back'],
  zk_recv_p: ['تحسبات من الكنّاش. حيّد اللي ما كتسنّاش يرجع.', 'محسوبة من الكنّاش. أزل ما لا ترجو عودته.', 'Taken from Kunnash. Untick any you do not expect back.'],
  zk_owe: ['نقّص الديون اللي عليك', 'اطرح الديون التي عليك', 'Subtract what you owe'],
  zk_gp: ['ثمن غرام الذهب اليوم', 'سعر غرام الذهب اليوم', 'Gold price per gram today'],
  zk_nisab: ['النصاب (85 غرام ذهب)', 'النصاب (85 غرام ذهب)', 'Nisab (85 g of gold)'],
  zk_total: ['المجموع اللي كتزكّي عليه', 'الوعاء الزكوي', 'Zakatable total'],
  zk_due: ['الزكاة: {a}', 'الزكاة: {a}', 'Zakat: {a}'],
  zk_below: ['ما وصلش النصاب، ما عليك زكاة دابا.', 'لم يبلغ النصاب، فلا زكاة الآن.', 'Below the nisab, so no zakat is due now.'],
  zk_needgp: ['دخل ثمن غرام الذهب باش نعرفو النصاب.', 'أدخل سعر غرام الذهب لمعرفة النصاب.', 'Enter the gold price to know the nisab.'],
  // will
  will_h: ['الوصية بالديون', 'الوصية بالديون', 'Debts in my will'],
  will_p: ['النبي ﷺ قال: «نفس المؤمن معلّقة بدينه حتى يُقضى عنه» (الترمذي). صيفط هاد الورقة لشي حد من العائلة كتيق فيه.', 'قال النبي ﷺ: «نفس المؤمن معلقة بدينه حتى يُقضى عنه» (الترمذي). أرسل هذه الورقة لمن تثق به من أهلك.', 'The Prophet ﷺ said: "The soul of the believer is held by his debt until it is paid" (Tirmidhi). Send this page to a family member you trust.'],
  will_owe: ['اللي عليا (خاصو يتخلّص)', 'ما عليّ (يجب سداده)', 'What I owe (must be paid)'],
  will_mine: ['اللي ليا عند الناس', 'ما لي عند الناس', 'What others owe me'],
  will_none: ['والو', 'لا شيء', 'Nothing'],
  will_wa: ['📝 وصيتي بالديون:', '📝 وصيتي بالديون:', '📝 My debts (will):'],
  // statement
  stmt_btn: ['📄 كشف الحساب (PDF)', '📄 كشف الحساب (PDF)', '📄 Statement (PDF)'],
  stmt_h: ['كشف الحساب', 'كشف الحساب', 'Statement'],
  stmt_with: ['بيني وبين {n}', 'بيني وبين {n}', 'Between me and {n}'],
  stmt_lent: ['سلّفتو', 'أقرضته', 'I lent'],
  stmt_borrowed: ['تسلّفت منو', 'اقترضت منه', 'I borrowed'],
  stmt_bal: ['الصافي: {a}', 'الصافي: {a}', 'Balance: {a}'],
  stmt_bal_in: ['{n} عليه ليا {a}', 'على {n} لي {a}', '{n} owes me {a}'],
  stmt_bal_out: ['عليا ل {n} {a}', 'عليّ لـ {n} {a}', 'I owe {n} {a}'],
  stmt_even: ['خالصين', 'لا شيء بيننا', 'All settled'],
  // split
  split_h: ['قسمة فاتورة', 'قسمة فاتورة', 'Split a bill'],
  split_total: ['المجموع ديال الفاتورة', 'مجموع الفاتورة', 'Bill total'],
  split_names: ['الناس (كل سمية ف سطر)', 'الأشخاص (اسم في كل سطر)', 'People (one name per line)'],
  split_me: ['حتى أنا داخل ف القسمة', 'أنا مشمول في القسمة', 'Include me in the split'],
  split_each: ['كل واحد: {a}', 'لكل شخص: {a}', 'Each: {a}'],
  split_note_ph: ['مثلا: عشا ف المطعم', 'مثلًا: عشاء في المطعم', 'e.g. dinner out'],
  split_do: ['زيد الديون', 'أضف الديون', 'Add the debts'],
  split_done: ['تزادو {n} ديون', 'أُضيفت {n} ديون', '{n} debts added'],
  split_err: ['دخل المبلغ وسمية وحدة على الأقل.', 'أدخل المبلغ واسمًا واحدًا على الأقل.', 'Enter the total and at least one name.'],
  my_apps: ['التطبيقات ديالي', 'تطبيقاتي', 'My apps'],
  my_apps_p: ['نفس حساب Google، نفس البيانات', 'نفس حساب Google ونفس البيانات', 'Same Google account, same data'],
  app_miqat: ['تنظيم النهار على أوقات الصلاة', 'تنظيم اليوم حول الصلوات', 'Day planner around the prayers'],
  app_love: ['التطبيق ديالك أنت ومراتك', 'تطبيقك أنت وزوجتك', 'You and your wife'],
  linked: ['مربوط ✓', 'مرتبط ✓', 'Linked ✓'],
  open_app: ['حل', 'افتح', 'Open'],
  from_kunnash: ['دين من الكنّاش', 'دين من الكنّاش', 'Debt from Kunnash'],
  of_total: ['من {a}', 'من {a}', 'of {a}'],
  love_ev: ['زاد دين ف الكنّاش', 'أضاف دينًا في الكنّاش', 'added a debt in Kunnash'],
  love_link: ['هادي هي {n} ف Your Love (ربط الديون)', 'هذا هو {n} في Your Love (ربط الديون)', 'This is {n} in Your Love (link debts)'],
  love_linked: ['مربوطة مع {n} ف Your Love: الديون كيبانو ف جوج تطبيقات', 'مرتبط مع {n} في Your Love: الديون تظهر في التطبيقين', 'Linked with {n} in Your Love: debts show in both apps'],
  love_done: ['تربطات مع {n} ✓', 'تم الربط مع {n} ✓', 'Linked with {n} ✓'],
  love_banner: ['ربط مع Your Love: حل الناس وختار {n} باش الديون ديالكم يبانو ف جوج', 'الربط مع Your Love: افتح الأشخاص واختر {n} لتظهر ديونكما في التطبيقين', 'Link with Your Love: open People and pick {n} so your debts show in both apps'],
  etype: ['شنو هو؟', 'نوع الدين', 'What is it?'],
  et_loan: ['💸 سلف (فلوس)', '💸 قرض (نقود)', '💸 Loan (money)'],
  et_work: ['🛠️ خلاص ديال خدمة', '🛠️ أجرة عمل', '🛠️ Payment for work'],
  et_work_p: ['خدمتي لشي حد وباقي ما خلّصنيش، ولا شي حد خدم ليا وباقي ما خلّصتوش', 'عمل أنجزته لأحد ولم يدفع، أو عمل أنجزه لي أحد ولم أدفع', 'Work you did for someone and they have not paid yet, or work someone did for you that you still owe'],
  et_bought: ['🛍️ خلّص عليا / شرا ليا شي حاجة', '🛍️ دفع عني / اشترى لي شيئًا', '🛍️ Paid or bought something for me'],
  et_bill: ['🧾 فاتورة مشتركة', '🧾 فاتورة مشتركة', '🧾 Shared bill'],
  et_other: ['📌 حاجة أخرى', '📌 شيء آخر', '📌 Something else'],
  print_btn: ['طبع / حفظ PDF', 'طباعة / حفظ PDF', 'Print / save as PDF'],
  share_wa: ['صيفط ف واتساب', 'أرسل عبر واتساب', 'Send on WhatsApp']
};

// New texts of the redesign: written in Darija, translated as [Arabic, English, Français].
window.DAYN_I18N = {
"دين": [
"دين",
"Dayn",
"Dayn"
],
"درهم": [
"درهم",
"MAD",
"MAD"
],
"ما قدرتش نسجل ف التيليفون. شوف البلاصة.": [
"تعذّر الحفظ في الهاتف. تحقّق من المساحة.",
"Couldn't save on the phone. Check storage.",
"Impossible d'enregistrer sur le téléphone. Vérifiez l'espace."
],
"تخلص": [
"مسدَّد",
"Paid",
"Payé"
],
"متأخر": [
"متأخر",
"Late",
"En retard"
],
"قريب": [
"قريب",
"Soon",
"Bientôt"
],
"الآية": [
"الآية",
"verse",
"verset"
],
"رواه": [
"رواه",
"Narrated by",
"Rapporté par"
],
"بيزنس": [
"أعمال",
"Business",
"Business"
],
"المزيد": [
"المزيد",
"More",
"Plus"
],
"الرئيسية": [
"الرئيسية",
"Home",
"Accueil"
],
"بيزنس جديد": [
"نشاط جديد",
"New business",
"Nouveau business"
],
"دين ليا": [
"دين لي",
"Owed to me",
"On me doit"
],
"هو عندو ليا الفلوس": [
"هو مدين لي بالمال",
"They owe me money",
"Il/elle me doit de l'argent"
],
"دين عليا": [
"دين عليّ",
"I owe",
"Je dois"
],
"أنا عندي ليه الفلوس": [
"أنا مدين له بالمال",
"I owe them money",
"Je lui dois de l'argent"
],
"سلف": [
"سلف",
"Loan",
"Prêt"
],
"عطيت ولا خديت فلوس": [
"أعطيت أو أخذت مالًا",
"Money given or taken",
"Argent prêté ou emprunté"
],
"خدمة": [
"عمل",
"Work",
"Travail"
],
"خدمة ما تخلصاتش": [
"عمل لم يُدفع أجره",
"Unpaid work",
"Travail non payé"
],
"شرية بالكريدي": [
"شراء بالدَّين",
"Bought on credit",
"Achat à crédit"
],
"شرا ولا شريت بلا ما يتخلص": [
"اشترى أو اشتريت دون دفع",
"Bought without paying yet",
"Acheté sans payer encore"
],
"خلصة": [
"فاتورة",
"Bill",
"Facture"
],
"خلّص فاتورة على شي حد": [
"دفع فاتورة عن شخص",
"Paid a bill for someone",
"A payé une facture pour quelqu'un"
],
"حاجة أخرى": [
"شيء آخر",
"Something else",
"Autre chose"
],
"كيمشي للأرشيف، برا الحساب": [
"يذهب إلى الأرشيف، خارج الحساب",
"Goes to the archive, out of totals",
"Va aux archives, hors totaux"
],
"بحال الوالد ولا الخو، برا الحساب": [
"مثل الوالد أو الأخ، خارج الحساب",
"Like a parent or brother, out of totals",
"Comme un parent ou un frère, hors totaux"
],
"كيدخل فالحساب": [
"يدخل في الحساب",
"Counts in totals",
"Compte dans les totaux"
],
"شخصي": [
"شخصي",
"Personal",
"Personnel"
],
"حياتي العادية": [
"حياتي العادية",
"My everyday life",
"Ma vie de tous les jours"
],
"الأهمية": [
"الأهمية",
"Priority",
"Priorité"
],
"المستعجل هو الأول": [
"المستعجل أولًا",
"Urgent first",
"Urgent d'abord"
],
"التاريخ": [
"التاريخ",
"Date",
"Date"
],
"القريب هو الأول": [
"الأقرب أولًا",
"Soonest first",
"Le plus proche d'abord"
],
"المبلغ": [
"المبلغ",
"Amount",
"Montant"
],
"الكبير هو الأول": [
"الأكبر أولًا",
"Largest first",
"Le plus grand d'abord"
],
"واش غادي يخلص": [
"هل سيسدّد؟",
"Will they pay?",
"Va-t-il payer ?"
],
"لي غادي يخلص هو الأول": [
"الأرجح سدادًا أولًا",
"Most likely to pay first",
"Les plus sûrs d'abord"
],
"ما مربوطش": [
"غير مرتبط",
"Not linked",
"Non lié"
],
"التنبيهات": [
"التنبيهات",
"Notifications",
"Notifications"
],
"ليك عند الناس": [
"لك عند الناس",
"Owed to you",
"On vous doit"
],
"عليك": [
"عليك",
"You owe",
"Vous devez"
],
"عملات أخرى:": [
"عملات أخرى:",
"Other currencies:",
"Autres devises :"
],
"تخلص {p}% من كل الديون": [
"سُدِّد {p}% من كل الديون",
"{p}% of all debts paid",
"{p}% de toutes les dettes payées"
],
"كتشوف كلشي، حتى الديون الطويلة · خبيهم": [
"تعرض كل شيء، حتى الديون المؤجلة · إخفاؤها",
"Showing everything, even long-term debts · hide them",
"Tout est affiché, même les dettes à long terme · les masquer"
],
"{n} ديون \"حتى من بعد\" ما داخلينش ف الحساب · بينهم": [
"{n} ديون مؤجلة غير داخلة في الحساب · إظهارها",
"{n} long-term debts not counted · show them",
"{n} dettes à long terme non comptées · les afficher"
],
"مرحبا ف دين": [
"مرحبًا بك في دين",
"Welcome to Dayn",
"Bienvenue dans Dayn"
],
"زيد أول دين بالزر + لتحت، ولا قولو بالصوت.": [
"أضف أول دين بالزر + في الأسفل، أو قُله بصوتك.",
"Add your first debt with the + button below, or say it out loud.",
"Ajoutez votre première dette avec le bouton + en bas, ou dites-la à voix haute."
],
"زيد أول دين": [
"أضف أول دين",
"Add your first debt",
"Ajouter votre première dette"
],
"أدعية اليوم": [
"أدعية اليوم",
"Today's du'a",
"Les invocations du jour"
],
"قريتي {a} من {b} اليوم": [
"قرأت {a} من {b} اليوم",
"You read {a} of {b} today",
"Vous avez lu {a} sur {b} aujourd'hui"
],
"هاد الدعاء قريتيه {n} مرات فالمجموع": [
"قرأت هذا الدعاء {n} مرات في المجموع",
"You've read this du'a {n} times in total",
"Vous avez lu cette invocation {n} fois au total"
],
"قريتو": [
"قرأته",
"I read it",
"Lu"
],
"الاستغفار": [
"الاستغفار",
"Istighfar",
"Istighfar"
],
"أستغفر الله وأتوب إليه": [
"أستغفر الله وأتوب إليه",
"Astaghfirullah wa atubu ilayh",
"Astaghfirullah wa atoubou ilayh"
],
"اليوم": [
"اليوم",
"Today",
"Aujourd'hui"
],
"خلصتي كل الديون القريبة لي عليك": [
"سدّدت كل الديون القريبة التي عليك",
"You've paid all your near-term debts",
"Vous avez payé toutes vos dettes proches"
],
"دابا وقت الديون \"حتى من بعد\":": [
"الآن وقت الديون المؤجلة:",
"Now it's time for the long-term debts:",
"C'est maintenant le tour des dettes à long terme :"
],
"شوف الأرشيف": [
"عرض الأرشيف",
"View archive",
"Voir les archives"
],
"الديون المفتوحة": [
"الديون المفتوحة",
"Open debts",
"Dettes ouvertes"
],
"رتّب": [
"ترتيب",
"Sort",
"Trier"
],
"قلّب": [
"بحث",
"Search",
"Rechercher"
],
"رتّب حسب": [
"ترتيب حسب",
"Sort by",
"Trier par"
],
"قلّب: سمية، مبلغ، ملاحظة، تيليفون…": [
"ابحث: اسم، مبلغ، ملاحظة، هاتف…",
"Search: name, amount, note, phone…",
"Rechercher : nom, montant, note, téléphone…"
],
"سد": [
"إغلاق",
"Close",
"Fermer"
],
"ما كاين والو. الحمد لله.": [
"لا شيء. الحمد لله.",
"Nothing here. Alhamdulillah.",
"Rien du tout. Alhamdoulillah."
],
"الكل": [
"الكل",
"All",
"Tout"
],
"شخصي وكل البيزنسات": [
"الشخصي وكل الأنشطة",
"Personal and all businesses",
"Personnel et tous les business"
],
"الديون": [
"الديون",
"Debts",
"Dettes"
],
"ليك": [
"لك",
"Owed to you",
"On vous doit"
],
"شنو بغيتي تشوف؟": [
"ماذا تريد أن ترى؟",
"What do you want to see?",
"Que voulez-vous voir ?"
],
"مجموع لي ليك": [
"مجموع ما لك",
"Total owed to you",
"Total qu'on vous doit"
],
"مجموع لي عليك": [
"مجموع ما عليك",
"Total you owe",
"Total que vous devez"
],
"{n} ديون": [
"{n} ديون",
"{n} debts",
"{n} dettes"
],
"ما كاين والو هنا.": [
"لا شيء هنا.",
"Nothing here.",
"Rien ici."
],
"تخلصو": [
"مسدّدة",
"Paid",
"Payées"
],
"الديون \"حتى من بعد\" و\"صعيب يرجعو\" والمؤرشفين كاينين ف الأرشيف.": [
"الديون المؤجلة و«صعبة الاسترجاع» والمؤرشفة موجودة في الأرشيف.",
"Long-term, hard-to-recover and archived debts are in the archive.",
"Les dettes à long terme, difficiles à récupérer et archivées sont dans les archives."
],
"{n} معاملات": [
"{n} معاملات",
"{n} transactions",
"{n} transactions"
],
"{n} أشخاص": [
"{n} أشخاص",
"{n} people",
"{n} personnes"
],
"الناس": [
"الناس",
"People",
"Personnes"
],
"قلب بالسمية ولا التيليفون…": [
"ابحث بالاسم أو الهاتف…",
"Search by name or phone…",
"Rechercher par nom ou téléphone…"
],
"اللائحة": [
"القائمة",
"List",
"Liste"
],
"ما كاين حتى واحد هنا. ف صفحة الشخص تقدر تبدل اللائحة ديالو.": [
"لا أحد هنا. يمكنك تغيير قائمة الشخص من صفحته.",
"Nobody here. You can change a person's list from their page.",
"Personne ici. Vous pouvez changer la liste d'une personne depuis sa page."
],
"ملي تزيد دين، الشخص كيتزاد هنا بوحدو.": [
"عند إضافة دين، يُضاف الشخص هنا تلقائيًا.",
"When you add a debt, the person is added here automatically.",
"Quand vous ajoutez une dette, la personne apparaît ici automatiquement."
],
"سامحتي (صدقة)": [
"سامحت (صدقة)",
"Forgiven (sadaqa)",
"Pardonné (sadaqa)"
],
"كيتسالك": [
"يدين لك",
"Owes you",
"Vous doit"
],
"كتسالو": [
"تدين له",
"You owe them",
"Vous lui devez"
],
"ما بيناتكم والو": [
"لا شيء بينكما",
"Nothing between you",
"Rien entre vous"
],
"السمية": [
"الاسم",
"Name",
"Nom"
],
"التيليفون": [
"الهاتف",
"Phone",
"Téléphone"
],
"ختار من الكونطاكت": [
"اختر من جهات الاتصال",
"Pick from contacts",
"Choisir dans les contacts"
],
"سجل": [
"حفظ",
"Save",
"Enregistrer"
],
"عيط": [
"اتصال",
"Call",
"Appeler"
],
"واتساب": [
"واتساب",
"WhatsApp",
"WhatsApp"
],
"زيد التيليفون": [
"أضف الهاتف",
"Add phone",
"Ajouter le téléphone"
],
"هادي {n} ف حب؟ اربطها": [
"هل هذه {n} في حب؟ اربطها",
"Is this {n} in Hob? Link them",
"Est-ce {n} dans Hob ? Les lier"
],
"ضغطة وحدة على أي حاجة كتبدلها. المبلغ كتكتبو نيشان.": [
"نقرة واحدة على أي شيء لتغييره. المبلغ تكتبه مباشرة.",
"Tap anything once to change it. Type the amount directly.",
"Touchez un élément pour le modifier. Le montant se tape directement."
],
"المبلغ الأصلي": [
"المبلغ الأصلي",
"Original amount",
"Montant initial"
],
"خلص {a} · باقي {b}": [
"سُدِّد {a} · الباقي {b}",
"Paid {a} · {b} left",
"Payé {a} · reste {b}"
],
"الأجل": [
"الأجل",
"Due date",
"Échéance"
],
"واش غادي يخلص؟": [
"هل سيسدّد؟",
"Will they pay?",
"Va-t-il payer ?"
],
"إمتى؟": [
"متى؟",
"When?",
"Quand ?"
],
"شخصي ولا خدمة؟": [
"شخصي أم عمل؟",
"Personal or business?",
"Personnel ou business ?"
],
"تخلص كامل": [
"سُدِّد كاملًا",
"Fully paid",
"Entièrement payé"
],
"التفاصيل": [
"التفاصيل",
"Details",
"Détails"
],
"دين جديد مع {n}": [
"دين جديد مع {n}",
"New debt with {n}",
"Nouvelle dette avec {n}"
],
"كل المعاملات بيناتكم": [
"كل المعاملات بينكما",
"All transactions between you",
"Toutes les transactions entre vous"
],
"بدل السمية ولا التيليفون": [
"غيّر الاسم أو الهاتف",
"Change name or phone",
"Modifier le nom ou le téléphone"
],
"متأكد؟ مسح": [
"متأكد؟ احذف",
"Sure? Delete",
"Sûr ? Supprimer"
],
"مسح الشخص": [
"حذف الشخص",
"Delete person",
"Supprimer la personne"
],
"غادي يتمسحو حتى {n} ديون ديالو.": [
"ستُحذف أيضًا {n} من ديونه.",
"{n} of their debts will be deleted too.",
"{n} de ses dettes seront aussi supprimées."
],
"الإحصائيات": [
"الإحصائيات",
"Statistics",
"Statistiques"
],
"آخر 6 شهور، شخصي ولا خدمة": [
"آخر 6 أشهر، شخصي أو عمل",
"Last 6 months, personal or business",
"6 derniers mois, personnel ou business"
],
"خطة الخلاص": [
"خطة السداد",
"Payoff plan",
"Plan de remboursement"
],
"إمتى تكون بلا ديون": [
"متى تتخلص من الديون",
"When you'll be debt-free",
"Quand vous serez sans dettes"
],
"الميزانية": [
"الميزانية",
"Budget",
"Budget"
],
"المدخول، المصاريف، والحوايج لي كتجمع ليهم": [
"الدخل والمصاريف وما تدّخر له",
"Income, expenses and savings goals",
"Revenus, dépenses et objectifs d'épargne"
],
"قسم الفاتورة": [
"تقسيم الفاتورة",
"Split a bill",
"Partager une facture"
],
"قسم مبلغ على بزاف ديال الناس": [
"قسّم مبلغًا على عدة أشخاص",
"Split an amount between several people",
"Répartir un montant entre plusieurs personnes"
],
"الزكاة": [
"الزكاة",
"Zakat",
"Zakat"
],
"حساب الزكاة مع الديون": [
"حساب الزكاة مع الديون",
"Zakat calculation with debts",
"Calcul de la zakat avec les dettes"
],
"الوصية": [
"الوصية",
"Will",
"Testament"
],
"رسالة مرتبة لأهلك": [
"رسالة مرتّبة لأهلك",
"A clear letter for your family",
"Une lettre claire pour votre famille"
],
"الأرشيف": [
"الأرشيف",
"Archive",
"Archives"
],
"الطويلة، صعيب يرجعو، والمؤرشفين": [
"المؤجلة، الصعبة الاسترجاع، والمؤرشفة",
"Long-term, hard to recover, and archived",
"À long terme, difficiles à récupérer, archivées"
],
"الإعدادات": [
"الإعدادات",
"Settings",
"Paramètres"
],
"اللغة، الإشعارات، تطبيقاتي": [
"اللغة، التنبيهات، تطبيقاتي",
"Language, notifications, my apps",
"Langue, notifications, mes applis"
],
"ساهم فاستمرار التطبيقات": [
"ساهم في استمرار التطبيقات",
"Help keep the apps going",
"Aidez à faire vivre les applis"
],
"بلا إشهارات، بفضل دعمكم": [
"بلا إعلانات، بفضل دعمكم",
"No ads, thanks to your support",
"Sans publicité, grâce à votre soutien"
],
"تبرّع": [
"تبرّع",
"Donate",
"Faire un don"
],
"آخر 6 شهور": [
"آخر 6 أشهر",
"Last 6 months",
"6 derniers mois"
],
"سلفت": [
"أقرضت",
"Lent",
"Prêté"
],
"تسلفت": [
"اقترضت",
"Borrowed",
"Emprunté"
],
"رجعو ليك من لي سلفتي": [
"استرجعت مما أقرضت",
"Recovered from what you lent",
"Récupéré sur vos prêts"
],
"ديون مفتوحة": [
"ديون مفتوحة",
"Open debts",
"Dettes ouvertes"
],
"متأخرين": [
"متأخرة",
"Late",
"En retard"
],
"صعيب يرجعو": [
"صعبة الاسترجاع",
"Hard to recover",
"Difficiles à récupérer"
],
"كتر واحد عندو ليك": [
"أكثر من يدين لك",
"Who owes you most",
"Qui vous doit le plus"
],
"شحال تقدر تعطي كل شهر للديون، ونوريك إمتى تكون بلا ديون.": [
"كم تستطيع أن تدفع كل شهر للديون، ونريك متى تتخلص منها.",
"How much you can pay each month toward debts, and we'll show when you'll be debt-free.",
"Combien vous pouvez payer chaque mois, et on vous montre quand vous serez sans dettes."
],
"المدخول ف الشهر": [
"الدخل الشهري",
"Monthly income",
"Revenu mensuel"
],
"المصاريف الثابتة": [
"المصاريف الثابتة",
"Fixed expenses",
"Dépenses fixes"
],
"ولا شحال بغيتي تعطي بالضبط (اختياري)": [
"أو كم تريد أن تدفع بالضبط (اختياري)",
"Or exactly how much you want to pay (optional)",
"Ou combien vous voulez payer exactement (facultatif)"
],
"لي غادي يمشي للديون": [
"ما سيذهب للديون",
"Goes to debts",
"Va aux dettes"
],
"الشهر لي فات": [
"الشهر الماضي",
"Previous month",
"Mois précédent"
],
"الشهر الجاي": [
"الشهر القادم",
"Next month",
"Mois suivant"
],
"باقي": [
"الباقي",
"Left",
"Reste"
],
"من {a}": [
"من {a}",
"of {a}",
"sur {a}"
],
"زيد المدخول ديال هاد الشهر باش نحسبو.": [
"أضف دخل هذا الشهر لنحسب.",
"Add this month's income so we can calculate.",
"Ajoutez le revenu de ce mois pour calculer."
],
"باقي قليل. شوف شي مصروف تقدر تنقصو.": [
"بقي القليل. انظر في مصروف يمكنك تقليله.",
"Not much left. Look for an expense you can cut.",
"Il reste peu. Cherchez une dépense à réduire."
],
"إلا خبيتي {a} (20%)، تقدر تزيدها للديون ولا للحوايج.": [
"إن ادّخرت {a} (20%)، يمكنك إضافتها للديون أو للأهداف.",
"If you save {a} (20%), you can put it toward debts or goals.",
"Si vous épargnez {a} (20 %), vous pouvez l'ajouter aux dettes ou aux objectifs."
],
"استعمل هاد الأرقام ف خطة الخلاص": [
"استعمل هذه الأرقام في خطة السداد",
"Use these numbers in the payoff plan",
"Utiliser ces chiffres dans le plan"
],
"مسح": [
"حذف",
"Delete",
"Supprimer"
],
"مصروف": [
"مصروف",
"Expense",
"Dépense"
],
"مدخول": [
"دخل",
"Income",
"Revenu"
],
"الصنف": [
"الصنف",
"Category",
"Catégorie"
],
"ملاحظة": [
"ملاحظة",
"Note",
"Note"
],
"زيد": [
"أضف",
"Add",
"Ajouter"
],
"حوايج كنجمع ليهم": [
"أشياء أدّخر لها",
"Things I'm saving for",
"Mes objectifs d'épargne"
],
"مشترك مع {n}": [
"مشترك مع {n}",
"Shared with {n}",
"Partagé avec {n}"
],
"مشترك": [
"مشترك",
"Shared",
"Partagé"
],
"ديالي": [
"خاص بي",
"Mine",
"À moi"
],
"مثلا: تيليفون جديد، عمرة، فرن للدار…": [
"مثلًا: هاتف جديد، عمرة، فرن للبيت…",
"E.g. a new phone, Umrah, an oven…",
"Ex. : nouveau téléphone, Omra, un four…"
],
"حاجة جديدة…": [
"شيء جديد…",
"Something new…",
"Nouvel objectif…"
],
"الثمن": [
"الثمن",
"Price",
"Prix"
],
"ديال شكون؟": [
"لمن؟",
"Whose?",
"À qui ?"
],
"زيد حاجة": [
"أضف شيئًا",
"Add a goal",
"Ajouter un objectif"
],
"خلصتي على الجماعة؟ كتب المبلغ والسميات، وكل واحد كيتزاد عليه الدين ديالو.": [
"دفعت عن المجموعة؟ اكتب المبلغ والأسماء، ويُضاف لكل واحد دينه.",
"Paid for the group? Enter the amount and names, and each person gets their debt.",
"Vous avez payé pour le groupe ? Saisissez le montant et les noms, chacun reçoit sa dette."
],
"المبلغ الكامل": [
"المبلغ الكامل",
"Total amount",
"Montant total"
],
"السميات (وحدة ف كل سطر)": [
"الأسماء (اسم في كل سطر)",
"Names (one per line)",
"Noms (un par ligne)"
],
"أنا معاهم ف القسمة": [
"أنا معهم في القسمة",
"Include me in the split",
"Je fais partie du partage"
],
"على أشنو؟ (عشا، كادو…)": [
"على ماذا؟ (عشاء، هدية…)",
"What for? (dinner, gift…)",
"Pour quoi ? (dîner, cadeau…)"
],
"كل واحد": [
"لكل واحد",
"Each",
"Chacun"
],
"زيد الديون": [
"أضف الديون",
"Add the debts",
"Ajouter les dettes"
],
"الديون لي ترجى ترجع كتدخل ف الزكاة، ولي عليك كتنقص.": [
"الديون المرجوّة تدخل في الزكاة، والتي عليك تُنقص.",
"Debts you expect back count toward zakat; debts you owe are subtracted.",
"Les créances recouvrables comptent dans la zakat ; vos dettes sont déduites."
],
"الفلوس لي عندك (كاش + بنك)": [
"المال الذي عندك (نقد + بنك)",
"Money you have (cash + bank)",
"Votre argent (espèces + banque)"
],
"قيمة الذهب والفضة": [
"قيمة الذهب والفضة",
"Value of gold and silver",
"Valeur de l'or et de l'argent"
],
"ديون ليك وترجى ترجع": [
"ديون لك مرجوّة",
"Debts owed to you, expected back",
"Créances recouvrables"
],
"نقص الديون لي عليا": [
"أنقِص الديون التي عليّ",
"Subtract the debts I owe",
"Déduire mes dettes"
],
"ثمن غرام الذهب اليوم": [
"ثمن غرام الذهب اليوم",
"Today's price of 1 g of gold",
"Prix du gramme d'or aujourd'hui"
],
"حتى من بعد": [
"مؤجَّل",
"Long-term",
"À long terme"
],
"ماشي داخلين ف الحساب الكبير. غادي نفكروك بيهم ملي تخلص الديون الأخرى.": [
"غير داخلة في الحساب الكبير. سنذكّرك بها عندما تسدّد الديون الأخرى.",
"Not in the main totals. We'll remind you once the other debts are paid.",
"Hors des totaux principaux. On vous les rappellera une fois les autres dettes payées."
],
"والو": [
"لا شيء",
"Nothing",
"Rien"
],
"خارجين من الحساب باش تبقى مرتاح. تقدر تسامح فيهم.": [
"خارج الحساب لتبقى مرتاحًا. يمكنك أن تسامح فيها.",
"Out of the totals so you can rest easy. You can forgive them.",
"Hors des totaux pour votre tranquillité. Vous pouvez les pardonner."
],
"سامح": [
"سامِح",
"Forgive",
"Pardonner"
],
"مؤرشفين": [
"مؤرشفة",
"Archived",
"Archivées"
],
"الشاهد": [
"الشاهد",
"Witness",
"Témoin"
],
"وصيتي لأهلي": [
"وصيتي لأهلي",
"My will for my family",
"Mon testament pour ma famille"
],
"ديون عليا، خلصوها": [
"ديون عليّ، اقضوها",
"Debts I owe, please pay them",
"Dettes que je dois, réglez-les"
],
"ديون ليا عند الناس": [
"ديون لي عند الناس",
"Debts owed to me",
"Ce que l'on me doit"
],
"وصيتي لأهلي، كتبتها وأنا بكامل وعيي": [
"وصيتي لأهلي، كتبتها وأنا بكامل وعيي",
"My will for my family, written in full awareness",
"Mon testament pour ma famille, écrit en pleine conscience"
],
"إلى أهلي العزاز، هادي الأمور لي فذمتي، وأرجو منكم تقضيوها عليا قبل أي حاجة أخرى:": [
"إلى أهلي الأعزاء، هذه الأمور التي في ذمتي، وأرجو منكم قضاءها عني قبل أي شيء آخر:",
"To my dear family, these are the debts I carry; please settle them for me before anything else:",
"À ma chère famille, voici les dettes que je porte ; réglez-les pour moi avant toute autre chose :"
],
"والو، الحمد لله": [
"لا شيء، الحمد لله",
"Nothing, alhamdulillah",
"Rien, alhamdoulillah"
],
"طالبوهم بلطف، ولا سامحوهم إلا كانو محتاجين.": [
"طالبوهم بلطف، أو سامحوهم إن كانوا محتاجين.",
"Ask them gently, or forgive them if they're in need.",
"Demandez-leur avec douceur, ou pardonnez-leur s'ils sont dans le besoin."
],
"زيد كلمة لأهلك (اختياري)…": [
"أضف كلمة لأهلك (اختياري)…",
"Add a note for your family (optional)…",
"Ajoutez un mot pour votre famille (facultatif)…"
],
"سامحوني، وادعيو ليا بالرحمة.": [
"سامحوني، وادعوا لي بالرحمة.",
"Forgive me, and pray for mercy upon me.",
"Pardonnez-moi, et priez pour moi."
],
"طبع": [
"طباعة",
"Print",
"Imprimer"
],
"بارطاجي ف واتساب": [
"شارك عبر واتساب",
"Share on WhatsApp",
"Partager sur WhatsApp"
],
"الإشعارات": [
"التنبيهات",
"Notifications",
"Notifications"
],
"قليلة ومفيدة: كتوصلك حتى والتطبيق مسدود.": [
"قليلة ومفيدة: تصلك حتى والتطبيق مغلق.",
"Few and useful: they reach you even when the app is closed.",
"Peu nombreuses et utiles : elles arrivent même app fermée."
],
"شعل الإشعارات": [
"فعّل التنبيهات",
"Turn on notifications",
"Activer les notifications"
],
"خاص تقبل الإشعارات ف التيليفون": [
"يجب قبول التنبيهات في الهاتف",
"You need to allow notifications on the phone",
"Autorisez les notifications sur le téléphone"
],
"هاد التيليفون ما كيدعمش الإشعارات": [
"هذا الهاتف لا يدعم التنبيهات",
"This phone doesn't support notifications",
"Ce téléphone ne prend pas en charge les notifications"
],
"قبل الأجل": [
"قبل الأجل",
"Before the due date",
"Avant l'échéance"
],
"نهار الأجل": [
"يوم الأجل",
"On the due date",
"Le jour de l'échéance"
],
"نهار قبل": [
"قبل يوم",
"1 day before",
"1 jour avant"
],
"3 أيام قبل": [
"قبل 3 أيام",
"3 days before",
"3 jours avant"
],
"سيمانة قبل": [
"قبل أسبوع",
"1 week before",
"1 semaine avant"
],
"الساعة ديال التذكير": [
"ساعة التذكير",
"Reminder time",
"Heure du rappel"
],
"ملي يتأخر شي دين": [
"عندما يتأخر دين",
"When a debt is late",
"Quand une dette est en retard"
],
"من بعد 3 أيام و10 أيام، ماشي كل نهار": [
"بعد 3 أيام و10 أيام، لا كل يوم",
"After 3 and 10 days, not every day",
"Après 3 et 10 jours, pas tous les jours"
],
"هكا كيبان:": [
"هكذا يظهر:",
"This is how it looks:",
"Voici à quoi ça ressemble :"
],
"ياسين خاصو يرجع ليك 900 درهم غدا.": [
"ياسين يجب أن يردّ لك 900 درهم غدًا.",
"Yassine should pay you back 900 MAD tomorrow.",
"Yassine doit vous rendre 900 MAD demain."
],
"بلا حساب": [
"بلا حساب",
"No account",
"Sans compte"
],
"متزامن": [
"متزامن",
"Synced",
"Synchronisé"
],
"نفس الحساب فكل التطبيقات": [
"نفس الحساب في كل التطبيقات",
"Same account in all the apps",
"Le même compte dans toutes les applis"
],
"البيانات غير ف هاد التيليفون": [
"البيانات في هذا الهاتف فقط",
"Data on this phone only",
"Données sur ce téléphone uniquement"
],
"زامن دابا": [
"زامن الآن",
"Sync now",
"Synchroniser"
],
"خروج من الحساب": [
"تسجيل الخروج",
"Sign out",
"Se déconnecter"
],
"ربط مع Google": [
"الربط مع Google",
"Link with Google",
"Lier avec Google"
],
"باش ما يضيع والو وتلقاه ف كل تيليفون": [
"حتى لا يضيع شيء وتجده في كل هاتف",
"So nothing gets lost and it's on every phone",
"Pour ne rien perdre et tout retrouver sur chaque téléphone"
],
"مشعلة": [
"مفعّلة",
"On",
"Activées"
],
"مطفية": [
"معطّلة",
"Off",
"Désactivées"
],
"الحساب": [
"الحساب",
"Account",
"Compte"
],
"القفل بالرمز": [
"القفل بالرمز",
"PIN lock",
"Verrouillage par code"
],
"4 أرقام، غير ف هاد التيليفون": [
"4 أرقام، في هذا الهاتف فقط",
"4 digits, this phone only",
"4 chiffres, sur ce téléphone uniquement"
],
"الشكل": [
"المظهر",
"Appearance",
"Apparence"
],
"الوضع": [
"الوضع",
"Mode",
"Mode"
],
"تلقائي": [
"تلقائي",
"Auto",
"Auto"
],
"فاتح": [
"فاتح",
"Light",
"Clair"
],
"داكن": [
"داكن",
"Dark",
"Sombre"
],
"اللغة": [
"اللغة",
"Language",
"Langue"
],
"خاص بدين": [
"خاص بدين",
"Dayn only",
"Propre à Dayn"
],
"العملة الأساسية": [
"العملة الأساسية",
"Main currency",
"Devise principale"
],
"الوضع الإسلامي": [
"الوضع الإسلامي",
"Islamic mode",
"Mode islamique"
],
"الدعاء، الاستغفار، الشاهد، الوصية، الزكاة، المسامحة، النظرة إلى ميسرة": [
"الدعاء، الاستغفار، الشاهد، الوصية، الزكاة، المسامحة، النظرة إلى ميسرة",
"Du'a, istighfar, witness, will, zakat, forgiving, grace period",
"Invocations, istighfar, témoin, testament, zakat, pardon, délai de grâce"
],
"آيات وأحاديث ف التطبيق": [
"آيات وأحاديث في التطبيق",
"Verses and hadith in the app",
"Versets et hadiths dans l'appli"
],
"ملي تزيد، تخلص، تسامح، تزكي…": [
"عند الإضافة، السداد، المسامحة، الزكاة…",
"When adding, paying, forgiving, zakat…",
"À l'ajout, au paiement, au pardon, à la zakat…"
],
"حديث ف شاشة الترحيب": [
"حديث في شاشة الترحيب",
"Hadith on the welcome screen",
"Hadith sur l'écran d'accueil"
],
"بيّن الديون الطويلة فالحساب": [
"أظهر الديون المؤجلة في الحساب",
"Show long-term debts in totals",
"Afficher les dettes à long terme dans les totaux"
],
"بابا، خويا… \"حتى من بعد\"": [
"الأب، الأخ… «مؤجَّل»",
"Father, brother… “long-term”",
"Père, frère… « à long terme »"
],
"البيزنسات ديالي": [
"أنشطتي",
"My businesses",
"Mes business"
],
"بيزنس جديد…": [
"نشاط جديد…",
"New business…",
"Nouveau business…"
],
"نسخة احتياطية (JSON)": [
"نسخة احتياطية (JSON)",
"Backup (JSON)",
"Sauvegarde (JSON)"
],
"كتنسخ كل البيانات": [
"تنسخ كل البيانات",
"Copies all your data",
"Copie toutes vos données"
],
"تصدير Excel (CSV)": [
"تصدير Excel (CSV)",
"Export to Excel (CSV)",
"Exporter vers Excel (CSV)"
],
"رجع نسخة احتياطية": [
"استرجاع نسخة احتياطية",
"Restore a backup",
"Restaurer une sauvegarde"
],
"تطبيقاتي": [
"تطبيقاتي",
"My apps",
"Mes applis"
],
"مفتوح": [
"مفتوح",
"Open",
"Ouvert"
],
"حلّ": [
"افتح",
"Open",
"Ouvrir"
],
"الربط مع حب": [
"الربط مع حب",
"Link with Hob",
"Lien avec Hob"
],
"{n} مربوطة · الديون بيناتكم كتبان ف حب": [
"{n} مرتبطة · الديون بينكما تظهر في حب",
"{n} linked · your debts show in Hob",
"{n} liée · vos dettes apparaissent dans Hob"
],
"ختار {n} ف صفحة الناس باش تربطها": [
"اختر {n} في صفحة الناس لربطها",
"Pick {n} on the People page to link",
"Choisissez {n} dans Personnes pour lier"
],
"حول": [
"حول",
"About",
"À propos"
],
"راسلنا": [
"راسلنا",
"Contact us",
"Nous écrire"
],
"الإصدار": [
"الإصدار",
"Version",
"Version"
],
"زيد التطبيق للشاشة": [
"أضف التطبيق للشاشة",
"Add the app to your home screen",
"Ajouter l'appli à l'écran d'accueil"
],
"ف Safari: زر المشاركة ← زيد للشاشة الرئيسية": [
"في Safari: زر المشاركة ← أضف إلى الشاشة الرئيسية",
"In Safari: Share button → Add to Home Screen",
"Dans Safari : bouton Partager → Sur l'écran d'accueil"
],
"سجل شكون عندك عندو وشكون عندو عندك، شخصي ولا بيزنس. دخل بحساب Google باش يبقاو محفوظين حتى إلا بدلتي التيليفون.": [
"سجّل من يدين لك ومن تدين له، شخصيًا أو في العمل. ادخل بحساب Google لتبقى محفوظة حتى إن غيّرت الهاتف.",
"Track who owes you and whom you owe, personal or business. Sign in with Google so it's saved even if you change phones.",
"Notez qui vous doit et à qui vous devez, perso ou business. Connectez-vous avec Google pour tout garder même en changeant de téléphone."
],
"كمل بـ Google": [
"المتابعة بـ Google",
"Continue with Google",
"Continuer avec Google"
],
"كمل بلا حساب (غير ف هاد التيليفون)": [
"المتابعة بلا حساب (في هذا الهاتف فقط)",
"Continue without an account (this phone only)",
"Continuer sans compte (ce téléphone uniquement)"
],
"زيد دين": [
"أضف دينًا",
"Add a debt",
"Ajouter une dette"
],
"السلام عليكم {n}، بغيت غير نفكرك بـ {a}{due}. إلا عندك شي ظرف قولها ليا بلا حرج. الله يخليك.": [
"السلام عليكم {n}، أردت فقط أن أذكّرك بـ {a}{due}. إن كان لديك ظرف فأخبرني دون حرج. جزاك الله خيرًا.",
"Assalamu alaikum {n}, just a gentle reminder about {a}{due}. If something's come up, tell me, no problem at all. Thank you.",
"Assalamou alaykoum {n}, juste un petit rappel pour {a}{due}. Si tu as un souci, dis-le-moi sans gêne. Merci."
],
" لي كان الأجل ديالها {d}": [
" الذي كان أجله {d}",
" that was due {d}",
" qui était dû le {d}"
],
"السلام عليكم {n}، ما نسيتش {a} لي عندك عليا. إن شاء الله نرجعهم ليك {w}. الله يجازيك على الصبر.": [
"السلام عليكم {n}، لم أنسَ {a} التي لك عندي. إن شاء الله أردّها لك {w}. جزاك الله خيرًا على صبرك.",
"Assalamu alaikum {n}, I haven't forgotten the {a} I owe you. Insha'Allah I'll pay you back {w}. Thank you for your patience.",
"Assalamou alaykoum {n}, je n'ai pas oublié les {a} que je te dois. Inch'Allah je te rembourse {w}. Merci pour ta patience."
],
"قبل {d}": [
"قبل {d}",
"before {d}",
"avant le {d}"
],
"ف أقرب وقت": [
"في أقرب وقت",
"as soon as possible",
"dès que possible"
],
"أنا": [
"أنا",
"Me",
"Moi"
],
"عند {n}": [
"عند {n}",
"{n} owes",
"{n} doit"
],
"عندي لـ {n}": [
"عليّ لـ {n}",
"I owe {n}",
"Je dois à {n}"
],
"مؤرشف": [
"مؤرشف",
"Archived",
"Archivé"
],
"النوع": [
"النوع",
"Type",
"Type"
],
"بلا أجل": [
"بلا أجل",
"No due date",
"Sans échéance"
],
"القسط": [
"القسط",
"Installment",
"Mensualité"
],
"{a} ف الشهر · باقي {n} أقساط": [
"{a} في الشهر · بقي {n} أقساط",
"{a} a month · {n} installments left",
"{a} par mois · reste {n} mensualités"
],
"القسط الجاي": [
"القسط القادم",
"Next installment",
"Prochaine mensualité"
],
"إلا {n} محتاج، عطيه مهلة.": [
"إن كان {n} محتاجًا، فأمهله.",
"If {n} is in need, give them more time.",
"Si {n} est dans le besoin, accordez-lui un délai."
],
"سيمانة": [
"أسبوع",
"1 week",
"1 semaine"
],
"شهر": [
"شهر",
"1 month",
"1 mois"
],
"رجع ليك شي حاجة؟": [
"هل ردّ لك شيئًا؟",
"Did they pay you something?",
"Vous a-t-il rendu quelque chose ?"
],
"خلصتي شي حاجة؟": [
"هل سدّدت شيئًا؟",
"Did you pay something?",
"Avez-vous payé quelque chose ?"
],
"كلشي": [
"الكل",
"Everything",
"Tout"
],
"سجل الخلصة": [
"سجّل الدفعة",
"Record payment",
"Enregistrer le paiement"
],
"مسح الخلصة": [
"حذف الدفعة",
"Delete payment",
"Supprimer le paiement"
],
"صورة الوصل": [
"صورة الوصل",
"Receipt photo",
"Photo du reçu"
],
"شوف الصورة": [
"عرض الصورة",
"View photo",
"Voir la photo"
],
"زيد صورة": [
"أضف صورة",
"Add photo",
"Ajouter une photo"
],
"فكرو بلطف": [
"ذكّره بلطف",
"Remind gently",
"Rappeler gentiment"
],
"طمنو": [
"طمئِنه",
"Reassure them",
"Le rassurer"
],
"زيد النمرة": [
"أضف الرقم",
"Add number",
"Ajouter le numéro"
],
"نسخ الرسالة": [
"نسخ الرسالة",
"Copy message",
"Copier le message"
],
"عقد الدين": [
"عقد الدين",
"Debt contract",
"Contrat de dette"
],
"سامح (صدقة)": [
"سامِح (صدقة)",
"Forgive (sadaqa)",
"Pardonner (sadaqa)"
],
"تقدر تسامح فكلشي ولا ف جزء.": [
"يمكنك أن تسامح في الكل أو في جزء.",
"You can forgive all of it or part of it.",
"Vous pouvez pardonner tout ou une partie."
],
"عقد دين": [
"عقد دين",
"Debt contract",
"Contrat de dette"
],
"أقر أنا {b} أنني اقترضت من {l} مبلغ {a} بتاريخ {d}، على أن أرده {due}{inst}.": [
"أقر أنا {b} أنني اقترضت من {l} مبلغ {a} بتاريخ {d}، على أن أرده {due}{inst}.",
"I, {b}, acknowledge that I borrowed {a} from {l} on {d}, and will repay it {due}{inst}.",
"Je soussigné(e) {b} reconnais avoir emprunté {a} à {l} le {d}, et m'engage à le rembourser {due}{inst}."
],
"عند الميسرة": [
"عند الميسرة",
"when I am able",
"dès que je le pourrai"
],
"، بأقساط شهرية قدرها {a}": [
"، بأقساط شهرية قدرها {a}",
", in monthly installments of {a}",
", par mensualités de {a}"
],
"التوقيع": [
"التوقيع",
"Signature",
"Signature"
],
"بارطاجي العقد ف واتساب": [
"شارك العقد عبر واتساب",
"Share the contract on WhatsApp",
"Partager le contrat sur WhatsApp"
],
"بدل": [
"تعديل",
"Edit",
"Modifier"
],
"رجعو من الأرشيف": [
"أرجعه من الأرشيف",
"Restore from archive",
"Sortir des archives"
],
"أرشيف": [
"أرشفة",
"Archive",
"Archiver"
],
"متأكد؟ ضغط مرة أخرى باش يتمسح": [
"متأكد؟ اضغط مرة أخرى للحذف",
"Sure? Tap again to delete",
"Sûr ? Touchez encore pour supprimer"
],
"مسح الدين": [
"حذف الدين",
"Delete debt",
"Supprimer la dette"
],
"كل المعاملات مع {n}": [
"كل المعاملات مع {n}",
"All transactions with {n}",
"Toutes les transactions avec {n}"
],
"خاصو يرجع ليك": [
"يجب أن يردّ لك",
"Should pay you back",
"Doit vous rendre"
],
"خاصك ترجع ليه": [
"يجب أن تردّ له",
"You should pay back",
"Vous devez lui rendre"
],
"قسط": [
"قسط",
"Installment",
"Mensualité"
],
"هاد السيمانة": [
"هذا الأسبوع",
"This week",
"Cette semaine"
],
"هاد الشهر": [
"هذا الشهر",
"This month",
"Ce mois-ci"
],
"تذكير": [
"تذكير",
"Reminder",
"Rappel"
],
"دعاء اليوم مازال ما قريتيهش": [
"لم تقرأ دعاء اليوم بعد",
"You haven't read today's du'a yet",
"Vous n'avez pas encore lu l'invocation du jour"
],
"ما كاين والو. نهارك مبروك.": [
"لا شيء. يومك مبارك.",
"Nothing. Have a blessed day.",
"Rien. Bonne journée, qu'elle soit bénie."
],
"شعل الإشعارات باش يوصلوك حتى والتطبيق مسدود": [
"فعّل التنبيهات لتصلك حتى والتطبيق مغلق",
"Turn on notifications to get them even when the app is closed",
"Activez les notifications pour les recevoir même app fermée"
],
"بدل الدين": [
"تعديل الدين",
"Edit debt",
"Modifier la dette"
],
"دين جديد": [
"دين جديد",
"New debt",
"Nouvelle dette"
],
"قول ولا كتب: سلفت لحمزة 200 درهم": [
"قل أو اكتب: أقرضت حمزة 200 درهم",
"Say or type: lent Hamza 200 MAD",
"Dites ou tapez : prêté 200 MAD à Hamza"
],
"قول بالصوت": [
"قل بالصوت",
"Speak",
"Dicter"
],
"الدين ديال شكون؟": [
"الدين لمن؟",
"Whose debt?",
"Dette de qui ?"
],
"نوع المعاملة": [
"نوع المعاملة",
"Transaction type",
"Type de transaction"
],
"شكون؟": [
"من؟",
"Who?",
"Qui ?"
],
"التيليفون (اختياري)": [
"الهاتف (اختياري)",
"Phone (optional)",
"Téléphone (facultatif)"
],
"فأي لائحة؟": [
"في أي قائمة؟",
"Which list?",
"Quelle liste ?"
],
"العملة": [
"العملة",
"Currency",
"Devise"
],
"خيارات أخرى (الأجل، القسط، الأهمية، الشاهد…)": [
"خيارات أخرى (الأجل، القسط، الأهمية، الشاهد…)",
"More options (due date, installment, priority, witness…)",
"Plus d'options (échéance, mensualité, priorité, témoin…)"
],
"قسط كل شهر (اختياري)": [
"قسط كل شهر (اختياري)",
"Monthly installment (optional)",
"Mensualité (facultatif)"
],
"إمتى غادي يتخلص؟": [
"متى سيُسدَّد؟",
"When will it be paid?",
"Quand sera-t-elle payée ?"
],
"تيليفون الشاهد": [
"هاتف الشاهد",
"Witness phone",
"Téléphone du témoin"
],
"سجل التبديل": [
"حفظ التعديل",
"Save changes",
"Enregistrer"
],
"نسخ": [
"نسخ",
"Copy",
"Copier"
],
"شكرا على دعمك": [
"شكرًا على دعمك",
"Thank you for your support",
"Merci pour votre soutien"
],
"اختار الطريقة لي ساهلة عليك": [
"اختر الطريقة الأسهل عليك",
"Pick the easiest way for you",
"Choisissez le moyen le plus simple"
],
"شحال بغيتي": [
"كم تريد",
"How much",
"Combien"
],
"تحويل بنكي (RIB)": [
"تحويل بنكي (RIB)",
"Bank transfer (RIB)",
"Virement bancaire (RIB)"
],
"زبناء CIH: رقم الحساب": [
"زبناء CIH: رقم الحساب",
"CIH customers: account number",
"Clients CIH : numéro de compte"
],
"طرق أخرى": [
"طرق أخرى",
"Other ways",
"Autres moyens"
],
"نفس النافذة فميقات، دين، وحب": [
"نفس النافذة في ميقات ودين وحب",
"The same window in Miqat, Dayn and Hob",
"La même fenêtre dans Miqat, Dayn et Hob"
],
"ما عليك والو. الحمد لله.": [
"ليس عليك شيء. الحمد لله.",
"You owe nothing. Alhamdulillah.",
"Vous ne devez rien. Alhamdoulillah."
],
"زيد المدخول باش نحسبو.": [
"أضف الدخل لنحسب.",
"Add your income so we can calculate.",
"Ajoutez votre revenu pour calculer."
],
"الأسرع": [
"الأسرع",
"Fastest",
"Le plus rapide"
],
"تكون بلا ديون ف": [
"تتخلص من الديون في",
"Debt-free in",
"Sans dettes en"
],
"{n} شهور": [
"{n} أشهر",
"{n} months",
"{n} mois"
],
"بهاد المبلغ غادي تطول بزاف. زيد شوية ف الشهر.": [
"بهذا المبلغ ستطول المدة كثيرًا. زد قليلًا في الشهر.",
"At this amount it will take very long. Add a little each month.",
"Avec ce montant, ce sera très long. Ajoutez un peu chaque mois."
],
"الصغير هو الأول": [
"الأصغر أولًا",
"Smallest first",
"Le plus petit d'abord"
],
"كتخلص الديون الصغار بالزربة، كيعطيك الحماس.": [
"تسدّد الديون الصغيرة بسرعة، فيعطيك ذلك حماسًا.",
"Small debts get paid fast, which keeps you motivated.",
"Les petites dettes partent vite, ça motive."
],
"كتبدا بالمستعجل ولي الأجل ديالو قريب.": [
"تبدأ بالمستعجل والأقرب أجلًا.",
"Starts with the urgent ones and the nearest due dates.",
"Commence par les urgentes et les échéances proches."
],
"الديون \"حتى من بعد\" ما داخلينش ف الخطة.": [
"الديون المؤجلة غير داخلة في الخطة.",
"Long-term debts aren't in the plan.",
"Les dettes à long terme ne sont pas dans le plan."
],
"المجموع لي فيه الزكاة": [
"المجموع الخاضع للزكاة",
"Total subject to zakat",
"Total soumis à la zakat"
],
"النصاب (85 غرام ذهب)": [
"النصاب (85 غرام ذهب)",
"Nisab (85 g of gold)",
"Nisab (85 g d'or)"
],
"كتب ثمن غرام الذهب باش نعرفو النصاب.": [
"اكتب ثمن غرام الذهب لنعرف النصاب.",
"Enter the gold price per gram to find the nisab.",
"Saisissez le prix du gramme d'or pour connaître le nisab."
],
"إلا داز عليها عام هجري.": [
"إن حال عليها حول هجري.",
"If a full lunar year has passed on it.",
"Si une année lunaire complète est passée dessus."
],
"ما وصلتيش للنصاب، ما عليك زكاة.": [
"لم تبلغ النصاب، لا زكاة عليك.",
"Below the nisab, no zakat due.",
"En dessous du nisab, pas de zakat."
],
"الميكرو ما خدامش هنا. كتب الجملة.": [
"الميكروفون لا يعمل هنا. اكتب الجملة.",
"The mic doesn't work here. Type the sentence.",
"Le micro ne marche pas ici. Tapez la phrase."
],
"تكلم دابا…": [
"تكلّم الآن…",
"Speak now…",
"Parlez maintenant…"
],
"عمرت ليك الخانات": [
"ملأت لك الخانات",
"Fields filled in",
"Champs remplis"
],
"ما فهمتش مزيان، كمل بيدك": [
"لم أفهم جيدًا، أكمل بيدك",
"Didn't quite get it, finish by hand",
"Pas bien compris, complétez à la main"
],
"ما سمعتش. عاود": [
"لم أسمع. أعد",
"Didn't hear. Try again",
"Je n'ai pas entendu. Réessayez"
],
"هاد التيليفون ما كيعطيش الكونطاكت. كتب السمية بيدك.": [
"هذا الهاتف لا يعطي جهات الاتصال. اكتب الاسم بيدك.",
"This phone doesn't share contacts. Type the name.",
"Ce téléphone ne donne pas accès aux contacts. Tapez le nom."
],
"كنسجل الصورة…": [
"جارٍ حفظ الصورة…",
"Saving photo…",
"Enregistrement de la photo…"
],
"ما قدرتش نقرا هاد الصورة": [
"تعذّرت قراءة هذه الصورة",
"Couldn't read this photo",
"Impossible de lire cette photo"
],
"ما بقاتش البلاصة ف التيليفون": [
"لا توجد مساحة في الهاتف",
"No space left on the phone",
"Plus d'espace sur le téléphone"
],
"تزادت الصورة": [
"أُضيفت الصورة",
"Photo added",
"Photo ajoutée"
],
"الصورة ما كايناش ف هاد التيليفون": [
"الصورة غير موجودة في هذا الهاتف",
"The photo isn't on this phone",
"La photo n'est pas sur ce téléphone"
],
"دخل الرمز": [
"أدخل الرمز",
"Enter PIN",
"Saisissez le code"
],
"ختار رمز من 4 أرقام": [
"اختر رمزًا من 4 أرقام",
"Choose a 4-digit PIN",
"Choisissez un code à 4 chiffres"
],
"عاود الرمز": [
"أعد الرمز",
"Repeat PIN",
"Répétez le code"
],
"رجع": [
"رجوع",
"Back",
"Retour"
],
"القفل خدام": [
"القفل مفعّل",
"Lock is on",
"Verrouillage activé"
],
"الرمزين ماشي بحال بحال": [
"الرمزان غير متطابقين",
"PINs don't match",
"Les codes ne correspondent pas"
],
"الشخص": [
"الشخص",
"Person",
"Personne"
],
"رجعو {n} ديون": [
"استُرجعت {n} ديون",
"{n} debts restored",
"{n} dettes restaurées"
],
"هاد الملف ماشي نسخة ديال دين": [
"هذا الملف ليس نسخة من دين",
"This file isn't a Dayn backup",
"Ce fichier n'est pas une sauvegarde Dayn"
],
"ما تزامنش: {n}": [
"فشلت المزامنة: {n}",
"Sync failed: {n}",
"Échec de synchro : {n}"
],
"المزامنة ما مشعلاش": [
"المزامنة غير مفعّلة",
"Sync isn't set up",
"Synchro non configurée"
],
"كاينين {n} تبديلات ما تزامنوش.": [
"هناك {n} تعديلات لم تُزامَن.",
"{n} changes aren't synced yet.",
"{n} modifications ne sont pas synchronisées."
],
"زامن قبل ما تخرج.": [
"زامن قبل أن تخرج.",
"Sync before signing out.",
"Synchronisez avant de vous déconnecter."
],
"البيانات كتبقى ف الحساب، وكتتمسح من هاد التيليفون.": [
"تبقى البيانات في الحساب، وتُحذف من هذا الهاتف.",
"Your data stays in the account and is removed from this phone.",
"Les données restent dans le compte et sont effacées de ce téléphone."
],
"خرج": [
"خروج",
"Sign out",
"Déconnexion"
],
"القفل طفا": [
"أُلغي القفل",
"Lock turned off",
"Verrouillage désactivé"
],
"كتب المبلغ": [
"اكتب المبلغ",
"Enter the amount",
"Saisissez le montant"
],
"رجعو ليك فلوسك كاملين. الحمد لله": [
"استرجعت مالك كاملًا. الحمد لله",
"You got all your money back. Alhamdulillah",
"Vous avez tout récupéré. Alhamdoulillah"
],
"خلصتي الدين كامل. الله يبارك": [
"سدّدت الدين كاملًا. بارك الله فيك",
"You paid the debt in full. Barakallahu fik",
"Dette entièrement payée. Barakallahou fik"
],
"تسجلات الخلصة": [
"سُجّلت الدفعة",
"Payment recorded",
"Paiement enregistré"
],
"تمسحات": [
"حُذفت",
"Deleted",
"Supprimé"
],
"الأجل الجديد: {d}": [
"الأجل الجديد: {d}",
"New due date: {d}",
"Nouvelle échéance : {d}"
],
"الله يجعلها ف ميزان حسناتك": [
"جعلها الله في ميزان حسناتك",
"May Allah count it among your good deeds",
"Qu'Allah l'inscrive dans vos bonnes actions"
],
"تأرشف": [
"أُرشف",
"Archived",
"Archivée"
],
"رجع من الأرشيف": [
"أُرجع من الأرشيف",
"Restored from archive",
"Sortie des archives"
],
"تمسح الدين": [
"حُذف الدين",
"Debt deleted",
"Dette supprimée"
],
"تنسخ": [
"نُسخ",
"Copied",
"Copié"
],
"ما تنسخش، نسخها بيدك": [
"لم يُنسخ، انسخه بيدك",
"Couldn't copy, copy it by hand",
"Copie impossible, copiez à la main"
],
"تربطات مع حب": [
"رُبطت مع حب",
"Linked with Hob",
"Lié avec Hob"
],
"تقبل الله": [
"تقبّل الله",
"May Allah accept it",
"Qu'Allah l'accepte"
],
"كملتي 100 اليوم. تقبل الله": [
"أكملت 100 اليوم. تقبّل الله",
"You've done 100 today. May Allah accept it",
"Vous avez fait 100 aujourd'hui. Qu'Allah l'accepte"
],
"سمية البيزنس (مثلا: المحل، الفريلانس…)": [
"اسم النشاط (مثلًا: المحل، العمل الحر…)",
"Business name (e.g. the shop, freelance…)",
"Nom du business (ex. : la boutique, freelance…)"
],
"تزاد {n}": [
"أُضيف {n}",
"{n} added",
"{n} ajouté"
],
"كتب السمية": [
"اكتب الاسم",
"Enter a name",
"Saisissez un nom"
],
"هاد السمية كاينة": [
"هذا الاسم موجود",
"This name already exists",
"Ce nom existe déjà"
],
"تسجل": [
"حُفظ",
"Saved",
"Enregistré"
],
"تمسح": [
"حُذف",
"Deleted",
"Supprimé"
],
"كتب السمية والثمن": [
"اكتب الاسم والثمن",
"Enter the name and price",
"Saisissez le nom et le prix"
],
"كتب المبلغ والسميات": [
"اكتب المبلغ والأسماء",
"Enter the amount and names",
"Saisissez le montant et les noms"
],
"تزادو {n} ديون، {a} لكل واحد": [
"أُضيفت {n} ديون، {a} لكل واحد",
"{n} debts added, {a} each",
"{n} dettes ajoutées, {a} chacune"
],
"قبل الإشعارات من الإعدادات ديال التيليفون": [
"اسمح بالتنبيهات من إعدادات الهاتف",
"Allow notifications in the phone settings",
"Autorisez les notifications dans les réglages du téléphone"
],
"الإشعارات مشعلة": [
"التنبيهات مفعّلة",
"Notifications on",
"Notifications activées"
],
"الإشعارات مطفية": [
"التنبيهات معطّلة",
"Notifications off",
"Notifications désactivées"
],
"ولى ف {n}": [
"أصبح في {n}",
"Moved to {n}",
"Déplacé vers {n}"
],
"تبدّل": [
"تغيّر",
"Changed",
"Modifié"
],
"تسجل التبديل": [
"حُفظ التعديل",
"Changes saved",
"Modifications enregistrées"
],
"تزاد الدين": [
"أُضيف الدين",
"Debt added",
"Dette ajoutée"
],
"تبدل المبلغ": [
"تغيّر المبلغ",
"Amount changed",
"Montant modifié"
],
"وصلتي! {n}": [
"وصلت! {n}",
"You made it! {n}",
"Objectif atteint ! {n}"
],
"ديونك مرتبة، وبالك مرتاح": [
"ديونك مرتّبة، وبالك مرتاح",
"Your debts in order, your mind at ease",
"Vos dettes en ordre, l'esprit tranquille"
],
"العائلة": [
"العائلة",
"Family",
"Famille"
],
"المقربين": [
"المقرّبون",
"Close ones",
"Proches"
],
"الصحاب": [
"الأصدقاء",
"Friends",
"Amis"
],
"آخرين": [
"آخرون",
"Others",
"Autres"
],
"سلفتو": [
"أقرضته",
"I lent them",
"Je lui ai prêté"
],
"خدمت ليه · مازال ما خلصني": [
"عملت له · لم يدفع بعد",
"I worked for them · not paid yet",
"J'ai travaillé pour lui · pas encore payé"
],
"شرا مني بالكريدي": [
"اشترى مني بالدَّين",
"Bought from me on credit",
"M'a acheté à crédit"
],
"خلصت عليه فاتورة": [
"دفعت عنه فاتورة",
"I paid a bill for them",
"J'ai payé une facture pour lui"
],
"عندو ليا شي حاجة": [
"له عندي شيء",
"They owe me something",
"Il me doit quelque chose"
],
"تسلفت منو": [
"اقترضت منه",
"I borrowed from them",
"Je lui ai emprunté"
],
"خدم ليا · مازال ما خلصتو": [
"عمل لي · لم أدفع له بعد",
"They worked for me · not paid yet",
"Il a travaillé pour moi · pas encore payé"
],
"شريت منو بالكريدي": [
"اشتريت منه بالدَّين",
"I bought from them on credit",
"Je lui ai acheté à crédit"
],
"خلص عليا فاتورة": [
"دفع عني فاتورة",
"They paid a bill for me",
"Il a payé une facture pour moi"
],
"عندي ليه شي حاجة": [
"لي عنده شيء",
"I owe them something",
"Je lui dois quelque chose"
],
"مستعجل": [
"مستعجل",
"Urgent",
"Urgent"
],
"عادي": [
"عادي",
"Normal",
"Normal"
],
"ماشي مزروب": [
"غير مستعجل",
"Not urgent",
"Pas urgent"
],
"غادي يخلص": [
"سيسدّد",
"Will pay",
"Va payer"
],
"غادي يتماطل": [
"سيماطل",
"Will delay",
"Va traîner"
],
"ما متيقنش": [
"غير متأكد",
"Not sure",
"Pas sûr"
],
"صعيب يرجع": [
"صعب الاسترجاع",
"Hard to recover",
"Difficile à récupérer"
],
"خاصو يتخلص دغيا": [
"يجب أن يُسدَّد بسرعة",
"Needs paying quickly",
"À payer rapidement"
],
"فوقتو العادي": [
"في وقته العادي",
"On its normal schedule",
"Dans les délais normaux"
],
"ماشي مزروب عليه": [
"ليس مستعجلًا",
"No rush",
"Pas pressé"
],
"محفوظ": [
"محفوظ",
"Saved",
"Enregistré"
],
"كيتزامن…": [
"جارٍ المزامنة…",
"Syncing…",
"Synchronisation…"
],
"ما تزامنش": [
"فشلت المزامنة",
"Sync failed",
"Échec de synchro"
],
"بلا أنترنيت": [
"بلا إنترنت",
"Offline",
"Hors ligne"
],
"سورة البقرة": [
"سورة البقرة",
"Surah Al-Baqarah",
"Sourate Al-Baqara"
],
"سورة التوبة": [
"سورة التوبة",
"Surah At-Tawbah",
"Sourate At-Tawba"
],
"سورة النور": [
"سورة النور",
"Surah An-Nur",
"Sourate An-Nour"
],
"سورة إبراهيم": [
"سورة إبراهيم",
"Surah Ibrahim",
"Sourate Ibrahim"
],
"الخلصة": [
"الراتب",
"Salary",
"Salaire"
],
"خدمة جانبية": [
"عمل جانبي",
"Side job",
"Petit boulot"
],
"هدية": [
"هدية",
"Gift",
"Cadeau"
],
"أخرى": [
"أخرى",
"Other",
"Autre"
],
"الكرا": [
"الكراء",
"Rent",
"Loyer"
],
"الماكلة": [
"الطعام",
"Food",
"Alimentation"
],
"الضو والما": [
"الكهرباء والماء",
"Electricity and water",
"Eau et électricité"
],
"الطوموبيل": [
"السيارة",
"Car",
"Voiture"
],
"الصحة": [
"الصحة",
"Health",
"Santé"
],
"القراية": [
"الدراسة",
"Education",
"Études"
],
"اللبسة": [
"الملابس",
"Clothes",
"Vêtements"
],
"الخرجات": [
"الخرجات",
"Outings",
"Sorties"
],
"الدين": [
"الدين",
"Debts",
"Dettes"
],
"البقرة": [
"البقرة",
"Al-Baqarah",
"Al-Baqara"
],
"التوبة": [
"التوبة",
"At-Tawbah",
"At-Tawba"
],
"البخاري": [
"البخاري",
"al-Bukhari",
"al-Boukhari"
],
"الترمذي": [
"الترمذي",
"at-Tirmidhi",
"at-Tirmidhi"
],
"مسلم": [
"مسلم",
"Muslim",
"Mouslim"
],
"النور": [
"النور",
"An-Nur",
"An-Nour"
],
"إبراهيم": [
"إبراهيم",
"Ibrahim",
"Ibrahim"
]
};
