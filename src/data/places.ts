export type Place = {
  id: string;
  direction: string;
  title: string;
  note: string;
  short: string;
  url: string;
  domain: string;
};

/** Реальные организации ДОСААФ в Москве и области — не партнёрские ссылки, просто площадки. */
export const PLACES: Place[] = [
  {
    id: 'autoschool',
    direction: 'Авто и море',
    title: 'Автошкола ДОСААФ',
    note: 'Москва · категории A, B, C, D, E',
    short: 'Автошкола',
    url: 'https://autoschool.dosaaf.ru/',
    domain: 'autoschool.dosaaf.ru',
  },
  {
    id: 'sea',
    direction: 'Авто и море',
    title: 'Московский морской центр',
    note: 'Москва · судоводители, ГИМС, тир',
    short: 'Морской центр',
    url: 'https://mmcdosaaf.ru/',
    domain: 'mmcdosaaf.ru',
  },
  {
    id: 'range',
    direction: 'Стрельба и тир',
    title: 'Стрелковый клуб на Поклонной',
    note: 'Москва · МГССК ДОСААФ',
    short: 'Тир на Поклонной',
    url: 'https://mgssk.ru/',
    domain: 'mgssk.ru',
  },
  {
    id: 'sky',
    direction: 'Авиация и парашют',
    title: 'Аэроклуб МГАК ДОСААФ',
    note: 'аэродром Волосово',
    short: 'Аэроклуб',
    url: 'https://аэродром-волосово.рф/',
    domain: 'аэродром-волосово.рф',
  },
  {
    id: 'cyno',
    direction: 'Кинология',
    title: 'Клуб служебного собаководства',
    note: 'дрессировка, выставки, курсы кинологов',
    short: 'Собаководство',
    url: 'https://kssdosaaf.ru/',
    domain: 'kssdosaaf.ru',
  },
];
