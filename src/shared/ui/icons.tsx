import { createElement, type ComponentType } from "react";
import * as Lucide from "lucide-react";
import { useAnimatedUI } from "@/shared/ui/mode";
import { ArrowDown as AnimatedArrowDown } from "@/shared/ui/animated/icons/arrow-down";
import { ArrowLeft as AnimatedArrowLeft } from "@/shared/ui/animated/icons/arrow-left";
import { ArrowRight as AnimatedArrowRight } from "@/shared/ui/animated/icons/arrow-right";
import { ArrowUp as AnimatedArrowUp } from "@/shared/ui/animated/icons/arrow-up";
import { Bell as AnimatedBell } from "@/shared/ui/animated/icons/bell";
import { BellOff as AnimatedBellOff } from "@/shared/ui/animated/icons/bell-off";
import { BellRing as AnimatedBellRing } from "@/shared/ui/animated/icons/bell-ring";
import { BookOpen as AnimatedBookOpen } from "@/shared/ui/animated/icons/book-open";
import { Bookmark as AnimatedBookmark } from "@/shared/ui/animated/icons/bookmark";
import { BookmarkCheck as AnimatedBookmarkCheck } from "@/shared/ui/animated/icons/bookmark-check";
import { CalendarDays as AnimatedCalendarDays } from "@/shared/ui/animated/icons/calendar-days";
import { Check as AnimatedCheck } from "@/shared/ui/animated/icons/check";
import { ChevronDown as AnimatedChevronDown } from "@/shared/ui/animated/icons/chevron-down";
import { ChevronLeft as AnimatedChevronLeft } from "@/shared/ui/animated/icons/chevron-left";
import { ChevronRight as AnimatedChevronRight } from "@/shared/ui/animated/icons/chevron-right";
import { ChevronUp as AnimatedChevronUp } from "@/shared/ui/animated/icons/chevron-up";
import { CircleAlert as AnimatedCircleAlert } from "@/shared/ui/animated/icons/circle-alert";
import { CircleQuestionMark as AnimatedCircleQuestionMark } from "@/shared/ui/animated/icons/circle-question-mark";
import { Clapperboard as AnimatedClapperboard } from "@/shared/ui/animated/icons/clapperboard";
import { ClipboardList as AnimatedClipboardList } from "@/shared/ui/animated/icons/clipboard-list";
import { Clock3 as AnimatedClock3 } from "@/shared/ui/animated/icons/clock-3";
import { ClockCheck as AnimatedClockCheck } from "@/shared/ui/animated/icons/clock-check";
import { ClockPlus as AnimatedClockPlus } from "@/shared/ui/animated/icons/clock-plus";
import { Coffee as AnimatedCoffee } from "@/shared/ui/animated/icons/coffee";
import { Copy as AnimatedCopy } from "@/shared/ui/animated/icons/copy";
import { Disc3 as AnimatedDisc3 } from "@/shared/ui/animated/icons/disc-3";
import { Download as AnimatedDownload } from "@/shared/ui/animated/icons/download";
import { Ellipsis as AnimatedEllipsis } from "@/shared/ui/animated/icons/ellipsis";
import { ExternalLink as AnimatedExternalLink } from "@/shared/ui/animated/icons/external-link";
import { Eye as AnimatedEye } from "@/shared/ui/animated/icons/eye";
import { EyeOff as AnimatedEyeOff } from "@/shared/ui/animated/icons/eye-off";
import { File as AnimatedFile } from "@/shared/ui/animated/icons/file";
import { FileText as AnimatedFileText } from "@/shared/ui/animated/icons/file-text";
import { Flame as AnimatedFlame } from "@/shared/ui/animated/icons/flame";
import { Folder as AnimatedFolder } from "@/shared/ui/animated/icons/folder";
import { Globe as AnimatedGlobe } from "@/shared/ui/animated/icons/globe";
import { Headphones as AnimatedHeadphones } from "@/shared/ui/animated/icons/headphones";
import { House as AnimatedHouse } from "@/shared/ui/animated/icons/house";
import { Image as AnimatedImage } from "@/shared/ui/animated/icons/image";
import { Info as AnimatedInfo } from "@/shared/ui/animated/icons/info";
import { Layers as AnimatedLayers } from "@/shared/ui/animated/icons/layers";
import { Link2 as AnimatedLink2 } from "@/shared/ui/animated/icons/link-2";
import { List as AnimatedList } from "@/shared/ui/animated/icons/list";
import { LockKeyhole as AnimatedLockKeyhole } from "@/shared/ui/animated/icons/lock-keyhole";
import { LogIn as AnimatedLogIn } from "@/shared/ui/animated/icons/log-in";
import { LogOut as AnimatedLogOut } from "@/shared/ui/animated/icons/log-out";
import { MessageCircle as AnimatedMessageCircle } from "@/shared/ui/animated/icons/message-circle";
import { MessageSquare as AnimatedMessageSquare } from "@/shared/ui/animated/icons/message-square";
import { MessageSquareText as AnimatedMessageSquareText } from "@/shared/ui/animated/icons/message-square-text";
import { Moon as AnimatedMoon } from "@/shared/ui/animated/icons/moon";
import { Palette as AnimatedPalette } from "@/shared/ui/animated/icons/palette";
import { PanelLeft as AnimatedPanelLeft } from "@/shared/ui/animated/icons/panel-left";
import { Pencil as AnimatedPencil } from "@/shared/ui/animated/icons/pencil";
import { Plus as AnimatedPlus } from "@/shared/ui/animated/icons/plus";
import { RefreshCw as AnimatedRefreshCw } from "@/shared/ui/animated/icons/refresh-cw";
import { RotateCcw as AnimatedRotateCcw } from "@/shared/ui/animated/icons/rotate-ccw";
import { Save as AnimatedSave } from "@/shared/ui/animated/icons/save";
import { Search as AnimatedSearch } from "@/shared/ui/animated/icons/search";
import { Send as AnimatedSend } from "@/shared/ui/animated/icons/send";
import { SlidersHorizontal as AnimatedSlidersHorizontal } from "@/shared/ui/animated/icons/sliders-horizontal";
import { Sparkles as AnimatedSparkles } from "@/shared/ui/animated/icons/sparkles";
import { Star as AnimatedStar } from "@/shared/ui/animated/icons/star";
import { Sun as AnimatedSun } from "@/shared/ui/animated/icons/sun";
import { Trash2 as AnimatedTrash2 } from "@/shared/ui/animated/icons/trash-2";
import { Trophy as AnimatedTrophy } from "@/shared/ui/animated/icons/trophy";
import { Undo2 as AnimatedUndo2 } from "@/shared/ui/animated/icons/undo-2";
import { Upload as AnimatedUpload } from "@/shared/ui/animated/icons/upload";
import { UserRound as AnimatedUserRound } from "@/shared/ui/animated/icons/user-round";
import { UsersRound as AnimatedUsersRound } from "@/shared/ui/animated/icons/users-round";
import { X as AnimatedX } from "@/shared/ui/animated/icons/x";

function modeIcon<T>(plain: T, animated: unknown): T {
  function Icon(props: { size?: number | string; "aria-label"?: string }) {
    const active = useAnimatedUI();
    const component = active ? animated : plain;
    return createElement(
      component as ComponentType<Record<string, unknown>>,
      active
        ? {
            size: props.size ?? 24,
            animateOnHover: true,
            "aria-hidden": props["aria-label"] ? undefined : true,
            ...props,
          }
        : props
    );
  }
  return Icon as unknown as T;
}

export const ArrowDown = modeIcon(Lucide.ArrowDown, AnimatedArrowDown);
export const ArrowLeft = modeIcon(Lucide.ArrowLeft, AnimatedArrowLeft);
export const ArrowRight = modeIcon(Lucide.ArrowRight, AnimatedArrowRight);
export const ArrowUp = modeIcon(Lucide.ArrowUp, AnimatedArrowUp);
export const Bell = modeIcon(Lucide.Bell, AnimatedBell);
export const BellOff = modeIcon(Lucide.BellOff, AnimatedBellOff);
export const BellRing = modeIcon(Lucide.BellRing, AnimatedBellRing);
export const BookOpen = modeIcon(Lucide.BookOpen, AnimatedBookOpen);
export const Bookmark = modeIcon(Lucide.Bookmark, AnimatedBookmark);
export const BookmarkCheck = modeIcon(Lucide.BookmarkCheck, AnimatedBookmarkCheck);
export const CalendarDays = modeIcon(Lucide.CalendarDays, AnimatedCalendarDays);
export const Check = modeIcon(Lucide.Check, AnimatedCheck);
export const CheckIcon = modeIcon(Lucide.CheckIcon, AnimatedCheck);
export const ChevronDown = modeIcon(Lucide.ChevronDown, AnimatedChevronDown);
export const ChevronDownIcon = modeIcon(Lucide.ChevronDownIcon, AnimatedChevronDown);
export const ChevronLeftIcon = modeIcon(Lucide.ChevronLeftIcon, AnimatedChevronLeft);
export const ChevronRight = modeIcon(Lucide.ChevronRight, AnimatedChevronRight);
export const ChevronRightIcon = modeIcon(Lucide.ChevronRightIcon, AnimatedChevronRight);
export const ChevronUpIcon = modeIcon(Lucide.ChevronUpIcon, AnimatedChevronUp);
export const CircleAlert = modeIcon(Lucide.CircleAlert, AnimatedCircleAlert);
export const CircleHelp = modeIcon(Lucide.CircleHelp, AnimatedCircleQuestionMark);
export const Clapperboard = modeIcon(Lucide.Clapperboard, AnimatedClapperboard);
export const ClipboardList = modeIcon(Lucide.ClipboardList, AnimatedClipboardList);
export const Clock3 = modeIcon(Lucide.Clock3, AnimatedClock3);
export const ClockCheck = modeIcon(Lucide.ClockCheck, AnimatedClockCheck);
export const ClockPlus = modeIcon(Lucide.ClockPlus, AnimatedClockPlus);
export const Coffee = modeIcon(Lucide.Coffee, AnimatedCoffee);
export const Copy = modeIcon(Lucide.Copy, AnimatedCopy);
export const Disc3 = modeIcon(Lucide.Disc3, AnimatedDisc3);
export const Download = modeIcon(Lucide.Download, AnimatedDownload);
export const Ellipsis = modeIcon(Lucide.Ellipsis, AnimatedEllipsis);
export const ExternalLink = modeIcon(Lucide.ExternalLink, AnimatedExternalLink);
export const Eye = modeIcon(Lucide.Eye, AnimatedEye);
export const EyeOff = modeIcon(Lucide.EyeOff, AnimatedEyeOff);
export const File = modeIcon(Lucide.File, AnimatedFile);
export const FileText = modeIcon(Lucide.FileText, AnimatedFileText);
export const Flame = modeIcon(Lucide.Flame, AnimatedFlame);
export const Folder = modeIcon(Lucide.Folder, AnimatedFolder);
export const Globe = modeIcon(Lucide.Globe, AnimatedGlobe);
export const Headphones = modeIcon(Lucide.Headphones, AnimatedHeadphones);
export const House = modeIcon(Lucide.House, AnimatedHouse);
export const Image = modeIcon(Lucide.Image, AnimatedImage);
export const Info = modeIcon(Lucide.Info, AnimatedInfo);
export const Layers = modeIcon(Lucide.Layers, AnimatedLayers);
export const Link2 = modeIcon(Lucide.Link2, AnimatedLink2);
export const List = modeIcon(Lucide.List, AnimatedList);
export const LockKeyhole = modeIcon(Lucide.LockKeyhole, AnimatedLockKeyhole);
export const LogIn = modeIcon(Lucide.LogIn, AnimatedLogIn);
export const LogOut = modeIcon(Lucide.LogOut, AnimatedLogOut);
export const MessageCircle = modeIcon(Lucide.MessageCircle, AnimatedMessageCircle);
export const MessageSquare = modeIcon(Lucide.MessageSquare, AnimatedMessageSquare);
export const MessageSquareText = modeIcon(Lucide.MessageSquareText, AnimatedMessageSquareText);
export const Moon = modeIcon(Lucide.Moon, AnimatedMoon);
export const MoreHorizontalIcon = modeIcon(Lucide.MoreHorizontalIcon, AnimatedEllipsis);
export const Palette = modeIcon(Lucide.Palette, AnimatedPalette);
export const PanelLeftIcon = modeIcon(Lucide.PanelLeftIcon, AnimatedPanelLeft);
export const Pencil = modeIcon(Lucide.Pencil, AnimatedPencil);
export const Plus = modeIcon(Lucide.Plus, AnimatedPlus);
export const RefreshCw = modeIcon(Lucide.RefreshCw, AnimatedRefreshCw);
export const RotateCcw = modeIcon(Lucide.RotateCcw, AnimatedRotateCcw);
export const Save = modeIcon(Lucide.Save, AnimatedSave);
export const Search = modeIcon(Lucide.Search, AnimatedSearch);
export const Send = modeIcon(Lucide.Send, AnimatedSend);
export const SlidersHorizontal = modeIcon(Lucide.SlidersHorizontal, AnimatedSlidersHorizontal);
export const Sparkles = modeIcon(Lucide.Sparkles, AnimatedSparkles);
export const Star = modeIcon(Lucide.Star, AnimatedStar);
export const Sun = modeIcon(Lucide.Sun, AnimatedSun);
export const Trash2 = modeIcon(Lucide.Trash2, AnimatedTrash2);
export const Trophy = modeIcon(Lucide.Trophy, AnimatedTrophy);
export const Undo2 = modeIcon(Lucide.Undo2, AnimatedUndo2);
export const Upload = modeIcon(Lucide.Upload, AnimatedUpload);
export const UserRound = modeIcon(Lucide.UserRound, AnimatedUserRound);
export const UsersRound = modeIcon(Lucide.UsersRound, AnimatedUsersRound);
export const X = modeIcon(Lucide.X, AnimatedX);
export const XIcon = modeIcon(Lucide.XIcon, AnimatedX);
