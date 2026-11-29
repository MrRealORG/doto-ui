import type { LucideIcon } from 'lucide-react';
import {
  ArrowUp, ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, ArrowUpLeft, ArrowDownRight, ArrowDownLeft,
  ArrowBigUp, ArrowBigDown, ArrowBigLeft, ArrowBigRight, ArrowUpCircle, ArrowDownCircle, ArrowLeftCircle,
  ArrowRightCircle, ArrowUpFromLine, ArrowDownToLine, ChevronUp, ChevronDown, ChevronLeft, ChevronRight,
  ChevronsUp, ChevronsDown, ChevronsLeft, ChevronsRight, ChevronsUpDown, ChevronsLeftRight, ChevronFirst,
  ChevronLast, CornerUpLeft, CornerUpRight, CornerDownLeft, CornerDownRight, Expand, Shrink, Move,
  MoveHorizontal, MoveVertical, Maximize, Minimize, Maximize2, Minimize2, ExternalLink, RefreshCw,
  RotateCw, RotateCcw, Undo, Redo,
  Home, Search, Settings, Settings2, User, Users, Bell, BellOff, BellRing, BellPlus, Heart, Star,
  Bookmark, Flag, Trash, Trash2, Edit, Edit2, Edit3, PenLine, Plus, Minus, X, Check, CheckCheck,
  Download, Upload, Share, Share2, Link, Link2, Unlink, Copy, Eye, EyeOff, Lock, Unlock, Key, Filter,
  SlidersHorizontal, MoreHorizontal, MoreVertical, Menu, GripVertical, Bot,
  Play, Pause, SkipBack, SkipForward, Rewind, FastForward, Repeat, Repeat1, Repeat2, Shuffle, Volume,
  Volume1, Volume2, VolumeX, Mic, MicOff, AudioLines, Camera, Video, VideoOff, Image, Images, Film,
  Music, Music2, Music3, Music4, Radio, RadioTower, Speaker, Headphones, Headset, Podcast, Tv,
  MonitorPlay, Airplay, Cast, Disc, Disc2, Disc3, DiscAlbum, Clapperboard, Webcam, Aperture, BoomBox,
  Mail, MailOpen, MailPlus, MailCheck, Inbox, Send, MessageCircle, MessageSquare, MessageSquareText,
  MessagesSquare, Phone, PhoneCall, PhoneIncoming, PhoneOutgoing, PhoneMissed, PhoneForwarded, PhoneOff,
  Voicemail, AtSign, Rss, Satellite, Antenna, Megaphone, Reply, ReplyAll, Forward, Paperclip,
  File, FileText, FilePlus, FileMinus, FileX, FileCheck, FileSearch, Folder, FolderOpen, FolderPlus,
  FolderMinus, FolderCheck, Archive, ArchiveRestore, Clipboard, ClipboardList, ClipboardCheck, Save,
  Printer, Scan, ScanLine, QrCode, BookOpen, Book, Library, Notebook, NotebookPen, NotebookTabs, Files,
  FileStack, StickyNote, Receipt, FolderHeart, ScrollText,
  Smartphone, SmartphoneCharging, Tablet, Laptop, Monitor, MonitorSmartphone, MonitorDot, Watch,
  Battery, BatteryCharging, BatteryFull, BatteryMedium, BatteryLow, BatteryWarning, Wifi, WifiOff,
  Bluetooth, BluetoothOff, BluetoothConnected, BluetoothSearching, Cable, Usb, Plug, PlugZap, Power,
  PowerOff, Cpu, HardDrive, Server, Database, Router, Mouse, Keyboard, KeyboardMusic, MemoryStick,
  Projector, Gamepad2, Joystick, Vibrate, Cctv,
  Sun, SunDim, Moon, MoonStar, Cloud, Cloudy, CloudSun, CloudMoon, CloudRain, CloudDrizzle, CloudSnow,
  CloudHail, CloudLightning, CloudFog, Wind, Tornado, Umbrella, Droplets, Droplet, Snowflake,
  Thermometer, ThermometerSun, ThermometerSnowflake, Sunrise, Sunset, Rainbow,
  TreePine, TreeDeciduous, Trees, Leaf, LeafyGreen, Flower, Flower2, Sprout, Origami, Hop, Mountain,
  MountainSnow, Palmtree, Fish, FishSymbol, Bird, Bug, PawPrint, Turtle, Rabbit, Squirrel, Snail, Egg,
  Feather,
  Coffee, CupSoda, Milk, Beer, Wine, Martini, GlassWater, Pizza, Sandwich, Croissant, Cake, CakeSlice,
  Cookie, IceCream, IceCreamBowl, Candy, CandyCane, Lollipop, Apple, Banana, Cherry, Grape, Citrus,
  Carrot, EggFried, Soup, Salad, Popcorn, Donut, ChefHat, CookingPot, Utensils, UtensilsCrossed,
  Baby, Ghost, Skull, Smile, Frown, Meh, Laugh, SmilePlus, Angry, Annoyed, HeartHandshake, Handshake,
  Accessibility, Ear, EarOff, Glasses, PersonStanding, Footprints, Contact, ScanFace, UserPlus,
  UserMinus, UserCheck, UserCog,
  Dumbbell, Trophy, Medal, Award, Target, Crosshair, Bike, Volleyball, Goal, Swords, Sword, Shield,
  Rocket, Puzzle, Dices, Spade, Club, PartyPopper, FlagTriangleRight, Fan, Weight,
  Plane, PlaneTakeoff, PlaneLanding, Car, CarFront, CarTaxiFront, Bus, BusFront, TramFront, TrainFront,
  TrainTrack, Ship, Sailboat, Anchor, Map, MapPin, MapPinned, Compass, Navigation, Navigation2, Locate,
  LocateFixed, Globe, Globe2, Luggage, Tent, Hotel, Building, Building2, Fuel, Route, Milestone,
  Signpost, Tractor,
  Wallet, CreditCard, Banknote, Coins, PiggyBank, DollarSign, Euro, JapaneseYen, Bitcoin, TrendingUp,
  TrendingDown, LineChart, BarChart, BarChart3, PieChart, CandlestickChart, Calculator, Gem, Crown,
  BadgeDollarSign, HandCoins, Percent, Landmark, Vault,
  HeartPulse, Activity, Stethoscope, Pill, Syringe, Dna, Brain, Bone, Cross, Bandage, ShieldPlus,
  Microscope, TestTube, TestTubes, FlaskConical, FlaskRound, Radiation, Biohazard, Virus,
  Wrench, Hammer, Pickaxe, Ruler, Scissors, Paintbrush, Paintbrush2, Brush, Pen, PenTool, Pencil,
  PencilRuler, Eraser, Highlighter, Type, Palette, Pipette, Crop, Frame, LayoutGrid, Layers, Layers2,
  Component, Shapes, SwatchBook, Contrast, Stamp, Anvil, DraftingCompass,
  Clock, Clock1, Clock3, Clock9, AlarmClock, AlarmClockCheck, Timer, TimerOff, TimerReset, Hourglass,
  Calendar, CalendarDays, CalendarCheck, History,
  Circle, CircleDot, Square, SquareCheck, Triangle, Hexagon, Octagon, Pentagon, Diamond, Sparkle,
  Sparkles, Zap, Flame, Lightbulb, Flashlight, FlashlightOff, Magnet, Telescope, Binoculars, Gift,
  Ribbon, WandSparkles, Eclipse, Orbit, Atom, Radar, Loader, LoaderPinwheel, SunMoon, Infinity,
  Command, Hash, Asterisk, Sigma, Grid3X3, Lamp, Blocks,
} from 'lucide-react';

export interface IconDef {
  name: string;
  label: string;
  comp: LucideIcon;
  anim?: string;
}

export interface Category {
  id: string;
  label: string;
  glyphs: { [k: string]: LucideIcon };
}

const ar = {
  ArrowUp, ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, ArrowUpLeft, ArrowDownRight, ArrowDownLeft,
  ArrowBigUp, ArrowBigDown, ArrowBigLeft, ArrowBigRight, ArrowUpCircle, ArrowDownCircle, ArrowLeftCircle,
  ArrowRightCircle, ArrowUpFromLine, ArrowDownToLine, ChevronUp, ChevronDown, ChevronLeft, ChevronRight,
  ChevronsUp, ChevronsDown, ChevronsLeft, ChevronsRight, ChevronsUpDown, ChevronsLeftRight, ChevronFirst,
  ChevronLast, CornerUpLeft, CornerUpRight, CornerDownLeft, CornerDownRight, Expand, Shrink, Move,
  MoveHorizontal, MoveVertical, Maximize, Minimize, Maximize2, Minimize2, ExternalLink, RefreshCw,
  RotateCw, RotateCcw, Undo, Redo,
};
const core = {
  Home, Search, Settings, Settings2, User, Users, Bell, BellOff, BellRing, BellPlus, Heart, Star,
  Bookmark, Flag, Trash, Trash2, Edit, Edit2, Edit3, PenLine, Plus, Minus, X, Check, CheckCheck,
  Download, Upload, Share, Share2, Link, Link2, Unlink, Copy, Eye, EyeOff, Lock, Unlock, Key, Filter,
  SlidersHorizontal, MoreHorizontal, MoreVertical, Menu, GripVertical, Bot,
};
const media = {
  Play, Pause, SkipBack, SkipForward, Rewind, FastForward, Repeat, Repeat1, Repeat2, Shuffle, Volume,
  Volume1, Volume2, VolumeX, Mic, MicOff, AudioLines, Camera, Video, VideoOff, Image, Images, Film,
  Music, Music2, Music3, Music4, Radio, RadioTower, Speaker, Headphones, Headset, Podcast, Tv,
  MonitorPlay, Airplay, Cast, Disc, Disc2, Disc3, DiscAlbum, Clapperboard, Webcam, Aperture, BoomBox,
};
const comms = {
  Mail, MailOpen, MailPlus, MailCheck, Inbox, Send, MessageCircle, MessageSquare, MessageSquareText,
  MessagesSquare, Phone, PhoneCall, PhoneIncoming, PhoneOutgoing, PhoneMissed, PhoneForwarded, PhoneOff,
  Voicemail, AtSign, Rss, Satellite, Antenna, Megaphone, Reply, ReplyAll, Forward, Paperclip,
};
const files = {
  File, FileText, FilePlus, FileMinus, FileX, FileCheck, FileSearch, Folder, FolderOpen, FolderPlus,
  FolderMinus, FolderCheck, Archive, ArchiveRestore, Clipboard, ClipboardList, ClipboardCheck, Save,
  Printer, Scan, ScanLine, QrCode, BookOpen, Book, Library, Notebook, NotebookPen, NotebookTabs, Files,
  FileStack, StickyNote, Receipt, FolderHeart, ScrollText,
};
const devices = {
  Smartphone, SmartphoneCharging, Tablet, Laptop, Monitor, MonitorSmartphone, MonitorDot, Watch,
  Battery, BatteryCharging, BatteryFull, BatteryMedium, BatteryLow, BatteryWarning, Wifi, WifiOff,
  Bluetooth, BluetoothOff, BluetoothConnected, BluetoothSearching, Cable, Usb, Plug, PlugZap, Power,
  PowerOff, Cpu, HardDrive, Server, Database, Router, Mouse, Keyboard, KeyboardMusic, MemoryStick,
  Projector, Gamepad2, Joystick, Vibrate, Cctv,
};
const weather = {
  Sun, SunDim, Moon, MoonStar, Cloud, Cloudy, CloudSun, CloudMoon, CloudRain, CloudDrizzle, CloudSnow,
  CloudHail, CloudLightning, CloudFog, Wind, Tornado, Umbrella, Droplets, Droplet, Snowflake,
  Thermometer, ThermometerSun, ThermometerSnowflake, Sunrise, Sunset, Rainbow,
};
const nature = {
  TreePine, TreeDeciduous, Trees, Leaf, LeafyGreen, Flower, Flower2, Sprout, Origami, Hop, Mountain,
  MountainSnow, Palmtree, Fish, FishSymbol, Bird, Bug, PawPrint, Turtle, Rabbit, Squirrel, Snail, Egg,
  Feather,
};
const food = {
  Coffee, CupSoda, Milk, Beer, Wine, Martini, GlassWater, Pizza, Sandwich, Croissant, Cake, CakeSlice,
  Cookie, IceCream, IceCreamBowl, Candy, CandyCane, Lollipop, Apple, Banana, Cherry, Grape, Citrus,
  Carrot, EggFried, Soup, Salad, Popcorn, Donut, ChefHat, CookingPot, Utensils, UtensilsCrossed,
};
const people = {
  Baby, Ghost, Skull, Smile, Frown, Meh, Laugh, SmilePlus, Angry, Annoyed, HeartHandshake, Handshake,
  Accessibility, Ear, EarOff, Glasses, PersonStanding, Footprints, Contact, ScanFace, UserPlus,
  UserMinus, UserCheck, UserCog,
};
const activity = {
  Dumbbell, Trophy, Medal, Award, Target, Crosshair, Bike, Volleyball, Goal, Swords, Sword, Shield,
  Rocket, Puzzle, Dices, Spade, Club, PartyPopper, FlagTriangleRight, Fan, Weight,
};
const travel = {
  Plane, PlaneTakeoff, PlaneLanding, Car, CarFront, CarTaxiFront, Bus, BusFront, TramFront, TrainFront,
  TrainTrack, Ship, Sailboat, Anchor, Map, MapPin, MapPinned, Compass, Navigation, Navigation2, Locate,
  LocateFixed, Globe, Globe2, Luggage, Tent, Hotel, Building, Building2, Fuel, Route, Milestone,
  Signpost, Tractor,
};
const finance = {
  Wallet, CreditCard, Banknote, Coins, PiggyBank, DollarSign, Euro, JapaneseYen, Bitcoin, TrendingUp,
  TrendingDown, LineChart, BarChart, BarChart3, PieChart, CandlestickChart, Calculator, Gem, Crown,
  BadgeDollarSign, HandCoins, Percent, Landmark, Vault,
};
const health = {
  HeartPulse, Activity, Stethoscope, Pill, Syringe, Dna, Brain, Bone, Cross, Bandage, ShieldPlus,
  Microscope, TestTube, TestTubes, FlaskConical, FlaskRound, Radiation, Biohazard, Virus,
};
const tools = {
  Wrench, Hammer, Pickaxe, Ruler, Scissors, Paintbrush, Paintbrush2, Brush, Pen, PenTool, Pencil,
  PencilRuler, Eraser, Highlighter, Type, Palette, Pipette, Crop, Frame, LayoutGrid, Layers, Layers2,
  Component, Shapes, SwatchBook, Contrast, Stamp, Anvil, DraftingCompass,
};
const time = {
  Clock, Clock1, Clock3, Clock9, AlarmClock, AlarmClockCheck, Timer, TimerOff, TimerReset, Hourglass,
  Calendar, CalendarDays, CalendarCheck, History,
};
const misc = {
  Circle, CircleDot, Square, SquareCheck, Triangle, Hexagon, Octagon, Pentagon, Diamond, Sparkle,
  Sparkles, Zap, Flame, Lightbulb, Flashlight, FlashlightOff, Magnet, Telescope, Binoculars, Gift,
  Ribbon, WandSparkles, Eclipse, Orbit, Atom, Radar, Loader, LoaderPinwheel, SunMoon, Infinity,
  Command, Hash, Asterisk, Sigma, Grid3X3, Lamp, Blocks,
};

export const CATEGORIES: Category[] = [
  { id: 'core', label: 'Essentials', glyphs: core },
  { id: 'arrows', label: 'Arrows', glyphs: ar },
  { id: 'media', label: 'Media', glyphs: media },
  { id: 'comms', label: 'Communication', glyphs: comms },
  { id: 'devices', label: 'Devices', glyphs: devices },
  { id: 'files', label: 'Files & Docs', glyphs: files },
  { id: 'weather', label: 'Weather', glyphs: weather },
  { id: 'nature', label: 'Nature', glyphs: nature },
  { id: 'food', label: 'Food & Drink', glyphs: food },
  { id: 'people', label: 'People', glyphs: people },
  { id: 'activity', label: 'Sports & Play', glyphs: activity },
  { id: 'travel', label: 'Travel', glyphs: travel },
  { id: 'finance', label: 'Finance', glyphs: finance },
  { id: 'health', label: 'Health', glyphs: health },
  { id: 'tools', label: 'Design & Tools', glyphs: tools },
  { id: 'time', label: 'Time', glyphs: time },
  { id: 'misc', label: 'Symbols', glyphs: misc },
];

/* semantic animation overrides */
const OVR: Record<string, string> = {
  Loader: 'spin', LoaderPinwheel: 'spin', RefreshCw: 'spin', RotateCw: 'spin', RotateCcw: 'spin',
  Aperture: 'spin', Fan: 'steps', Disc: 'spin', Disc2: 'spin', Disc3: 'spin', DiscAlbum: 'spin',
  Settings: 'spin', Settings2: 'spin', Compass: 'spin', Radar: 'spin', Orbit: 'spin', Globe: 'spin',
  Globe2: 'spin', Atom: 'spin', Sun: 'spin', Clock: 'steps', Clock1: 'steps', Clock3: 'steps',
  Clock9: 'steps', Hourglass: 'flip', TimerReset: 'spin', Bitcoin: 'flip', Coins: 'flip',
  CreditCard: 'flip', PiggyBank: 'swing', Circle: 'flip', Square: 'flip', Smartphone: 'flip',
  Heart: 'heartbeat', HeartPulse: 'heartbeat', HeartHandshake: 'heartbeat', Activity: 'heartbeat',
  Wifi: 'pulse', WifiOff: 'pulse', Radio: 'pulse', RadioTower: 'pulse', Rss: 'pulse', Cast: 'pulse',
  Airplay: 'pulse', Antenna: 'pulse', Bluetooth: 'pulse', BluetoothSearching: 'pulse', Satellite: 'pulse',
  AudioLines: 'pulse', Podcast: 'pulse', Megaphone: 'pulse', Mic: 'pulse', Cctv: 'pulse',
  Bell: 'shake', BellRing: 'shake', BellOff: 'shake', BellPlus: 'shake', AlarmClock: 'shake',
  AlarmClockCheck: 'shake', Phone: 'shake', PhoneCall: 'shake', PhoneIncoming: 'shake', Voicemail: 'shake',
  Dices: 'shake', Vibrate: 'shake', Flag: 'swing', FlagTriangleRight: 'swing', Anchor: 'swing',
  Lightbulb: 'flicker', Lamp: 'flicker', Umbrella: 'swing', Ghost: 'swing', Wind: 'nudge',
  Snowflake: 'spin', Download: 'bounce', Upload: 'bounce', MapPin: 'bounce', MapPinned: 'bounce',
  Music: 'bounce', Music2: 'bounce', Music3: 'bounce', Music4: 'bounce', Rocket: 'bounce', Egg: 'bounce',
  Zap: 'flicker', Flame: 'flicker', BatteryCharging: 'flicker', BatteryWarning: 'flicker',
  BatteryLow: 'flicker', PlugZap: 'flicker', Flashlight: 'flicker', FlashlightOff: 'flicker',
  CloudLightning: 'flicker', Power: 'flicker', Brain: 'flicker', Sparkle: 'breathe', Sparkles: 'breathe',
  Star: 'breathe', Moon: 'breathe', MoonStar: 'breathe', Gem: 'breathe', Crown: 'breathe', Gift: 'bounce',
  Eye: 'breathe', Feather: 'swing', Rainbow: 'breathe', Flower: 'breathe', Flower2: 'breathe',
  Leaf: 'swing', LeafyGreen: 'breathe', Ribbon: 'breathe', Eclipse: 'breathe', SunMoon: 'spin',
  SunDim: 'breathe', Smile: 'bounce', Laugh: 'bounce', Frown: 'breathe', Play: 'pulse', Pause: 'pulse',
  SkipForward: 'nudge', SkipBack: 'nudge', Send: 'nudge', Plane: 'nudge', Navigation: 'nudge',
  Navigation2: 'nudge', Shuffle: 'spin', Repeat: 'spin', Repeat1: 'spin', Undo: 'spin', Redo: 'spin',
  Search: 'pulse', Thermometer: 'breathe', Droplet: 'bounce', Droplets: 'bounce', Bug: 'nudge',
  Fish: 'nudge', FishSymbol: 'nudge', Bird: 'bounce', Trophy: 'breathe', Target: 'pulse',
  Crosshair: 'spin', Blocks: 'bounce', Bot: 'pulse', Swords: 'shake', LoaderCircle: 'spin',
};

const kebab = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

export const ALL: (IconDef & { cat: string; catLabel: string })[] = CATEGORIES.flatMap((c) =>
  Object.entries(c.glyphs).map(([name, comp]) => ({
    name,
    label: kebab(name),
    comp,
    anim: OVR[name],
    cat: c.id,
    catLabel: c.label,
  }))
);

export const ICON_COUNT = ALL.length;

export const ANIMS = [
  { id: 'auto', label: 'Auto · per-icon' },
  { id: 'draw', label: 'Glyph Draw' },
  { id: 'trace', label: 'Trace & Hold' },
  { id: 'pulse', label: 'Pulse' },
  { id: 'heartbeat', label: 'Heartbeat' },
  { id: 'spin', label: 'Spin' },
  { id: 'steps', label: 'Glyph Steps' },
  { id: 'bounce', label: 'Bounce' },
  { id: 'nudge', label: 'Nudge' },
  { id: 'shake', label: 'Shake' },
  { id: 'swing', label: 'Swing' },
  { id: 'breathe', label: 'Breathe' },
  { id: 'flicker', label: 'LED Flicker' },
  { id: 'flip', label: 'Flip' },
];

export const motionFor = (defAnim: string | undefined, global: string) =>
  global === 'auto' ? (defAnim ?? 'draw') : global;
