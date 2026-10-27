import {
  ArrowRight, ArrowUp, Backpack, BadgeCheck, BatteryCharging, Bell, BookOpen, Briefcase, Calculator, CalendarCheck,
  CalendarDays, CalendarPlus, Check, ChevronDown, ChevronLeft, CircleHelp, ClipboardList, Clock,
  ExternalLink, FileText, Footprints, Gift, GraduationCap, IdCard, Info, Lock, MapPin, Menu, MessageCircle, PenLine, Pill, RotateCcw,
  Search, Share2, Shirt, ShieldCheck, ShoppingBag, Sparkles, Timer, TrendingUp, User, Utensils, Wallet, X, Zap,
} from 'lucide-react'

// 데이터 파일에서 문자열로 아이콘을 지정할 수 있도록 매핑
const ICONS = {
  ArrowRight, ArrowUp, Backpack, BadgeCheck, BatteryCharging, Bell, BookOpen, Briefcase, Calculator, CalendarCheck,
  CalendarDays, CalendarPlus, Check, ChevronDown, ChevronLeft, CircleHelp, ClipboardList, Clock,
  ExternalLink, FileText, Footprints, Gift, GraduationCap, IdCard, Info, Lock, MapPin, Menu, MessageCircle, PenLine, Pill, RotateCcw,
  Search, Share2, Shirt, ShieldCheck, ShoppingBag, Sparkles, Timer, TrendingUp, User, Utensils, Wallet, X, Zap,
}

export default function Icon({ name, size = 20, strokeWidth = 2, ...rest }) {
  const C = ICONS[name] ?? Sparkles
  return <C size={size} strokeWidth={strokeWidth} aria-hidden="true" {...rest} />
}
