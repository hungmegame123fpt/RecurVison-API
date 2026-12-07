import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMatch(match: string): {
  label?: string;
  content: string;
} {
  const cleaned = match.replace(/\*/g, ""); // Bỏ dấu *

  // Bắt tất cả mọi thứ ở đầu dòng đến dấu `:` đầu tiên
  const labelMatch = cleaned.match(/^(.+?:)/);

  if (labelMatch) {
    const label = labelMatch[1];
    const rest = cleaned.slice(label.length).trimStart();
    return { label, content: rest };
  }

  return { content: cleaned };
}

export function formatDescription(
  description: string
): { label?: string; content: string }[] {
  return description.split("\n").map((line) => {
    const match = line.match(/^(.+?):\s*(.*)/);
    if (match) {
      return {
        label: match[1],
        content: match[2],
      };
    }
    return {
      content: line,
    };
  });
}

export function splitDescriptionBySemicolon(description: string): string[] {
  return description
    .split(";")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

export const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
};
