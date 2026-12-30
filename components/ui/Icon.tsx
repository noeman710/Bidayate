import {
  Home2,
  More,
  Category,
  ArrowRight,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  ArrowDown2,
  HamburgerMenu as Menu,
  CloseCircle,
  Global,
  TickCircle,
  Copy,
  Add,
  SearchNormal,
  Edit,
  Trash,
  Call,
  Sms,
  Clock,
  Location,
  DocumentText,
  Briefcase,
  ArrowRight2,
  InfoCircle,
  Refresh2,
  Calendar,
  Minus,
  ArrowLeft2,
  User,
  People,
  Airplane,
  Monitor,
  MessageQuestion,
  Teacher,
  LampOn,
  FolderOpen,
  Heart,
  Send2,
  Whatsapp,
} from "iconsax-reactjs";

// Iconsax ships its tick and cross only inside a frame. These reuse those inner strokes.
const stroke = (d: string, viewBox: string, width: number) =>
  function Mark({ size }: { size?: number; variant?: string; color?: string }) {
    return (
      <svg
        width={size}
        height={size}
        viewBox={viewBox}
        fill="none"
        stroke="currentColor"
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={d} />
      </svg>
    );
  };
const Tick = stroke("m7.75 12 2.83 2.83 5.67-5.66", "6 6 12 12", 2);
const Cross = stroke("M9.17 14.83l5.66-5.66M14.83 14.83 9.17 9.17", "6 6 12 12", 1.5);

const icons = {
  home: Home2,
  more: More,
  services: Category,
  arrow: ArrowRight,
  upward: ArrowUp,
  downward: ArrowDown,
  down: ArrowDown2,
  menu: Menu,
  close: CloseCircle,
  globe: Global,
  check: TickCircle,
  copy: Copy,
  plus: Add,
  search: SearchNormal,
  back: ArrowLeft,
  edit: Edit,
  trash: Trash,
  call: Call,
  email: Sms,
  clock: Clock,
  location: Location,
  document: DocumentText,
  business: Briefcase,
  next: ArrowRight2,
  previous: ArrowLeft2,
  info: InfoCircle,
  spinner: Refresh2,
  calendar: Calendar,
  minus: Minus,
  tick: Tick,
  cross: Cross,
  user: User,
  people: People,
  plane: Airplane,
  monitor: Monitor,
  question: MessageQuestion,
  study: Teacher,
  idea: LampOn,
  folder: FolderOpen,
  heart: Heart,
  send: Send2,
  whatsapp: Whatsapp,
};
export type IconName = keyof typeof icons;
export function Icon({ name, size = 20, label }: { name: IconName; size?: number; label?: string }) {
  const Glyph = icons[name];
  return (
    <span className={`glyph ${name}`} aria-hidden={!label} role={label ? "img" : undefined} aria-label={label}>
      <Glyph variant="Linear" color="currentColor" size={size} />
    </span>
  );
}
