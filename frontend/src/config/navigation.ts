import type { NavigationIconId } from './navigation-icons';
export interface NavigationPage {
  id: string;
  path: string;
  label: string;
  mobileLabel: string;
  icon: NavigationIconId;
  group: 'world' | 'personal' | 'settings' | 'utility';
  order: number;
  access: 'public' | 'personal';
  inMenu: boolean;
  bottomOrder?: number;
  parent?: string;
  description: string;
}
// IDs are also the stable Vue Router names; every navigation surface uses this catalogue.
export const navigation = [
  {
    id: 'home',
    path: '/',
    label: 'Strona główna',
    mobileLabel: 'Start',
    icon: 'home',
    group: 'world',
    order: 0,
    access: 'public',
    inMenu: true,
    bottomOrder: 0,
    description: 'Miejsce spotkań naszej społeczności.',
  },
  {
    id: 'ranking',
    path: '/ranking',
    label: 'Ranking',
    mobileLabel: 'Ranking',
    icon: 'ranking',
    group: 'world',
    order: 1,
    access: 'public',
    inMenu: true,
    bottomOrder: 1,
    description:
      'Tutaj pojawią się osiągnięcia i wspólne wyniki społeczności. Zasady rankingów zostaną ustalone osobno.',
  },
  {
    id: 'challenge',
    path: '/wyzwanie',
    label: 'Wyzwanie TJM',
    mobileLabel: 'Wyzwanie',
    icon: 'challenge',
    group: 'world',
    order: 2,
    access: 'public',
    inMenu: true,
    description: 'Przestrzeń dla codziennego wyzwania twórcy, historii treningów i materiałów.',
  },
  {
    id: 'market',
    path: '/targowisko',
    label: 'Targowisko',
    mobileLabel: 'Targ',
    icon: 'market',
    group: 'world',
    order: 3,
    access: 'public',
    inMenu: true,
    bottomOrder: 2,
    description:
      'W przyszłości znajdziesz tu przedmioty i nagrody społeczności. Ceny i zasady zakupów pozostają do ustalenia.',
  },
  {
    id: 'help',
    path: '/pomagamy',
    label: 'Pomagamy',
    mobileLabel: 'Pomagamy',
    icon: 'help',
    group: 'world',
    order: 4,
    access: 'public',
    inMenu: true,
    description: 'Miejsce na wspólne akcje pomagania. Portal nie przyjmuje wpłat.',
  },
  {
    id: 'news',
    path: '/aktualnosci',
    label: 'Aktualności',
    mobileLabel: 'Aktualności',
    icon: 'news',
    group: 'world',
    order: 5,
    access: 'public',
    inMenu: true,
    description: 'Tu będą pojawiać się wieści z wyzwania i życia społeczności.',
  },
  {
    id: 'ideas',
    path: '/pomysly',
    label: 'Pomysły',
    mobileLabel: 'Pomysły',
    icon: 'ideas',
    group: 'world',
    order: 6,
    access: 'public',
    inMenu: true,
    description:
      'Przestrzeń na propozycje społeczności. Publikowanie i głosowanie powstaną w kolejnym etapie.',
  },
  {
    id: 'profile',
    path: '/profil',
    label: 'Mój profil',
    mobileLabel: 'Profil',
    icon: 'profile',
    group: 'personal',
    order: 7,
    access: 'personal',
    inMenu: true,
    bottomOrder: 3,
    description: 'Osobista wizytówka członka społeczności.',
  },
  {
    id: 'achievements',
    path: '/osiagniecia',
    label: 'Osiągnięcia',
    mobileLabel: 'Osiągnięcia',
    icon: 'achievements',
    group: 'personal',
    order: 8,
    access: 'personal',
    inMenu: true,
    description:
      'Miejsce na przyszłe osiągnięcia. Nie przypisujemy jeszcze odznakom warunków zdobycia.',
  },
  {
    id: 'inventory',
    path: '/ekwipunek',
    label: 'Ekwipunek',
    mobileLabel: 'Ekwipunek',
    icon: 'inventory',
    group: 'personal',
    order: 9,
    access: 'personal',
    inMenu: true,
    description: 'Tu znajdzie się kolekcja przedmiotów. Ich działanie nie jest jeszcze dostępne.',
  },
  {
    id: 'points',
    path: '/profil/punkty',
    label: 'Historia Punktów Stylu',
    mobileLabel: 'Historia PS',
    icon: 'points',
    group: 'personal',
    order: 10,
    access: 'personal',
    inMenu: false,
    parent: 'profile',
    description:
      'Przestrzeń na przyszłą historię Punktów Stylu. Obecnie nie prowadzimy księgi transakcji.',
  },
  {
    id: 'streak',
    path: '/profil/seria',
    label: 'Szczegóły serii',
    mobileLabel: 'Seria',
    icon: 'streak',
    group: 'personal',
    order: 11,
    access: 'personal',
    inMenu: false,
    parent: 'profile',
    description:
      'Podgląd miejsca na historię aktywności. Naliczanie, ochrona i odnawianie serii nie są dostępne.',
  },
  {
    id: 'notifications',
    path: '/powiadomienia',
    label: 'Powiadomienia',
    mobileLabel: 'Powiadomienia',
    icon: 'notifications',
    group: 'personal',
    order: 12,
    access: 'personal',
    inMenu: false,
    description: 'Miejsce na przyszłe powiadomienia społeczności. Brak rzeczywistych wiadomości.',
  },
  {
    id: 'settings',
    path: '/ustawienia',
    label: 'Ustawienia',
    mobileLabel: 'Wygląd',
    icon: 'settings',
    group: 'settings',
    order: 13,
    access: 'public',
    inMenu: true,
    description: 'Wybierz klimat swojej wspólnej drogi.',
  },
  {
    id: 'login',
    path: '/logowanie',
    label: 'Logowanie',
    mobileLabel: 'Zaloguj',
    icon: 'login',
    group: 'utility',
    order: 14,
    access: 'public',
    inMenu: false,
    description:
      'Logowanie będzie dostępne w etapie kont użytkowników. Ten ekran nie zbiera danych ani haseł.',
  },
  {
    id: 'register',
    path: '/rejestracja',
    label: 'Rejestracja',
    mobileLabel: 'Dołącz',
    icon: 'profile',
    group: 'utility',
    order: 15,
    access: 'public',
    inMenu: false,
    description:
      'Możliwość założenia konta powstanie w kolejnym etapie. Na razie możesz poznawać publiczną część portalu.',
  },
  {
    id: 'design-system',
    path: '/design-system',
    label: 'Galeria systemu wizualnego',
    mobileLabel: 'Galeria',
    icon: 'palette',
    group: 'utility',
    order: 16,
    access: 'public',
    inMenu: false,
    description: 'Warsztat komponentów i wyglądu.',
  },
] as const satisfies readonly NavigationPage[];
export type PageId = (typeof navigation)[number]['id'];
export const menuGroups = [
  { id: 'world', label: 'Nasz świat' },
  { id: 'personal', label: 'Twoja droga' },
  { id: 'settings', label: 'Twój klimat' },
] as const;
export function menuPages(member: boolean): readonly NavigationPage[] {
  return navigation.filter((page) => page.inMenu && (page.access === 'public' || member));
}
export const bottomPages = (navigation as readonly NavigationPage[])
  .filter((page) => page.bottomOrder !== undefined)
  .sort((a, b) => (a.bottomOrder ?? 0) - (b.bottomOrder ?? 0));
export function getPage(id: unknown): NavigationPage | undefined {
  return navigation.find((page) => page.id === id);
}
