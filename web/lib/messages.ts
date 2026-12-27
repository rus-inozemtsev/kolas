import type { IllustrationName } from "@/lib/illustrations";
import type { Locale } from "@/lib/locales";
import type { Theme } from "@/lib/themes";

/** Texts of the task manager. */
export interface AppMessages {
  install: string;
  installPhone: string[];
  installMac: string[];
  updateReady: string;
  update: string;
  noConnection: string;
  noConnectionText: string;
  saveLater: string;
  syncFailed: string;
  signInToSync: string;
  notSent: string;
  changesRejected: string;
  signOutUnsent: string;
  retry: string;
  appSettings: string;
  /** What the settings of the Mac app contain. */
  appSettingsText: string;
  settings: string;
  sync: string;
  synced: string;
  syncing: string;
  syncNow: string;
  server: string;
  lastSync: string;
  notYet: string;
  /** Reason of a failure when the service answers with an error. */
  serverFailed: string;
  keySidebar: string;
  compactPanel: string;
  widePanel: string;
  allTasks: string;
  copyLink: string;
  findTeam: string;
  inviteMember: string;
  keyDeleteOpen: string;
  keySwitch: string;
  keyTeams: string;
  myTasks: string;
  saved: string;
  tasks: string;
  teamMissing: string;
  teamSettings: string;
  theme: string;
  toMyTeams: string;
  themes: Record<Theme, string>;
  addTask: string;
  created: string;
  descriptionHint: string;
  keyAttach: string;
  keyDelete: string;
  keyEdge: string;
  keyUndo: string;
  offline: string;
  removed: string;
  saving: string;
  undo: string;
  dropFiles: string;
  emptyDoing: string;
  emptyDone: string;
  emptyTodo: string;
  firstTeam: string;
  firstTeamText: string;
  invitedHint: string;
  inviteSection: string;
  macHint: string;
  notFound: string;
  teams: string;
  /** Names of teams that the user can choose for a new one. */
  teamExamples: string[];
  /** Names of the members on the example of a board. */
  exampleMembers: string[];
  /** Tasks of each column on the example of a board. */
  exampleTasks: string[][];
  account: string;
  add: string;
  addFile: string;
  assignee: string;
  cancel: string;
  close: string;
  /** Button that closes the settings. */
  finish: string;
  copied: string;
  copy: string;
  createTeam: string;
  deleteTeam: string;
  deleteTeamConfirm: string;
  description: string;
  doing: string;
  done: string;
  failed: string;
  files: string;
  fileTooLarge: string;
  invite: string;
  inviteHint: string;
  inviteInvalid: string;
  inviteTitle: string;
  join: string;
  keyMove: string;
  keyOpen: string;
  keys: string;
  keySelect: string;
  leave: string;
  leaveConfirm: string;
  members: string;
  mine: string;
  more: string;
  name: string;
  newTask: string;
  newTeam: string;
  noAssignee: string;
  owner: string;
  remove: string;
  removeMember: string;
  revoke: string;
  revoked: string;
  save: string;
  search: string;
  signOut: string;
  status: string;
  task: string;
  taskMissing: string;
  team: string;
  todo: string;
  uploading: string;
}

/** Texts of the working part with the common texts that it shows. */
export type WorkspaceTexts = AppMessages &
  Pick<
    Messages,
    "about" | "docs" | "download" | "languages" | "open" | "signIn"
  >;

/** Texts of the website in one language. */
export interface Messages {
  title: string;
  description: string;
  headline: string;
  lead: string;
  languages: string;
  /** Description of the picture on the first screen. */
  picture: string;
  demo: { title: string; hint: string; touchHint: string };
  features: { illustration: IllustrationName; title: string; text: string }[];
  signIn: string;
  download: string;
  docs: string;
  /** Link to the page about the product. */
  about: string;
  /** Button that opens the working part on a small screen. */
  open: string;
  /** Button that opens the working part. */
  openInBrowser: string;
  /** Page for an address that does not exist. */
  missing: { title: string; text: string; home: string };
  cookies: { title: string; text: string; more: string; close: string };
  app: AppMessages;
}

/** Texts of the website in each language. */
export const messages: Record<Locale, Messages> = {
  be: {
    title: "Kolas — менеджар задач",
    description:
      "Задачы для адной або некалькіх каманд. З файламі, выканаўцамі і хуткім запісам на Mac.",
    headline: "Задачы ўсіх вашых каманд у\u00a0адным месцы",
    lead: "Праца, сям’я, свой праект. У кожнай каманды ў Kolas свае задачы і ўдзельнікі, а вы пераключаецеся паміж імі адным націскам. Усё асноўнае даступна з клавіятуры.",
    languages: "Мова",
    picture: "Вышыўка: парастак, малады колас і спелы колас",
    demo: {
      title: "Прыклад дошкі",
      hint: "Паспрабуйце: перацягніце задачу або націсніце на яе, а потым перасоўвайце яе клавішамі ⇧← і ⇧→.",
      touchHint:
        "Паспрабуйце: націсніце на задачу, і яна пяройдзе ў наступную калонку.",
    },
    features: [
      {
        illustration: "code",
        title: "Адкрыты код",
        text: "Сэрвіс і праграма для Mac ляжаць на GitHub пад ліцэнзіяй PolyForm Strict 1.0.0 з дадатковымі дазволамі.",
      },
      {
        illustration: "keyboard",
        title: "Усё з клавіятуры",
        text: "Стварыць, знайсці, адкрыць і перанесці задачу можна без мышы. Спіс клавіш адкрывае «?».",
      },
      {
        illustration: "light",
        title: "Мала важыць",
        text: "Праграма для Mac займае 10 МБ на дыску, а спампаваць трэба каля 5 МБ.",
      },
      {
        illustration: "fast",
        title: "Працуе імгненна",
        text: "Дошка з тысячай задач адкрываецца за 0,2 секунды, калі не лічыць сетку.",
      },
      {
        illustration: "teams",
        title: "Некалькі каманд",
        text: "Адзін акаўнт для ўсіх каманд. Чужыя задачы каманда не бачыць.",
      },
      {
        illustration: "columns",
        title: "Тры калонкі",
        text: "Зрабіць, у працы, гатова. Перацягніце задачу, і ўсе ведаюць, як справы.",
      },
      {
        illustration: "document",
        title: "Файлы побач з задачай",
        text: "Макеты, дамовы і здымкі экрана ляжаць там, дзе яны патрэбныя. Адкрыць іх могуць толькі ўдзельнікі каманды.",
      },
      {
        illustration: "quick",
        title: "Хуткі запіс",
        text: "На Mac націсніце ⌃⌥⌘K, запішыце задачу і вярніцеся да справы.",
      },
    ],
    signIn: "Увайсці",
    download: "Спампаваць для Mac",
    docs: "Дакументацыя",
    about: "Пра Kolas",
    open: "Адкрыць",
    openInBrowser: "Адкрыць у браўзеры",
    missing: {
      title: "Старонка не знойдзена",
      text: "Магчыма, у адрасе памылка або старонку выдалілі.",
      home: "На галоўную",
    },
    cookies: {
      title: "Паведамленне пра cookie",
      text: "Нам патрэбныя толькі cookie для ўваходу і вашых налад. Cookie для рэкламы і аналітыкі мы не ставім. Яшчэ браўзер запомніць, што вы закрылі гэта паведамленне.",
      more: "Падрабязней",
      close: "Зразумела",
    },
    app: {
      install: "Усталяваць",
      installPhone: [
        "Націсніце «Падзяліцца» ў Safari.",
        "Выберыце «На экран “Дадому”».",
        "Адкрыйце Kolas з экрана і ўвайдзіце: у яго асобнае сховішча.",
      ],
      installMac: [
        "У меню Safari выберыце «Файл».",
        "Выберыце «Дадаць у Dock».",
      ],
      updateReady: "Ёсць новая версія",
      update: "Абнавіць",
      noConnection: "Няма сувязі",
      noConnectionText:
        "Гэтая каманда яшчэ не захавана на прыладзе. Дошка адкрыецца, як толькі сувязь вернецца.",
      saveLater: "Няма сувязі, захаваем пазней",
      syncFailed: "Не атрымалася сінхранізаваць",
      signInToSync: "Увайдзіце, каб сінхранізаваць",
      notSent: "Яшчэ не адпраўлена",
      changesRejected:
        "Частку змен не прынялі: задачу выдалілі або доступ закрыты.",
      signOutUnsent:
        "На прыладзе ёсць змены, якія яшчэ не адпраўлены. Калі выйсці цяпер, яны знікнуць.",
      retry: "Паспрабаваць яшчэ раз",
      appSettings: "Налады праграмы",
      appSettingsText: "Глабальная клавіша, запуск пры ўваходзе, абнаўленні.",
      settings: "Налады",
      sync: "Сінхранізацыя",
      synced: "Сінхранізавана",
      syncing: "Сінхранізуем…",
      syncNow: "Сінхранізаваць зараз",
      server: "Сервер",
      lastSync: "Апошняя сінхранізацыя",
      notYet: "Яшчэ не было",
      serverFailed:
        "Сервер адказаў памылкай. Змены захаваны на прыладзе, паспрабуйце пазней.",
      keySidebar: "Шырокая або вузкая панэль",
      compactPanel: "Звузіць панэль",
      widePanel: "Пашырыць панэль",
      allTasks: "Усе задачы",
      copyLink: "Скапіяваць спасылку",
      findTeam: "Знайсці каманду",
      inviteMember: "Запрасіць",
      keyDeleteOpen: "Выдаліць адкрытую задачу",
      keySwitch: "Змяніць каманду",
      keyTeams: "Перайсці ў каманду па нумары",
      myTasks: "Мае задачы",
      saved: "Захавана",
      tasks: "Задачы",
      teamMissing: "Такой каманды няма, або вы ў ёй не ўдзельнічаеце",
      teamSettings: "Налады каманды",
      theme: "Тэма",
      toMyTeams: "Да маіх каманд",
      themes: { system: "Як у сістэме", light: "Светлая", dark: "Цёмная" },
      account: "Акаўнт",
      add: "Дадаць",
      addFile: "Дадаць файлы",
      assignee: "Выканаўца",
      cancel: "Скасаваць",
      close: "Закрыць",
      finish: "Гатова",
      copied: "Скапіявана",
      copy: "Скапіяваць",
      createTeam: "Стварыць каманду",
      deleteTeam: "Выдаліць каманду",
      deleteTeamConfirm:
        "Выдаліць каманду з усімі задачамі і файламі? Вярнуць іх будзе нельга.",
      description: "Апісанне",
      doing: "У працы",
      done: "Гатова",
      failed: "Не атрымалася. Паспрабуйце яшчэ раз.",
      files: "Файлы",
      fileTooLarge: "Файл занадта вялікі. Найбольшы памер — 50 МБ.",
      addTask: "Дадаць задачу",
      created: "Створана",
      descriptionHint: "Падрабязнасці, спасылкі, што лічыць гатовым",
      keyAttach: "Прымацаваць файл",
      keyDelete: "Выдаліць задачу",
      keyEdge: "Да краю калонкі",
      keyUndo: "Вярнуць выдаленае",
      offline: "Няма сувязі. Праверце інтэрнэт і паспрабуйце яшчэ раз.",
      removed: "Выдалена",
      saving: "Захоўваем",
      undo: "Вярнуць",
      dropFiles: "Перацягніце файлы сюды або выберыце іх",
      emptyDoing: "Перацягніце сюды задачу, за якую ўзяліся.",
      emptyDone: "Тут збярэцца ўсё зробленае.",
      emptyTodo: "Пакуль нічога няма. Запішыце першае, што трэба зрабіць.",
      firstTeam: "Стварыце першую каманду",
      firstTeamText:
        "Каманда — гэта агульная дошка з задачамі і файламі. Пачніце сам-насам, а астатніх паклічце па спасылцы, калі спатрэбіцца.",
      invitedHint:
        "Вас ужо запрасілі? Адкрыйце спасылку-запрашэнне, і каманда з’явіцца тут.",
      inviteSection: "Запрасіць у каманду",
      macHint: "Праграма для Mac запісвае задачу з любога акна па ⌃⌥⌘K.",
      notFound: "Нічога не знайшлося.",
      teams: "Каманды",
      teamExamples: ["Праца", "Дом", "Асабістае"],
      exampleMembers: ["Ганна Каваль", "Пётр Савіч"],
      exampleTasks: [
        [
          "Падрыхтаваць дамову",
          "Выбраць дату сустрэчы",
          "Адказаць на ліст музея",
        ],
        ["Узгадніць макет упакоўкі", "Абнавіць цэны ў каталогу"],
        ["Аплаціць хостынг", "Сабраць водгукі"],
      ],
      invite: "Стварыць спасылку-запрашэнне",
      inviteHint: "Спасылка працуе 7 дзён. Новая адмяняе папярэднюю.",
      inviteInvalid: "Запрашэнне больш не дзейнічае. Папрасіце новае.",
      inviteTitle: "Вас запрасілі ў каманду",
      join: "Далучыцца",
      keyMove: "Перанесці задачу ў суседнюю калонку",
      keyOpen: "Адкрыць задачу",
      keys: "Клавішы",
      keySelect: "Выбраць задачу",
      leave: "Выйсці з каманды",
      leaveConfirm:
        "Выйсці з каманды? Вярнуцца можна будзе толькі па запрашэнні.",
      members: "Удзельнікі",
      mine: "Мае",
      more: "Паказаць яшчэ",
      name: "Назва",
      newTask: "Новая задача",
      newTeam: "Новая каманда",
      noAssignee: "Нікога",
      owner: "уладальнік",
      remove: "Выдаліць",
      removeMember: "Выдаліць удзельніка з каманды?",
      revoke: "Адмяніць запрашэнне",
      revoked: "Запрашэнне адменена.",
      save: "Захаваць",
      search: "Пошук",
      signOut: "Выйсці",
      status: "Статус",
      task: "Задача",
      taskMissing: "Задачы больш няма або ў вас няма доступу.",
      team: "Каманда",
      todo: "Зрабіць",
      uploading: "Загружаем файлы…",
    },
  },
  ru: {
    title: "Kolas — менеджер задач",
    description:
      "Задачи для одной или нескольких команд. С файлами, исполнителями и быстрой записью на Mac.",
    headline: "Задачи всех ваших команд в\u00a0одном месте",
    lead: "Работа, семья, свой проект. У каждой команды в Kolas свои задачи и участники, а вы переключаетесь между ними одним нажатием. Всё основное доступно с клавиатуры.",
    languages: "Язык",
    picture: "Вышивка: росток, молодой колос и спелый колос",
    demo: {
      title: "Пример доски",
      hint: "Попробуйте: перетащите задачу или нажмите на неё, а потом двигайте её клавишами ⇧← и ⇧→.",
      touchHint:
        "Попробуйте: нажмите на задачу, и она перейдёт в следующую колонку.",
    },
    features: [
      {
        illustration: "code",
        title: "Открытый код",
        text: "Сервис и приложение для Mac лежат на GitHub под лицензией PolyForm Strict 1.0.0 с дополнительными разрешениями.",
      },
      {
        illustration: "keyboard",
        title: "Всё с клавиатуры",
        text: "Создать, найти, открыть и перенести задачу можно без мыши. Список клавиш открывает «?».",
      },
      {
        illustration: "light",
        title: "Мало весит",
        text: "Приложение для Mac занимает 10 МБ на диске, а скачать нужно около 5 МБ.",
      },
      {
        illustration: "fast",
        title: "Работает мгновенно",
        text: "Доска с тысячей задач открывается за 0,2 секунды, если не считать сеть.",
      },
      {
        illustration: "teams",
        title: "Несколько команд",
        text: "Один аккаунт для всех команд. Чужие задачи команда не видит.",
      },
      {
        illustration: "columns",
        title: "Три колонки",
        text: "Сделать, в работе, готово. Перетащите задачу, и все знают, как дела.",
      },
      {
        illustration: "document",
        title: "Файлы рядом с задачей",
        text: "Макеты, договоры и скриншоты лежат там, где они нужны. Открыть их могут только участники команды.",
      },
      {
        illustration: "quick",
        title: "Быстрая запись",
        text: "На Mac нажмите ⌃⌥⌘K, запишите задачу и вернитесь к делу.",
      },
    ],
    signIn: "Войти",
    download: "Скачать для Mac",
    docs: "Документация",
    about: "О Kolas",
    open: "Открыть",
    openInBrowser: "Открыть в браузере",
    missing: {
      title: "Страница не найдена",
      text: "Возможно, в адресе ошибка или страницу удалили.",
      home: "На главную",
    },
    cookies: {
      title: "Сообщение о cookie",
      text: "Нам нужны только cookie для входа и ваших настроек. Cookie для рекламы и аналитики мы не ставим. Ещё браузер запомнит, что вы закрыли это сообщение.",
      more: "Подробнее",
      close: "Понятно",
    },
    app: {
      install: "Установить",
      installPhone: [
        "Нажмите «Поделиться» в Safari.",
        "Выберите «На экран „Домой“».",
        "Откройте Kolas с экрана и войдите: у него отдельное хранилище.",
      ],
      installMac: [
        "В меню Safari выберите «Файл».",
        "Выберите «Добавить в Dock».",
      ],
      updateReady: "Есть новая версия",
      update: "Обновить",
      noConnection: "Нет связи",
      noConnectionText:
        "Эта команда ещё не сохранена на устройстве. Доска откроется, как только связь вернётся.",
      saveLater: "Нет связи, сохраним позже",
      syncFailed: "Не удалось синхронизировать",
      signInToSync: "Войдите, чтобы синхронизировать",
      notSent: "Ещё не отправлено",
      changesRejected:
        "Часть изменений не приняли: задачу удалили или доступ закрыт.",
      signOutUnsent:
        "На устройстве есть изменения, которые ещё не отправлены. Если выйти сейчас, они пропадут.",
      retry: "Попробовать ещё раз",
      appSettings: "Настройки приложения",
      appSettingsText: "Глобальная клавиша, запуск при входе, обновления.",
      settings: "Настройки",
      sync: "Синхронизация",
      synced: "Синхронизировано",
      syncing: "Синхронизируем…",
      syncNow: "Синхронизировать сейчас",
      server: "Сервер",
      lastSync: "Последняя синхронизация",
      notYet: "Ещё не было",
      serverFailed:
        "Сервер ответил ошибкой. Изменения сохранены на устройстве, попробуйте позже.",
      keySidebar: "Широкая или узкая панель",
      compactPanel: "Сузить панель",
      widePanel: "Расширить панель",
      allTasks: "Все задачи",
      copyLink: "Скопировать ссылку",
      findTeam: "Найти команду",
      inviteMember: "Пригласить",
      keyDeleteOpen: "Удалить открытую задачу",
      keySwitch: "Сменить команду",
      keyTeams: "Перейти в команду по номеру",
      myTasks: "Мои задачи",
      saved: "Сохранено",
      tasks: "Задачи",
      teamMissing: "Такой команды нет, или вы в ней не участвуете",
      teamSettings: "Настройки команды",
      theme: "Тема",
      toMyTeams: "К моим командам",
      themes: { system: "Как в системе", light: "Светлая", dark: "Тёмная" },
      account: "Аккаунт",
      add: "Добавить",
      addFile: "Добавить файлы",
      assignee: "Исполнитель",
      cancel: "Отмена",
      close: "Закрыть",
      finish: "Готово",
      copied: "Скопировано",
      copy: "Скопировать",
      createTeam: "Создать команду",
      deleteTeam: "Удалить команду",
      deleteTeamConfirm:
        "Удалить команду со всеми задачами и файлами? Вернуть их будет нельзя.",
      description: "Описание",
      doing: "В работе",
      done: "Готово",
      failed: "Не получилось. Попробуйте ещё раз.",
      files: "Файлы",
      fileTooLarge: "Файл слишком большой. Предел — 50 МБ.",
      addTask: "Добавить задачу",
      created: "Создана",
      descriptionHint: "Подробности, ссылки, что считать готовым",
      keyAttach: "Прикрепить файл",
      keyDelete: "Удалить задачу",
      keyEdge: "К краю колонки",
      keyUndo: "Вернуть удалённое",
      offline: "Нет связи. Проверьте интернет и попробуйте ещё раз.",
      removed: "Удалено",
      saving: "Сохраняем",
      undo: "Вернуть",
      dropFiles: "Перетащите файлы сюда или выберите их",
      emptyDoing: "Перетащите сюда задачу, за которую взялись.",
      emptyDone: "Здесь соберётся всё сделанное.",
      emptyTodo: "Пока ничего нет. Запишите первое, что нужно сделать.",
      firstTeam: "Создайте первую команду",
      firstTeamText:
        "Команда — это общая доска с задачами и файлами. Начните в одиночку, а остальных позовите по ссылке, когда понадобится.",
      invitedHint:
        "Вас уже пригласили? Откройте ссылку-приглашение, и команда появится здесь.",
      inviteSection: "Пригласить в команду",
      macHint: "Приложение для Mac записывает задачу из любого окна по ⌃⌥⌘K.",
      notFound: "Ничего не нашлось.",
      teams: "Команды",
      teamExamples: ["Работа", "Дом", "Личное"],
      exampleMembers: ["Анна Коваль", "Пётр Савич"],
      exampleTasks: [
        [
          "Подготовить договор",
          "Выбрать дату встречи",
          "Ответить на письмо музея",
        ],
        ["Согласовать макет упаковки", "Обновить цены в каталоге"],
        ["Оплатить хостинг", "Собрать отзывы"],
      ],
      invite: "Создать ссылку-приглашение",
      inviteHint: "Ссылка работает 7 дней. Новая отменяет предыдущую.",
      inviteInvalid: "Приглашение больше не действует. Попросите новое.",
      inviteTitle: "Вас пригласили в команду",
      join: "Вступить",
      keyMove: "Перенести задачу в соседнюю колонку",
      keyOpen: "Открыть задачу",
      keys: "Клавиши",
      keySelect: "Выбрать задачу",
      leave: "Выйти из команды",
      leaveConfirm:
        "Выйти из команды? Вернуться можно будет только по приглашению.",
      members: "Участники",
      mine: "Мои",
      more: "Показать ещё",
      name: "Название",
      newTask: "Новая задача",
      newTeam: "Новая команда",
      noAssignee: "Никого",
      owner: "владелец",
      remove: "Удалить",
      removeMember: "Удалить участника из команды?",
      revoke: "Отменить приглашение",
      revoked: "Приглашение отменено.",
      save: "Сохранить",
      search: "Поиск",
      signOut: "Выйти",
      status: "Статус",
      task: "Задача",
      taskMissing: "Задачи больше нет или у вас нет доступа.",
      team: "Команда",
      todo: "Сделать",
      uploading: "Загружаем файлы…",
    },
  },
  en: {
    title: "Kolas — task manager",
    description:
      "Tasks for one team or several. With files, assignees and quick capture on a Mac.",
    headline: "The tasks of all your teams in\u00a0one place",
    lead: "Work, family, a project of your own. Every team in Kolas has its own tasks and members, and you switch between them in a moment. Everything essential works from the keyboard.",
    languages: "Language",
    picture: "Cross-stitch: a sprout, a young ear and a ripe ear of grain",
    demo: {
      title: "Example of a board",
      hint: "Try it: drag a task or click it, then move it with ⇧← and ⇧→.",
      touchHint: "Try it: tap a task and it moves to the next column.",
    },
    features: [
      {
        illustration: "code",
        title: "Source available",
        text: "The service and the Mac app are on GitHub under the PolyForm Strict 1.0.0 license with additional permissions.",
      },
      {
        illustration: "keyboard",
        title: "Keyboard friendly",
        text: "Create, find, open and move a task without a mouse. Press “?” for the list of keys.",
      },
      {
        illustration: "light",
        title: "Lightweight",
        text: "The Mac app takes 10 MB on the disk, and the download is about 5 MB.",
      },
      {
        illustration: "fast",
        title: "Blazing fast",
        text: "A board with a thousand tasks opens in 0.2 seconds, not counting the network.",
      },
      {
        illustration: "teams",
        title: "Several teams",
        text: "One account for all your teams. A team never sees the tasks of another.",
      },
      {
        illustration: "columns",
        title: "Three columns",
        text: "To do, in progress, done. Drag a task and everyone knows where it stands.",
      },
      {
        illustration: "document",
        title: "Files next to the task",
        text: "Designs, contracts and screenshots stay where they are needed. Only members of the team can open them.",
      },
      {
        illustration: "quick",
        title: "Quick capture",
        text: "On a Mac, press ⌃⌥⌘K, write the task down and get back to what you were doing.",
      },
    ],
    signIn: "Sign in",
    download: "Download for Mac",
    docs: "Docs",
    about: "About Kolas",
    open: "Open",
    openInBrowser: "Open in the browser",
    missing: {
      title: "Page not found",
      text: "The address may be wrong, or the page was removed.",
      home: "Go to the home page",
    },
    cookies: {
      title: "Cookie notice",
      text: "We only use cookies that keep you signed in and remember your settings. We do not set cookies for ads or analytics. Your browser will also remember that you closed this message.",
      more: "Learn more",
      close: "Got it",
    },
    app: {
      install: "Install",
      installPhone: [
        "Tap Share in Safari.",
        "Choose Add to Home Screen.",
        "Open Kolas from the screen and sign in: it has its own storage.",
      ],
      installMac: ["In the Safari menu, choose File.", "Choose Add to Dock."],
      updateReady: "A new version is available",
      update: "Update",
      noConnection: "No connection",
      noConnectionText:
        "This team is not on this device yet. The board opens as soon as the connection returns.",
      saveLater: "No connection, will save later",
      syncFailed: "Could not sync",
      signInToSync: "Sign in to sync",
      notSent: "Not sent yet",
      changesRejected:
        "Some changes were not accepted: the task was deleted or you no longer have access.",
      signOutUnsent:
        "This device has changes that have not been sent yet. If you sign out now, they will be lost.",
      retry: "Try again",
      appSettings: "App settings",
      appSettingsText: "Global shortcut, launch at login, updates.",
      settings: "Settings",
      sync: "Sync",
      synced: "Synced",
      syncing: "Syncing…",
      syncNow: "Sync now",
      server: "Server",
      lastSync: "Last sync",
      notYet: "Not yet",
      serverFailed:
        "The server answered with an error. Your changes are saved on this device, try again later.",
      keySidebar: "Wide or narrow panel",
      compactPanel: "Make the panel narrow",
      widePanel: "Make the panel wide",
      allTasks: "All tasks",
      copyLink: "Copy the link",
      findTeam: "Find a team",
      inviteMember: "Invite",
      keyDeleteOpen: "Delete the open task",
      keySwitch: "Switch the team",
      keyTeams: "Go to a team by its number",
      myTasks: "My tasks",
      saved: "Saved",
      tasks: "Tasks",
      teamMissing: "This team does not exist, or you are not in it",
      teamSettings: "Team settings",
      theme: "Theme",
      toMyTeams: "Go to my teams",
      themes: { system: "System", light: "Light", dark: "Dark" },
      account: "Account",
      add: "Add",
      addFile: "Add files",
      assignee: "Assignee",
      cancel: "Cancel",
      close: "Close",
      finish: "Done",
      copied: "Copied",
      copy: "Copy",
      createTeam: "Create a team",
      deleteTeam: "Delete the team",
      deleteTeamConfirm:
        "Delete the team with all its tasks and files? You cannot undo this.",
      description: "Description",
      doing: "In progress",
      done: "Done",
      failed: "Something went wrong. Please try again.",
      files: "Files",
      fileTooLarge: "The file is too large. The limit is 50 MB.",
      addTask: "Add a task",
      created: "Created",
      descriptionHint: "Details, links, what counts as done",
      keyAttach: "Attach a file",
      keyDelete: "Delete the task",
      keyEdge: "To the edge of the column",
      keyUndo: "Undo the deletion",
      offline: "No connection. Check the internet and try again.",
      removed: "Deleted",
      saving: "Saving",
      undo: "Undo",
      dropFiles: "Drop files here or choose them",
      emptyDoing: "Drag a task here when you start on it.",
      emptyDone: "Everything you finish will gather here.",
      emptyTodo: "Nothing here yet. Write down the first thing to do.",
      firstTeam: "Create your first team",
      firstTeamText:
        "A team is a shared board with tasks and files. Start on your own and invite the others with a link when you need them.",
      invitedHint:
        "Already invited? Open the invitation link, and the team will appear here.",
      inviteSection: "Invite to the team",
      macHint: "The Mac app writes a task down from any window with ⌃⌥⌘K.",
      notFound: "Nothing found.",
      teams: "Teams",
      teamExamples: ["Work", "Home", "Personal"],
      exampleMembers: ["Anna Koval", "Peter Savich"],
      exampleTasks: [
        ["Prepare the contract", "Pick a date to meet", "Reply to the museum"],
        ["Approve the packaging layout", "Update the catalogue prices"],
        ["Pay for hosting", "Collect feedback"],
      ],
      invite: "Create an invitation link",
      inviteHint:
        "The link works for 7 days. A new one replaces the previous one.",
      inviteInvalid: "This invitation no longer works. Ask for a new one.",
      inviteTitle: "You are invited to a team",
      join: "Join",
      keyMove: "Move the task to the next column",
      keyOpen: "Open the task",
      keys: "Keys",
      keySelect: "Select a task",
      leave: "Leave the team",
      leaveConfirm: "Leave the team? You will need an invitation to come back.",
      members: "Members",
      mine: "Mine",
      more: "Show more",
      name: "Name",
      newTask: "New task",
      newTeam: "New team",
      noAssignee: "Nobody",
      owner: "owner",
      remove: "Delete",
      removeMember: "Remove this member from the team?",
      revoke: "Revoke the invitation",
      revoked: "The invitation is revoked.",
      save: "Save",
      search: "Search",
      signOut: "Sign out",
      status: "Status",
      task: "Task",
      taskMissing: "The task is gone or you have no access to it.",
      team: "Team",
      todo: "To do",
      uploading: "Uploading…",
    },
  },
};

/** Returns the texts of the working part in one language. */
export function workspaceTexts(locale: Locale): WorkspaceTexts {
  const { app, about, docs, download, languages, open, signIn } =
    messages[locale];
  return { ...app, about, docs, download, languages, open, signIn };
}
