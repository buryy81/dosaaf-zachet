/* Сгенерировано scripts/fetch-photos.mjs. Источники — Wikimedia Commons. */
export type Photo = {
  id: string;
  src: string;
  alt: string;
  author: string;
  license: string;
  sourceUrl: string;
};

export const PHOTOS: Photo[] = [
  {
    "id": "hero",
    "src": "assets/photos/hero.webp",
    "alt": "Парашютисты в небе",
    "author": "Irhanz",
    "license": "CC BY-SA 4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Parachuting_sport.jpg"
  },
  {
    "id": "driving",
    "src": "assets/photos/driving.webp",
    "alt": "Механическая коробка передач",
    "author": "Shixart1985",
    "license": "CC BY 2.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:A_close-up_of_a_manual_gear_shift.jpg"
  },
  {
    "id": "shooting",
    "src": "assets/photos/shooting.webp",
    "alt": "Стрельба в тире",
    "author": "Davide Dalla Massara",
    "license": "Public domain",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:210126-A-DO858-0050_-_M17_pistol_training_(Image_3_of_9).jpg"
  },
  {
    "id": "sky",
    "src": "assets/photos/sky.webp",
    "alt": "Площадка приземления парашютистов",
    "author": "Ché Lydia Xyang",
    "license": "CC BY-SA 3.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Parachute_landing_area_-_panoramio.jpg"
  },
  {
    "id": "karting",
    "src": "assets/photos/karting.webp",
    "alt": "Заезд на картинге",
    "author": "KimonBerlin",
    "license": "CC BY-SA 2.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Kart_racing_(256584996).jpg"
  },
  {
    "id": "medical",
    "src": "assets/photos/medical.webp",
    "alt": "Отработка сердечно-лёгочной реанимации",
    "author": "Rama",
    "license": "CC BY-SA 2.0 fr",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:CPR_training-04.jpg"
  },
  {
    "id": "cyno",
    "src": "assets/photos/cyno.webp",
    "alt": "Собака на полосе препятствий",
    "author": "Andrea Arden",
    "license": "CC BY 2.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:01_Pug_Dog_Agility.jpg"
  },
  {
    "id": "airsoft",
    "src": "assets/photos/airsoft.webp",
    "alt": "Игроки в страйкбол",
    "author": "Tasleeh",
    "license": "CC BY-SA 4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Airsoft_players.jpg"
  },
  {
    "id": "airfield",
    "src": "assets/photos/airfield.webp",
    "alt": "Самолёт на аэродроме",
    "author": "Bikeboy",
    "license": "CC BY-SA 2.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Light_aircraft_at_Meppershall_Airfield_-_geograph.org.uk_-_4619128.jpg"
  },
  {
    "id": "coffee",
    "src": "assets/photos/coffee.webp",
    "alt": "Чашка кофе",
    "author": "Petar Milošević",
    "license": "CC BY-SA 4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Cup_of_coffee_(Serbian_cuisine,_Grand_kava).jpg"
  }
];

export const PHOTO_BY_ID: Record<string, Photo> = Object.fromEntries(PHOTOS.map((p) => [p.id, p]));
