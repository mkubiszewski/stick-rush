import legacy from 'virtual:legacy-text'

/** Polish is the original, English comes beside it. `T('key')` for the interface, `L(name)` for names kept in the rules. */
const words = {
  play: ['Walcz', 'Fight'], playNote: ['Pojedynek z przeciwnikiem', 'A duel against an opponent'], campaign: ['Kampania', 'Campaign'], campaignNote: ['Czerwona szarfa, wydanie pierwsze', 'The Red Scarf, first edition'],
  online: ['Online', 'Online'], onlineNote: ['Pojedynek przez internet', 'A duel over the internet'], local: ['Razem', 'Together'], localNote: ['Do czterech osób przy jednym ekranie', 'Up to four on one screen'],
  practice: ['Trening', 'Training'], practiceNote: ['Ruch, ciosy i szarfa bez pośpiechu', 'Movement, strikes and the scarf at your pace'], settings: ['Ustawienia', 'Settings'], resume: ['Wróć do walki', 'Back to the fight'], resumeNote: ['Przerwany pojedynek czeka', 'Your unfinished duel is waiting'],
  back: ['Wróć', 'Back'], start: ['Do walki', 'Start the fight'], you: ['Ty', 'You'], foe: ['Rywal', 'Opponent'], arena: ['Arena', 'Arena'], level: ['Poziom', 'Difficulty'], random: ['Losowa', 'Random'],
  l0: ['Spokojny', 'Gentle'], l1: ['Uważny', 'Alert'], l2: ['Groźny', 'Dangerous'], l3: ['Bezlitosny', 'Merciless'],
  round: ['Runda', 'Round'], fight: ['Walka!', 'Fight!'], ko: ['K.O.', 'K.O.'], wins: ['wygrywa', 'wins'], victory: ['Zwycięstwo', 'Victory'], defeat: ['Porażka', 'Defeat'], draw: ['Remis', 'Draw'], again: ['Jeszcze raz', 'Again'], menu: ['Do menu', 'To the menu'], change: ['Zmień postacie', 'Change fighters'], waiting: ['Czekam na rywala…', 'Waiting for the opponent…'],
  hits: ['trafienia', 'hits'], hits5: ['trafień', 'hits'], damage: ['Obrażenia', 'Damage'], best: ['Najdłuższy łańcuch', 'Longest chain'], parries: ['Parady', 'Parries'], throws: ['Rzuty', 'Throws'],
  paused: ['Pauza', 'Paused'], go: ['Wróć do gry', 'Resume'], quit: ['Zakończ walkę', 'Leave the fight'],
  music: ['Muzyka', 'Music'], sounds: ['Dźwięki', 'Sounds'], motion: ['Ruch kamery', 'Camera motion'], calm: ['Mniej efektów', 'Fewer effects'], buzz: ['Wibracje', 'Vibration'], language: ['Język', 'Language'], keys: ['Sterowanie', 'Controls'], on: ['Tak', 'On'], off: ['Nie', 'Off'], name: ['Imię', 'Name'], touchSize: ['Wielkość przycisków', 'Button size'],
  move: ['Ruch', 'Move'], jump: ['Skok', 'Jump'], hit: ['Cios', 'Strike'], heavy: ['Mocny', 'Heavy'], guard: ['Garda, unik z kierunkiem', 'Guard, dodge with a direction'], guardShort: ['Garda', 'Guard'], scarf: ['Szarfa', 'Scarf'], fury: ['Furia', 'Fury'], taunt: ['Zaczepka', 'Taunt'], down: ['W dół', 'Down'],
  host: ['Zaproś', 'Invite'], join: ['Dołącz', 'Join'], code: ['Kod', 'Code'], codeNote: ['Podaj ten kod drugiej osobie', 'Give this code to the other person'], connecting: ['Łączę…', 'Connecting…'], lost: ['Połączenie zerwane', 'Connection lost'], noRoom: ['Nie ma takiego pokoju', 'No such room'], noNet: ['Brak połączenia z siecią', 'No network connection'], badCode: ['Kod ma sześć znaków', 'The code has six characters'], versions: ['Rywal ma inną wersję gry', 'The opponent has a different version of the game'], ping: ['Opóźnienie', 'Delay'], copy: ['Kopiuj kod', 'Copy the code'], copied: ['Skopiowano', 'Copied'],
  duel: ['Pojedynek', 'Duel'], brawl: ['Rozróba', 'Brawl'], party: ['Mieszanka', 'Mix'], coop: ['Fale', 'Waves'], mode: ['Tryb', 'Mode'], players: ['Gracze', 'Players'], bot: ['Bot', 'Bot'], empty: ['Puste', 'Empty'], keyboardA: ['Klawiatura, lewa', 'Keyboard, left'], keyboardB: ['Klawiatura, prawa', 'Keyboard, right'], pad: ['Pad', 'Pad'], solo: ['Klawiatura i dotyk', 'Keyboard and touch'], needTwo: ['Potrzeba co najmniej dwóch graczy', 'At least two players are needed'],
  pickCard: ['Wybierz kartę', 'Pick a card'], wave: ['Fala', 'Wave'], parryCall: ['Parada!', 'Parry!'], counterCall: ['Kontra!', 'Counter!'], clashCall: ['Zwarcie!', 'Clash!'], finishCall: ['Wykończenie!', 'Finisher!'], comebackCall: ['Drugi oddech!', 'Second wind!'], loading: ['Rozkładam matę…', 'Laying out the mat…'], rotate: ['Obróć telefon', 'Turn your phone'],
  noGl: ['Ta przeglądarka nie obsługuje WebGL 2, bez którego gra nie ruszy.', 'This browser does not support WebGL 2, which the game needs.'], record: ['Bilans', 'Record'], frameHint: ['Rywal', 'Dummy'], still: ['Stoi', 'Stands'], blocks: ['Blokuje', 'Blocks'], fights: ['Walczy', 'Fights'],
} as const satisfies Record<string, readonly [string, string]>
export type Word = keyof typeof words
export type Lang = 'pl' | 'en'
let lang: Lang = typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('pl') ? 'pl' : 'en'
export const setLang = (l: Lang): void => { lang = l; if (typeof document !== 'undefined') document.documentElement.lang = l }
export const getLang = (): Lang => lang
export const T = (k: Word): string => words[k][lang === 'pl' ? 0 : 1]
const extra: Record<string, string> = { 'Taras Wiatru': 'Terrace of Wind' }
export const L = (s: string): string => (lang === 'pl' ? s : extra[s] ?? legacy[s] ?? s)
