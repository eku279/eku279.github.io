// Only these audited folders can become a review frame. Keep tools/read_check.py in sync.
export const pages = new Map([
  ['ne-naodyntsi', ['Не наодинці', 'Not alone']],
  ['dytyna', ['Коли дитина сумує', 'When a child grieves']],
  ['veteran', ['Місце для ветерана', 'A seat for a veteran']],
  ['dokazy', ['Папка доказів', 'Evidence folder']],
  ['glossary', ['Церковний словник', 'Church glossary', '教会词汇表']],
  ['catechism', ['Реформатські катехизиси', 'Two Reformed catechisms']],
  ['doma', ['Школа вдома', 'School at home']],
  ['nedilia', ['Моя перша неділя', 'My first Sunday']],
  ['rodyna', ['Нова віра, та сама родина', 'New faith, same family']],
  ['udvoh', ['Удвох над Біблією', 'Two people, one Bible']],
  ['tulip', ['Благодать від початку до кінця', 'Grace from first to last']],
  ['odesa/30', ['Перші 30 днів в Одесі', 'Your first 30 days in Odesa']]
]);

export const languages = {uk: 'Українська', en: 'English', zh: '中文'};
export const roles = new Map([
  ['general', ['Читач', 'Reader', '读者']],
  ['pastor', ['Пастор', 'Pastor', '牧者']],
  ['psychologist', ['Психолог', 'Psychologist']],
  ['lawyer', ['Юрист', 'Lawyer']],
  ['veteran', ['Ветеран', 'Veteran']],
  ['chaplain', ['Капелан', 'Chaplain']],
  ['teacher', ['Учитель', 'Teacher']],
  ['doctor', ['Лікар', 'Doctor']],
  ['native', ['Носій мови', 'Native speaker', '母语人士']]
]);

const veteran = ['Чи є тут щось, що може образити чи роздратувати ветерана?', 'Would this page hurt or annoy a veteran?'];
export const questions = {
  general: ['Що вам було незрозуміло?', 'What confused you?', '哪些地方让您看不明白？'],
  pastor: ['Ви б порадили цю сторінку комусь зі своєї церкви?', 'Would you give this page to someone in your church?', '您会把这一页推荐给教会里的弟兄姊妹吗？'],
  psychologist: ['Чи є тут щось, що може зашкодити людині, яка переживає втрату?', 'Could anything here harm a grieving person?'],
  lawyer: ['Чи є тут застарілі відомості або юридичні помилки?', 'Is anything here out of date or wrong in law?'],
  veteran, chaplain: veteran,
  teacher: ['Чи можуть батьки або вчителі користуватися цією сторінкою вже зараз, без змін?', 'Could a parent or teacher use this as it stands?'],
  doctor: ['Чи є тут щось небезпечне для здоров’я?', 'Is anything here unsafe?'],
  native: ['Чи є речення, з яких відразу видно, що це переклад?', 'Does any sentence sound translated?', '哪些句子读起来有翻译腔？']
};

const words = {
  title: ['Перевірка сторінки', 'Check this page', '核对页面'],
  make: ['Посилання для перевірки', 'Invite a reviewer', '邀请审阅人'],
  choose: ['Виберіть сторінку, кого попросите про допомогу й мову перевірки.', 'Choose a page, who will check it and the language they’ll use.', '请选择页面、审阅人的身份和审阅语言。'],
  page: ['Сторінка', 'Page', '页面'],
  role: ['Хто перевіряє', 'Reviewer', '审阅人'],
  language: ['Мова', 'Language', '语言'],
  link: ['Посилання', 'Link', '链接'],
  copyLink: ['Скопіювати посилання', 'Copy link', '复制链接'],
  loading: ['Рахуємо слова…', 'Counting words…', '正在统计字数…'],
  invalid: ['Це посилання не підходить. Перевірте адресу, мову й роль.', 'This link isn’t valid. Check the page address, language and role.', '此链接无效，请核对页面地址、语言和身份。'],
  failure: ['Не вдалося відкрити сторінку для перевірки. Спробуйте ще раз.', 'This page couldn’t be opened for review. Please try again.', '无法打开此页面，请重试。'],
  retry: ['Спробувати ще раз', 'Try again', '重试'],
  ask: ['Натисніть «+» біля уривка й позначте, що правильно, де помилка, а в чому ви сумніваєтеся. Навіть один перевірений розділ дуже допоможе.', 'Tap + beside a passage to mark what’s right, what’s wrong or what you’re unsure about. Even one section helps.', '点击段落旁的「+」，标出正确、有误或不确定的地方。哪怕只看一节也很有帮助。'],
  estimate: ['Уся сторінка — близько {min} хв · {n} {unit}', 'About {min} min for the full page · {n} words', '全文约需 {min} 分钟 · 共 {n} 个词'],
  private: ['Позначки й нотатки зберігаються лише в цьому браузері. Можна продовжити пізніше. Звіт надсилаєте тільки ви.', 'Your marks and notes stay in this browser so you can come back later. Nothing is sent until you send it.', '标记和笔记只保存在此浏览器中，您可以稍后继续。只有您主动发送，别人才会收到报告。'],
  unavailable: ['Браузер не зберіг зміни. Збережіть звіт у файл, перш ніж закривати сторінку.', 'This browser couldn’t save your changes. Save the report as a file before leaving.', '浏览器无法保存更改。离开前请将报告保存为文件。'],
  broken: ['Збережені дані пошкоджено. Відновлено лише ті позначки, які вдалося прочитати.', 'Saved data was damaged. Only readable marks could be restored.', '保存的数据已损坏，仅恢复了可读取的标记。'],
  changed: ['Текст змінився. Старі позначки для змінених уривків у звіт не ввійдуть.', 'The text has changed. Marks for replaced passages won’t be counted.', '原文有变动。已替换段落的标记不计入报告。'],
  start: ['Почати', 'Start', '开始'],
  resume: ['Продовжити', 'Continue', '继续'],
  progress: ['{n} із {total}', '{n} of {total}', '{n} / {total}'],
  mark: ['Перевірити', 'Check', '核对'],
  section: ['✓ Розділ без помилок', '✓ Section is right', '✓ 本节正确'],
  right: ['Правильно', 'Right', '正确'],
  wrong: ['Помилка', 'Wrong', '有误'],
  unsure: ['Маю сумніви', 'Not sure', '不确定'],
  unmark: ['Зняти позначку', 'Clear mark', '取消标记'],
  close: ['Закрити', 'Close', '关闭'],
  note: ['Як краще написати?', 'What should it say?', '建议怎么写？'],
  optional: ['Необов’язково', 'Optional', '选填'],
  done: ['Готово', 'Done', '完成'],
  next: ['Далі', 'Next', '下一处'],
  jump: ['До наступного неперевіреного уривка', 'Next unmarked block', '下一处未标记的内容'],
  finish: ['Завершити', 'Finish', '结束'],
  back: ['До сторінки', 'Back to page', '返回页面'],
  report: ['Звіт про перевірку', 'Review report', '审阅报告'],
  consent: ['Можете написати на сторінці, що її перевірив {role}. Без імені.', 'You may write on the page that a {role} has checked it (no name).', '可以在页面上注明已有{role}核对过此页（不署名）。'],
  yes: ['Так', 'Yes', '是'],
  no: ['Ні', 'No', '否'],
  date: ['Дата', 'Date', '日期'],
  total: ['Усього уривків', 'Total blocks', '总段数'],
  seen: ['Переглянуто', 'Seen', '已看过'],
  missed: ['Не переглянуто', 'Not reached', '未看过'],
  skipped: ['Без позначки серед переглянутих', 'Seen without a mark', '已看但未标记'],
  except: ['Не можна позначити', 'Outside this check', '未纳入核对范围'],
  limits: ['меню, кнопки навігації, написи на малюнках, спільні посилання внизу сторінок і вміст за посиланнями', 'menus, navigation controls, labels in pictures, shared footer links and linked material', '菜单、导航按钮、图片内的文字、共用页脚链接和链接指向的内容'],
  dokazy: ['друковані бланки й варіанти, яких немає в наведених прикладах', 'printouts and answer combinations beyond the examples shown', '打印表格和所有答案组合。此处使用示例'],
  example: ['Це приклад. Відповіді вже вибрано, щоб ви могли перевірити текст на всіх трьох вкладках.', 'This example uses fixed answers so you can check the wording on all three tabs.', '答案示例。下一页签是材料清单。'],
  other: ['Інші варіанти відповіді', 'Other possible results', '其他可能的结果'],
  catechism: ['режим вивчення, паралельний переклад і відео. Обидва катехизиси доступні в режимі читання', 'practice mode, parallel translations and videos. Both catechisms are in reading mode', '背诵练习、双语对照及视频。两本要理问答均可阅读'],
  doma: ['аркуші з математики, бо завдання щоразу нові', 'the maths sheets, because the problems are new each time', '数学练习题（每次都不同）'],
  'odesa/30': ['календар і зміни дат. Показано всі справи для прикладу', 'calendar and date changes. All tasks are shown as an example', '日历和日期变化。此处展示全部事项'],
  share: ['Поділитися', 'Share', '分享'],
  copy: ['Скопіювати', 'Copy', '复制'],
  copied: ['Скопійовано.', 'Copied.', '已复制。'],
  manual: ['Текст виділено. Скопіюйте його вручну.', 'The text is selected. Copy it manually.', '已选中文字，请手动复制。'],
  noShare: ['Браузер не підтримує цю функцію. Скопіюйте текст.', 'Sharing is unavailable. Copy the text instead.', '无法分享，请复制文字。'],
  ig: ['Відкрити Instagram', 'Open Instagram', '打开 Instagram'],
  paste: ['Звіт скопійовано. Вставте його в повідомлення в Instagram.', 'Report copied. Paste it into an Instagram message.', '报告已复制，请粘贴到 Instagram 私信中。'],
  save: ['Зберегти у файл', 'Save as file', '保存为文件'],
  remove: ['Видалити мої нотатки', 'Delete my notes', '删除我的笔记'],
  confirm: ['Так, видалити все', 'Yes, delete all', '确认全部删除'],
  cancel: ['Скасувати', 'Cancel', '取消'],
  deleted: ['Позначки й нотатки видалено.', 'Marks and notes deleted.', '标记和笔记已删除。'],
  deleteFail: ['Не вдалося видалити дані з браузера.', 'Browser data could not be deleted.', '无法删除浏览器中的数据。']
};

export function translate(lang) {
  const i = Object.keys(languages).indexOf(lang);
  return (key, values = {}) => (typeof key === 'string' ? words[key] : key)[i]
    ?.replace(/\{(\w+)\}/g, (_, name) => values[name]);
}
