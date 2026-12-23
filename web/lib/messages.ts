import type { Locale } from "@/lib/locales";

/** Texts of the waitlist form. */
export interface WaitlistMessages {
  title: string;
  email: string;
  submit: string;
  done: string;
  invalid: string;
  tooMany: string;
  failed: string;
}

/** Texts of the website in one language. */
export interface Messages {
  title: string;
  description: string;
  headline: string;
  lead: string;
  languages: string;
  ornament: string;
  features: { title: string; text: string }[];
  waitlist: WaitlistMessages;
}

/** Texts of the website in each language. */
export const messages: Record<Locale, Messages> = {
  be: {
    title: "Kolas — менеджар задач",
    description:
      "Задачы для адной або некалькіх каманд. З файламі, выканаўцамі і хуткім запісам на Mac.",
    headline: "Задачы ўсіх вашых каманд у\u00a0адным месцы",
    lead: "Праца, сям’я, свой праект. У кожнай каманды ў Kolas свае задачы і ўдзельнікі, а вы пераключаецеся паміж імі адным націскам.",
    languages: "Мова",
    ornament: "Арнамент «Колас»: сноп з чырвоных крыжыкаў",
    features: [
      {
        title: "Некалькі каманд",
        text: "Адзін акаўнт для ўсіх каманд. Чужыя задачы каманда не бачыць.",
      },
      {
        title: "Тры калонкі",
        text: "Зрабіць, у працы, гатова. Перацягніце задачу, і ўсе ведаюць, як справы.",
      },
      {
        title: "Файлы побач з задачай",
        text: "Макеты, дамовы і здымкі экрана ляжаць там, дзе яны патрэбныя. Адкрыць іх могуць толькі ўдзельнікі каманды.",
      },
      {
        title: "Запіс за секунду",
        text: "На Mac націсніце ⌃⌥⌘K, запішыце задачу і вярніцеся да справы.",
      },
    ],
    waitlist: {
      title: "Kolas хутка адкрыецца. Пакіньце пошту, і мы напішам.",
      email: "Электронная пошта",
      submit: "Запісацца",
      done: "Дзякуй! Напішам, калі Kolas адкрыецца.",
      invalid: "Праверце адрас пошты.",
      tooMany: "Занадта шмат спроб. Паспрабуйце пазней.",
      failed: "Не атрымалася. Паспрабуйце яшчэ раз.",
    },
  },
  ru: {
    title: "Kolas — менеджер задач",
    description:
      "Задачи для одной или нескольких команд. С файлами, исполнителями и быстрой записью на Mac.",
    headline: "Задачи всех ваших команд в\u00a0одном месте",
    lead: "Работа, семья, свой проект. У каждой команды в Kolas свои задачи и участники, а вы переключаетесь между ними одним нажатием.",
    languages: "Язык",
    ornament: "Орнамент «Колас»: сноп из красных крестиков",
    features: [
      {
        title: "Несколько команд",
        text: "Один аккаунт для всех команд. Чужие задачи команда не видит.",
      },
      {
        title: "Три колонки",
        text: "Сделать, в работе, готово. Перетащите задачу, и все знают, как дела.",
      },
      {
        title: "Файлы рядом с задачей",
        text: "Макеты, договоры и скриншоты лежат там, где они нужны. Открыть их могут только участники команды.",
      },
      {
        title: "Запись за секунду",
        text: "На Mac нажмите ⌃⌥⌘K, запишите задачу и вернитесь к делу.",
      },
    ],
    waitlist: {
      title: "Kolas скоро откроется. Оставьте почту, и мы напишем.",
      email: "Электронная почта",
      submit: "Записаться",
      done: "Спасибо! Напишем, когда Kolas откроется.",
      invalid: "Проверьте адрес почты.",
      tooMany: "Слишком много попыток. Попробуйте позже.",
      failed: "Не получилось. Попробуйте ещё раз.",
    },
  },
  en: {
    title: "Kolas — task manager",
    description:
      "Tasks for one team or several. With files, assignees and quick capture on a Mac.",
    headline: "The tasks of all your teams in\u00a0one place",
    lead: "Work, family, a project of your own. Every team in Kolas has its own tasks and members, and you switch between them with one click.",
    languages: "Language",
    ornament: "The “Kolas” ornament: a sheaf of red cross-stitches",
    features: [
      {
        title: "Several teams",
        text: "One account for all your teams. A team never sees the tasks of another.",
      },
      {
        title: "Three columns",
        text: "To do, in progress, done. Drag a task and everyone knows where it stands.",
      },
      {
        title: "Files next to the task",
        text: "Designs, contracts and screenshots stay where they are needed. Only members of the team can open them.",
      },
      {
        title: "Captured in a second",
        text: "On a Mac, press ⌃⌥⌘K, write the task down and get back to what you were doing.",
      },
    ],
    waitlist: {
      title: "Kolas opens soon. Leave your email and we will write to you.",
      email: "Email",
      submit: "Join the waitlist",
      done: "Thank you! We will write to you when Kolas opens.",
      invalid: "Check the email address.",
      tooMany: "Too many attempts. Please try again later.",
      failed: "Something went wrong. Please try again.",
    },
  },
};
